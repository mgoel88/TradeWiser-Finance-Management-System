import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

// UI Components
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";

// Icons
import { 
  ArrowRight, 
  Calendar, 
  Check, 
  ChevronsUpDown, 
  CircleDollarSign, 
  FileText, 
  Landmark, 
  Loader2, 
  RefreshCw, 
  Smartphone, 
  Upload, 
  AlertCircle,
  Receipt,
  Building,
  Wallet,
  DollarSign,
  CreditCard
} from 'lucide-react';

// Define repayment schema
const repaymentSchema = z.object({
  loanId: z.number({
    required_error: "Loan ID is required",
  }),
  amount: z.string()
    .min(1, "Amount is required")
    .transform(val => parseFloat(val.replace(/,/g, "")))
    .refine(val => !isNaN(val) && val > 0, "Amount must be greater than 0"),
  paymentDate: z.string()
    .min(1, "Payment date is required")
    .refine(val => !isNaN(Date.parse(val)), "Invalid date format"),
  paymentMethod: z.enum(["upi", "neft", "imps", "rtgs", "cash"], {
    required_error: "Payment method is required",
  }),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),

  // UPI/Bank Transfer specific fields
  paymentDetails: z.object({
    accountType: z.enum(["upi", "bank_account"]).default("bank_account"),
    upiId: z.string().optional()
      .refine(val => !val || /^[a-zA-Z0-9.-]{2,256}@[a-zA-Z][a-zA-Z]{2,64}$/.test(val), {
        message: "Invalid UPI ID format",
      }),
    accountHolderName: z.string().optional(),
    accountNumber: z.string().optional()
      .refine(val => !val || /^\d{9,18}$/.test(val), {
        message: "Account number should be between 9 and 18 digits",
      }),
    ifscCode: z.string().optional()
      .refine(val => !val || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val), {
        message: "Invalid IFSC code",
      }),
    bankName: z.string().optional(),
  }).optional(),

  // Transaction details
  transactionId: z.string().optional(),
  utrNumber: z.string().optional(),
  
  // File attachment
  hasAttachment: z.boolean().default(false),
});

// Add conditional validation based on payment method
const refinedRepaymentSchema = repaymentSchema.refine(
  (data) => {
    if (data.paymentMethod === "upi" || data.paymentMethod === "neft" || 
        data.paymentMethod === "imps" || data.paymentMethod === "rtgs") {
      return !!data.referenceNumber;
    }
    return true;
  },
  {
    message: "Reference number is required for this payment method",
    path: ["referenceNumber"],
  }
).refine(
  (data) => {
    if (data.paymentMethod === "upi") {
      return data.paymentDetails?.accountType === "upi" && !!data.paymentDetails?.upiId;
    }
    if (data.paymentMethod === "neft" || data.paymentMethod === "imps" || data.paymentMethod === "rtgs") {
      return data.paymentDetails?.accountType === "bank_account" && 
             !!data.paymentDetails?.accountHolderName &&
             !!data.paymentDetails?.accountNumber &&
             !!data.paymentDetails?.ifscCode &&
             !!data.paymentDetails?.bankName;
    }
    return true;
  },
  {
    message: "Payment details are required for this payment method",
    path: ["paymentDetails"],
  }
);

interface Loan {
  id: number;
  loanAccountNumber: string;
  borrowerId: number;
  borrowerName: string;
  loanType: string;
  principalAmount: number;
  outstandingAmount: number;
  interestRate: number;
  disbursementDate: string;
  maturityDate: string;
  status: string;
}

export type RepaymentFormValues = z.infer<typeof refinedRepaymentSchema>;

interface RepaymentFormProps {
  onClose: () => void;
  preSelectedLoan?: number;
}

