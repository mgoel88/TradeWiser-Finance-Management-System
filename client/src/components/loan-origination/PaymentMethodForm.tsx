import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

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
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { 
  Loader2, 
  CreditCard, 
  Landmark, 
  Wallet, 
  CircleDollarSign, 
  Smartphone, 
  ChevronRight, 
  Check,
  TrashIcon,
  Plus,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Define payment method schema
const paymentMethodSchema = z.object({
  methodType: z.enum(["upi", "bank_account"], {
    required_error: "Method type is required",
  }),
  accountName: z.string().min(1, "Account name is required"),
  accountNumber: z.string()
    .min(1, "Account number is required")
    .refine(
      (val) => {
        if (val.toLowerCase().includes("@")) {
          // UPI format validation
          return /^[a-zA-Z0-9.-]{2,256}@[a-zA-Z][a-zA-Z]{2,64}$/.test(val);
        } else {
          // Bank account number validation
          return /^\d{9,18}$/.test(val);
        }
      },
      {
        message: "Invalid account number or UPI ID format",
      }
    ),
  ifscCode: z.string().optional()
    .refine(
      (val) => !val || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val),
      {
        message: "Invalid IFSC code format",
      }
    ),
  bankName: z.string().optional(),
  branchName: z.string().optional(),
  isDefault: z.boolean().default(false),
  saveForFuture: z.boolean().default(true),
});

// Make ifscCode, bankName, and branchName required for bank accounts
const refinedPaymentMethodSchema = paymentMethodSchema.refine(
  (data) => {
    if (data.methodType === "bank_account") {
      return !!data.ifscCode && !!data.bankName;
    }
    return true;
  },
  {
    message: "IFSC Code and Bank Name are required for bank accounts",
    path: ["methodType"],
  }
);

export type PaymentMethodFormValues = z.infer<typeof refinedPaymentMethodSchema>;

export interface BorrowerPaymentMethod {
  id: number;
  borrowerId: number;
  methodType: "upi" | "bank_account";
  accountName: string;
  accountNumber: string;
  ifscCode?: string;
  bankName?: string;
  branchName?: string;
  isDefault: boolean;
  isVerified: boolean;
  verifiedAt?: string;
  verifiedBy?: number;
}

interface PaymentMethodFormProps {
  onClose?: () => void;
  onSuccess?: (method: BorrowerPaymentMethod) => void;
  preSelectedType?: "upi" | "bank_account";
  existingMethod?: BorrowerPaymentMethod;
}

