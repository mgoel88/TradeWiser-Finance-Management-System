import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

// UI Components
import {
  Form,
  FormControl,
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
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Info } from "lucide-react";
import { Separator } from "@/components/ui/separator";

// Define loan application schema
const loanApplicationSchema = z.object({
  // Loan Details
  loanType: z.enum(["od"], {
    required_error: "Loan type is required",
  }),
  requestedAmount: z.string()
    .min(1, "Requested amount is required")
    .transform(val => parseFloat(val.replace(/,/g, "")))
    .refine(val => !isNaN(val) && val > 0, "Amount must be greater than 0"),
  tenor: z.string()
    .min(1, "Tenor is required")
    .transform(val => parseInt(val))
    .refine(val => !isNaN(val) && val > 0, "Tenor must be greater than 0"),
  purpose: z.string().min(5, "Loan purpose is required"),

  // Warehouse Receipt Details
  warehouseReceiptNumbers: z.string()
    .min(1, "At least one warehouse receipt number is required")
    .transform(val => val.split(",").map(v => v.trim()).filter(v => v)),
  warehouseName: z.string().min(1, "Warehouse name is required"),
  warehouseLocation: z.string().min(1, "Warehouse location is required"),
  commodityName: z.string().min(1, "Commodity name is required"),
  commodityGrade: z.string().min(1, "Commodity grade is required"),
  quantity: z.string()
    .min(1, "Quantity is required")
    .transform(val => parseFloat(val.replace(/,/g, "")))
    .refine(val => !isNaN(val) && val > 0, "Quantity must be greater than 0"),
  unitOfMeasure: z.enum(["MT", "Quintal", "Kg"], {
    required_error: "Unit of measure is required",
  }),

  // Additional Information
  additionalNotes: z.string().optional(),
});

type LoanApplicationFormValues = z.infer<typeof loanApplicationSchema>;

export default function LoanApplicationForm() {
  const [activeTab, setActiveTab] = useState("loan-details");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Setup form with validation
  const form = useForm<LoanApplicationFormValues>({
    resolver: zodResolver(loanApplicationSchema),
    defaultValues: {
      loanType: "od",
      requestedAmount: "",
      tenor: "90", // Default tenor of 90 days
      purpose: "",
      warehouseReceiptNumbers: "",
      warehouseName: "",
      warehouseLocation: "",
      commodityName: "",
      commodityGrade: "",
      quantity: "",
      unitOfMeasure: "MT",
      additionalNotes: "",
    },
  });

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async (data: LoanApplicationFormValues) => {
      const response = await apiRequest("POST", "/api/loan-applications", {
        ...data,
        borrowerId: user?.id,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/loan-applications"] });
      toast({
        title: "Loan application submitted",
        description: "Your loan application has been submitted successfully and is pending review.",
      });
      setLocation("/loan-applications");
    },
    onError: (error: Error) => {
      toast({
        title: "Submission failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (values: LoanApplicationFormValues) => {
    submitMutation.mutate(values);
  };

  return (
    <Card className="w-full shadow-sm">
      <CardHeader>
        <CardTitle>New Loan Application</CardTitle>
        <CardDescription>
          Fill out the form below to apply for warehouse receipt financing.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-2 mb-8">
                <TabsTrigger value="loan-details">Loan Details</TabsTrigger>
                <TabsTrigger value="warehouse-receipts">Warehouse Receipts</TabsTrigger>
              </TabsList>
              
              {/* Loan Details Tab */}
              <TabsContent value="loan-details" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="loanType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Loan Type</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select loan type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="od">Overdraft (OD)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="requestedAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Requested Amount (₹)</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            placeholder="e.g., 500000" 
                            {...field} 
                            onChange={(e) => {
                              // Format as currency
                              const value = e.target.value.replace(/[^0-9]/g, '');
                              const formattedValue = value ? parseInt(value).toLocaleString() : '';
                              field.onChange(formattedValue);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="tenor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tenor (Days)</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" placeholder="e.g., 90" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="purpose"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Loan Purpose</FormLabel>
                        <FormControl>
                          <Input placeholder="Briefly describe the purpose of the loan" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-end">
                  <Button type="button" onClick={() => setActiveTab("warehouse-receipts")}>
                    Next: Warehouse Receipts
                  </Button>
                </div>
              </TabsContent>
              
              {/* Warehouse Receipts Tab */}
              <TabsContent value="warehouse-receipts" className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <FormField
                    control={form.control}
                    name="warehouseReceiptNumbers"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warehouse Receipt Number(s)</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter receipt numbers, separated by commas" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="warehouseName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warehouse Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter warehouse name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="warehouseLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warehouse Location</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter warehouse location" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="commodityName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commodity Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Wheat, Rice, etc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="commodityGrade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commodity Grade</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Grade A, Premium, etc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input 
                            type="text" 
                            placeholder="e.g., 100" 
                            {...field} 
                            onChange={(e) => {
                              // Format numbers with commas
                              const value = e.target.value.replace(/[^0-9.]/g, '');
                              const formattedValue = value ? parseFloat(value).toLocaleString() : '';
                              field.onChange(formattedValue);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="unitOfMeasure"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit of Measure</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select unit" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="MT">Metric Tons (MT)</SelectItem>
                            <SelectItem value="Quintal">Quintal</SelectItem>
                            <SelectItem value="Kg">Kilogram (Kg)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="additionalNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any additional information about the commodity, storage conditions, etc." 
                          className="min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setActiveTab("loan-details")}
                  >
                    Back: Loan Details
                  </Button>
                  
                  <Button 
                    type="submit" 
                    disabled={submitMutation.isPending}
                  >
                    {submitMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : "Submit Application"}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-4 bg-muted/50 mt-4 rounded-b-lg">
        <div className="flex items-start space-x-2 text-sm text-muted-foreground">
          <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p><strong>Important:</strong> By submitting this application, you confirm that:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>The warehouse receipts provided are valid and issued by authorized warehouses</li>
              <li>You have the right to pledge these commodities as collateral</li>
              <li>The information provided is accurate and can be verified</li>
              <li>You consent to lien marking on these warehouse receipts if the loan is approved</li>
            </ul>
          </div>
          
          <div className="mt-6 border-t pt-4">
            <FormField
              control={form.control}
              name="termsAccepted"
              render={({ field }) => (
                <FormItem className="flex items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      I accept the terms and conditions for warehouse receipt financing
                    </FormLabel>
                    <FormDescription>
                      By checking this box, you agree to our lending terms, processing fees,
                      and collateral lien conditions. <Button variant="link" className="p-0">View Terms</Button>
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}