const RepaymentForm: React.FC<RepaymentFormProps> = ({
  onClose,
  preSelectedLoan,
}) => {
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch borrower's loans
  const { data: loans = [], isLoading: loadingLoans } = useQuery<Loan[]>({
    queryKey: ['/api/loans'],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/loans');
        return res.json();
      } catch (error) {
        console.error("Error fetching loans:", error);
        throw error;
      }
    },
  });

  // Fetch payment methods
  const { data: paymentMethods = [], isLoading: loadingPaymentMethods } = useQuery({
    queryKey: ['/api/borrowers/payment-methods'],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/borrowers/payment-methods');
        return res.json();
      } catch (error) {
        console.error("Error fetching payment methods:", error);
        return [];
      }
    },
  });

  // Default values for form
  const defaultValues: Partial<RepaymentFormValues> = {
    loanId: preSelectedLoan || 0,
    amount: "",
    paymentDate: format(new Date(), "yyyy-MM-dd"),
    paymentMethod: "neft",
    referenceNumber: "",
    notes: "",
    paymentDetails: {
      accountType: "bank_account",
      accountHolderName: "",
      accountNumber: "",
      ifscCode: "",
      bankName: "",
    },
    hasAttachment: false,
  };

  // Create form
  const form = useForm<RepaymentFormValues>({
    resolver: zodResolver(refinedRepaymentSchema),
    defaultValues,
    mode: "onChange",
  });

  // Watch form values
  const paymentMethod = form.watch("paymentMethod");
  const loanId = form.watch("loanId");
  const accountType = form.watch("paymentDetails.accountType");
  const hasAttachment = form.watch("hasAttachment");

  // Handle form submission
  const repaymentMutation = useMutation({
    mutationFn: async (data: RepaymentFormValues) => {
      setIsVerifying(true);
      // First step: Verify payment
      const verifyRes = await apiRequest('POST', '/api/payments/verify', data);
      const verifyData = await verifyRes.json();
      
      // If verification successful, proceed with repayment
      if (verifyData.verified) {
        const res = await apiRequest('POST', '/api/repayments', {
          ...data,
          verificationId: verifyData.verificationId
        });
        return res.json();
      } else {
        throw new Error(verifyData.message || "Payment verification failed");
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/loans'] });
      queryClient.invalidateQueries({ queryKey: ['/api/repayments'] });
      
      setIsVerifying(false);
      setReceiptData(data);
      setShowSuccessDialog(true);
    },
    onError: (error: Error) => {
      setIsVerifying(false);
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to process repayment. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Effect to set selected loan
  useState(() => {
    if (loanId && loans.length > 0) {
      const found = loans.find(loan => loan.id === loanId);
      if (found) {
        setSelectedLoan(found);
        // Auto-fill amount with outstanding amount
        form.setValue("amount", found.outstandingAmount.toString());
      }
    }
  });

  // Use saved payment method
  const useSavedPaymentMethod = (method: any) => {
    if (method.methodType === 'upi') {
      form.setValue("paymentDetails.accountType", "upi");
      form.setValue("paymentDetails.upiId", method.accountNumber);
    } else {
      form.setValue("paymentDetails.accountType", "bank_account");
      form.setValue("paymentDetails.accountHolderName", method.accountName);
      form.setValue("paymentDetails.accountNumber", method.accountNumber);
      form.setValue("paymentDetails.ifscCode", method.ifscCode);
      form.setValue("paymentDetails.bankName", method.bankName);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Handle form submission
  const onSubmit = (data: RepaymentFormValues) => {
    repaymentMutation.mutate(data);
  };

  // Handle loan selection
  const handleLoanSelection = (loanId: number) => {
    const selected = loans.find(loan => loan.id === loanId);
    setSelectedLoan(selected || null);
    form.setValue("loanId", loanId);
    
    if (selected) {
      form.setValue("amount", selected.outstandingAmount.toString());
    }
  };

  // Get payment method icon
  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'upi':
        return <Smartphone className="h-4 w-4" />;
      case 'neft':
      case 'imps':
      case 'rtgs':
        return <Building className="h-4 w-4" />;
      case 'cash':
        return <DollarSign className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="max-h-[80vh] overflow-auto px-1 py-1">
            <div className="bg-primary/5 p-4 rounded-lg mb-6">
              <h2 className="text-lg font-semibold flex items-center">
                <Receipt className="h-5 w-5 mr-2 text-primary" />
                Loan Repayment
              </h2>
              <p className="text-sm text-muted-foreground">
                Submit a loan repayment using UPI, NEFT, IMPS, or other payment methods
              </p>
            </div>

            <div className="grid gap-6">
              {/* Loan Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Loan Selection</CardTitle>
                  <CardDescription>
                    Select the loan you want to make a payment towards
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="loanId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Loan</FormLabel>
                        <Select
                          disabled={loadingLoans || !!preSelectedLoan}
                          onValueChange={(value) => handleLoanSelection(parseInt(value))}
                          defaultValue={field.value.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              {loadingLoans ? (
                                <div className="flex items-center">
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                  Loading loans...
                                </div>
                              ) : (
                                <SelectValue placeholder="Select a loan" />
                              )}
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {loans.map((loan) => (
                              <SelectItem key={loan.id} value={loan.id.toString()}>
                                {loan.loanAccountNumber} - {formatCurrency(loan.principalAmount)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Choose from your active loans
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {selectedLoan && (
                    <Card className="border-primary/20 bg-primary/5">
                      <CardContent className="p-4">
                        <h3 className="font-medium mb-2">Loan Details</h3>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-muted-foreground">Loan Account</p>
                            <p className="font-medium">{selectedLoan.loanAccountNumber}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Borrower</p>
                            <p className="font-medium">{selectedLoan.borrowerName}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Principal Amount</p>
                            <p className="font-medium">{formatCurrency(selectedLoan.principalAmount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Outstanding Amount</p>
                            <p className="font-medium">{formatCurrency(selectedLoan.outstandingAmount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Interest Rate</p>
                            <p className="font-medium">{selectedLoan.interestRate}% p.a.</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Maturity Date</p>
                            <p className="font-medium">{format(new Date(selectedLoan.maturityDate), "dd MMM, yyyy")}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>

              {/* Payment Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Payment Details</CardTitle>
                  <CardDescription>
                    Enter the repayment amount and date
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Amount (₹)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <CircleDollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                              <Input
                                placeholder="Enter payment amount"
                                className="pl-10"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormDescription>
                            Amount you want to repay
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="paymentDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Date</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                              <Input
                                type="date"
                                className="pl-10"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormDescription>
                            Date of payment transaction
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Payment Method</FormLabel>
                        <FormDescription>
                          Select the method used to make this payment
                        </FormDescription>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-2 md:grid-cols-4 gap-4"
                          >
                            <FormItem className="flex flex-col items-center space-x-0 space-y-1 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
                              <FormControl>
                                <RadioGroupItem value="neft" className="sr-only" />
                              </FormControl>
                              <Building className="h-5 w-5 text-primary" />
                              <FormLabel className="font-normal text-center cursor-pointer">NEFT</FormLabel>
                            </FormItem>
                            <FormItem className="flex flex-col items-center space-x-0 space-y-1 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
                              <FormControl>
                                <RadioGroupItem value="imps" className="sr-only" />
                              </FormControl>
                              <Landmark className="h-5 w-5 text-primary" />
                              <FormLabel className="font-normal text-center cursor-pointer">IMPS</FormLabel>
                            </FormItem>
                            <FormItem className="flex flex-col items-center space-x-0 space-y-1 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
                              <FormControl>
                                <RadioGroupItem value="upi" className="sr-only" />
                              </FormControl>
                              <Smartphone className="h-5 w-5 text-primary" />
                              <FormLabel className="font-normal text-center cursor-pointer">UPI</FormLabel>
                            </FormItem>
                            <FormItem className="flex flex-col items-center space-x-0 space-y-1 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
                              <FormControl>
                                <RadioGroupItem value="rtgs" className="sr-only" />
                              </FormControl>
                              <Wallet className="h-5 w-5 text-primary" />
                              <FormLabel className="font-normal text-center cursor-pointer">RTGS</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Payment Method Details */}
              {(paymentMethod === "upi" || paymentMethod === "neft" || 
                paymentMethod === "imps" || paymentMethod === "rtgs") && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center">
                      {getPaymentMethodIcon(paymentMethod)}
                      <span className="ml-2">
                        {paymentMethod.toUpperCase()} Payment Details
                      </span>
                    </CardTitle>
                    <CardDescription>
                      {paymentMethod === "upi" 
                        ? "Enter UPI transaction details" 
                        : "Enter bank transfer details"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Saved Payment Methods */}
                    {paymentMethods && paymentMethods.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium mb-2">Saved Payment Methods</h4>
                        <div className="grid gap-2">
                          {paymentMethods
                            .filter((method: any) => 
                              paymentMethod === "upi" 
                                ? method.methodType === "upi" 
                                : method.methodType === "bank_account")
                            .map((method: any, index: number) => (
                              <div 
                                key={index} 
                                className="flex items-center justify-between p-2 border rounded-md cursor-pointer hover:bg-muted/50"
                                onClick={() => useSavedPaymentMethod(method)}
                              >
                                <div className="flex items-center">
                                  {method.methodType === 'upi' ? (
                                    <Smartphone className="h-4 w-4 mr-2 text-primary" />
                                  ) : (
                                    <Landmark className="h-4 w-4 mr-2 text-primary" />
                                  )}
                                  <div>
                                    <p className="text-sm font-medium">
                                      {method.methodType === 'upi' 
                                        ? method.accountNumber 
                                        : `${method.bankName} - ${method.accountNumber.slice(-4).padStart(method.accountNumber.length, '*')}`
                                      }
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {method.methodType === 'upi' 
                                        ? 'UPI ID' 
                                        : `${method.accountName}`
                                      }
                                    </p>
                                  </div>
                                </div>
                                <Button variant="ghost" size="sm">Use</Button>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {paymentMethod === "upi" ? (
                      <FormField
                        control={form.control}
                        name="paymentDetails.upiId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>UPI ID</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                  placeholder="Enter UPI ID (e.g., username@upi)"
                                  className="pl-10"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ) : (
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name="paymentDetails.accountHolderName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Account Holder Name</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter account holder name"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid gap-4 md:grid-cols-2">
                          <FormField
                            control={form.control}
                            name="paymentDetails.accountNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Account Number</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Enter account number"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="paymentDetails.ifscCode"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>IFSC Code</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="E.g., SBIN0001234"
                                    {...field}
                                    value={field.value?.toUpperCase()}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="paymentDetails.bankName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Bank Name</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter bank name"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}

                    <FormField
                      control={form.control}
                      name="referenceNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Reference Number
                            <span className="text-red-500 ml-1">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder={
                                paymentMethod === "upi" 
                                  ? "Enter UPI reference ID" 
                                  : `Enter ${paymentMethod.toUpperCase()} reference number (UTR)`
                              }
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            {paymentMethod === "upi" 
                              ? "UPI reference ID from your payment app" 
                              : `${paymentMethod.toUpperCase()} transaction reference number (UTR)`}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Additional Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Additional Information</CardTitle>
                  <CardDescription>
                    Provide any additional details or notes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Add any additional information about this payment"
                            className="min-h-[80px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex justify-between pt-2 border-t mt-6">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!selectedLoan || isVerifying || repaymentMutation.isPending}
            >
              {isVerifying || repaymentMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Building className="mr-2 h-4 w-4" />
                  Submit Repayment
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Check className="h-5 w-5 mr-2 text-green-500" />
              Payment Successful
            </DialogTitle>
            <DialogDescription>
              Your loan repayment has been processed successfully.
            </DialogDescription>
          </DialogHeader>

          {receiptData && (
            <div className="border rounded-md p-4 bg-muted/30">
              <div className="text-center mb-4">
                <h3 className="font-semibold">Payment Receipt</h3>
                <p className="text-sm text-muted-foreground">
                  Transaction ID: {receiptData.transactionId}
                </p>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount Paid:</span>
                  <span className="font-semibold">{formatCurrency(receiptData.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Date:</span>
                  <span>{format(new Date(receiptData.paymentDate), "dd MMM, yyyy")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Method:</span>
                  <span>{receiptData.paymentMethod.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reference Number:</span>
                  <span>{receiptData.referenceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="text-green-600 font-medium">Successful</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="sm:justify-between">
            <Button 
              variant="outline" 
              className="flex items-center" 
              onClick={() => setShowSuccessDialog(false)}
            >
              <FileText className="mr-2 h-4 w-4" />
              View Receipt
            </Button>
            <Button 
              onClick={() => {
                setShowSuccessDialog(false);
                onClose();
              }}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RepaymentForm;