const PaymentMethodForm: React.FC<PaymentMethodFormProps> = ({
  onClose,
  onSuccess,
  preSelectedType = "bank_account",
  existingMethod,
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Default values for form
  const defaultValues: Partial<PaymentMethodFormValues> = {
    methodType: existingMethod?.methodType || preSelectedType,
    accountName: existingMethod?.accountName || "",
    accountNumber: existingMethod?.accountNumber || "",
    ifscCode: existingMethod?.ifscCode || "",
    bankName: existingMethod?.bankName || "",
    branchName: existingMethod?.branchName || "",
    isDefault: existingMethod?.isDefault || false,
    saveForFuture: true,
  };

  // Create form
  const form = useForm<PaymentMethodFormValues>({
    resolver: zodResolver(refinedPaymentMethodSchema),
    defaultValues,
    mode: "onChange",
  });

  // Watch method type to conditionally show fields
  const methodType = form.watch("methodType");
  
  // Create or update payment method
  const paymentMethodMutation = useMutation({
    mutationFn: async (data: PaymentMethodFormValues) => {
      // If we have an existing method, update it, otherwise create a new one
      const endpoint = existingMethod 
        ? `/api/borrowers/payment-methods/${existingMethod.id}`
        : "/api/borrowers/payment-methods";
      
      const method = existingMethod ? "PATCH" : "POST";
      
      const res = await apiRequest(method, endpoint, data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/borrowers/payment-methods'] });
      toast({
        title: existingMethod ? "Method Updated" : "Method Added",
        description: existingMethod 
          ? "Payment method has been updated successfully" 
          : "New payment method has been added successfully",
      });
      
      if (onSuccess) {
        onSuccess(data);
      }
      
      if (onClose) {
        onClose();
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || `Failed to ${existingMethod ? "update" : "add"} payment method. Please try again.`,
        variant: "destructive",
      });
    },
  });

  // Delete payment method
  const deletePaymentMethodMutation = useMutation({
    mutationFn: async () => {
      if (!existingMethod) return;
      
      const res = await apiRequest("DELETE", `/api/borrowers/payment-methods/${existingMethod.id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/borrowers/payment-methods'] });
      toast({
        title: "Method Deleted",
        description: "Payment method has been deleted successfully",
      });
      
      if (onClose) {
        onClose();
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete payment method. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Submit form
  const onSubmit = (data: PaymentMethodFormValues) => {
    paymentMethodMutation.mutate(data);
  };

  // Delete confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card className="w-full">
          <CardHeader>
            <CardTitle>
              {existingMethod ? "Edit Payment Method" : "Add New Payment Method"}
            </CardTitle>
            <CardDescription>
              {existingMethod 
                ? "Update your payment details for loan disbursements and repayments" 
                : "Add a new payment method for loan disbursements and repayments"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="methodType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Payment Method Type</FormLabel>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-1 sm:flex-row sm:space-y-0 sm:space-x-4"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 w-full">
                      <FormControl>
                        <RadioGroupItem value="bank_account" />
                      </FormControl>
                      <div className="flex flex-col">
                        <FormLabel className="font-normal">
                          <Landmark className="h-4 w-4 inline mr-2" />
                          Bank Account
                        </FormLabel>
                        <p className="text-xs text-muted-foreground">
                          For NEFT, IMPS, RTGS transfers
                        </p>
                      </div>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 w-full">
                      <FormControl>
                        <RadioGroupItem value="upi" />
                      </FormControl>
                      <div className="flex flex-col">
                        <FormLabel className="font-normal">
                          <Smartphone className="h-4 w-4 inline mr-2" />
                          UPI ID
                        </FormLabel>
                        <p className="text-xs text-muted-foreground">
                          For instant UPI transfers
                        </p>
                      </div>
                    </FormItem>
                  </RadioGroup>
                  <FormMessage />
                </FormItem>
              )}
            />

            {methodType === "upi" ? (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="accountName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Holder Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your name"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Name associated with your UPI ID
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="accountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UPI ID</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="username@upi"
                            className="pl-10"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Your UPI ID in the format username@bankname
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="accountName"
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

                <FormField
                  control={form.control}
                  name="accountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="Enter your account number"
                            className="pl-10"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="ifscCode"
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
                        <FormDescription>
                          11-character bank branch code
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="bankName"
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

                <FormField
                  control={form.control}
                  name="branchName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Branch Name (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter bank branch name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <Separator className="my-4" />

            <div className="flex flex-col space-y-2">
              <FormField
                control={form.control}
                name="isDefault"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Set as default payment method
                      </FormLabel>
                      <FormDescription>
                        This method will be used as the default for all loan disbursements and repayments
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              {!existingMethod && (
                <FormField
                  control={form.control}
                  name="saveForFuture"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                          Save payment method for future use
                        </FormLabel>
                        <FormDescription>
                          Store this payment method securely for future loan transactions
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
              )}
            </div>

            {existingMethod && (
              <Alert variant="warning" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Important</AlertTitle>
                <AlertDescription>
                  Changing payment details may affect pending loan disbursements or repayments.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            {existingMethod ? (
              <>
                <Button 
                  variant="outline" 
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-red-500 hover:text-red-700 border-red-200 hover:border-red-300"
                >
                  <TrashIcon className="mr-2 h-4 w-4" />
                  Delete
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={onClose} type="button">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={paymentMethodMutation.isPending}>
                    {paymentMethodMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={onClose} type="button">
                  Cancel
                </Button>
                <Button type="submit" disabled={paymentMethodMutation.isPending}>
                  {paymentMethodMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Payment Method
                    </>
                  )}
                </Button>
              </>
            )}
          </CardFooter>
        </Card>
      </form>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Payment Method?</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this payment method? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="bg-muted p-3 rounded-md">
              <div className="flex items-center">
                {methodType === "upi" ? (
                  <Smartphone className="h-5 w-5 mr-2 text-primary" />
                ) : (
                  <Landmark className="h-5 w-5 mr-2 text-primary" />
                )}
                <div>
                  <h4 className="font-medium">{form.getValues("accountName")}</h4>
                  <p className="text-sm text-muted-foreground">
                    {methodType === "upi"
                      ? form.getValues("accountNumber")
                      : `${form.getValues("bankName")} - ${form.getValues("accountNumber").slice(-4).padStart(form.getValues("accountNumber").length, '*')}`}
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => deletePaymentMethodMutation.mutate()}
                disabled={deletePaymentMethodMutation.isPending}
              >
                {deletePaymentMethodMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Method"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Form>
  );
};

export default PaymentMethodForm;