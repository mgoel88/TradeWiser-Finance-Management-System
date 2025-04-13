import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// UI Components
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Upload, AlertTriangle, CheckCircle2 } from "lucide-react";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Define KYC verification schema
const kycVerificationSchema = z.object({
  // Personal Information
  fullName: z.string().min(3, "Full name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"], {
    required_error: "Gender is required",
  }),
  
  // Identity Verification
  panNumber: z.string()
    .min(10, "PAN number must be 10 characters")
    .max(10, "PAN number must be 10 characters")
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number format"),
  aadhaarNumber: z.string()
    .min(12, "Aadhaar number must be 12 digits")
    .max(12, "Aadhaar number must be 12 digits")
    .regex(/^[0-9]{12}$/, "Aadhaar number must contain only digits"),
  
  // Address Information
  addressLine1: z.string().min(5, "Address line 1 is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string()
    .min(6, "Pincode must be 6 digits")
    .max(6, "Pincode must be 6 digits")
    .regex(/^[0-9]{6}$/, "Pincode must contain only digits"),
  
  // Contact Information
  mobileNumber: z.string()
    .min(10, "Mobile number must be 10 digits")
    .max(10, "Mobile number must be 10 digits")
    .regex(/^[0-9]{10}$/, "Mobile number must contain only digits"),
  emailAddress: z.string().email("Invalid email address format"),
  
  // Business Information (for business entities)
  entityType: z.enum(["individual", "proprietorship", "partnership", "private_limited", "llp"], {
    required_error: "Entity type is required",
  }),
  gstNumber: z.string().optional()
    .refine(val => !val || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val), {
      message: "Invalid GST number format",
    }),
  businessPanNumber: z.string().optional()
    .refine(val => !val || /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val), {
      message: "Invalid business PAN number format",
    }),
  
  // Document Uploads (these would be file uploads in a real application)
  panCardUploaded: z.boolean().refine(val => val, {
    message: "PAN card upload is required",
  }),
  aadhaarCardUploaded: z.boolean().refine(val => val, {
    message: "Aadhaar card upload is required",
  }),
  addressProofUploaded: z.boolean().refine(val => val, {
    message: "Address proof upload is required",
  }),
  businessProofUploaded: z.boolean().optional(),
  
  // Consent
  consentToVerification: z.boolean().refine(val => val, {
    message: "You must consent to verification",
  }),
  consentToDataSharing: z.boolean().refine(val => val, {
    message: "You must consent to data sharing as per RBI guidelines",
  }),
});

type KYCVerificationValues = z.infer<typeof kycVerificationSchema>;

const documentTypes = [
  { id: "panCardUploaded", label: "PAN Card", required: true },
  { id: "aadhaarCardUploaded", label: "Aadhaar Card (Front & Back)", required: true },
  { id: "addressProofUploaded", label: "Address Proof (Utility Bill/Bank Statement)", required: true },
  { id: "businessProofUploaded", label: "Business Registration Proof", required: false },
];

export default function KYCVerificationForm() {
  const [activeTab, setActiveTab] = useState("personal-info");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<"idle" | "success" | "failed">("idle");
  const [showConsentDialog, setShowConsentDialog] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Setup form with validation
  const form = useForm<KYCVerificationValues>({
    resolver: zodResolver(kycVerificationSchema),
    defaultValues: {
      fullName: user?.fullName || "",
      dateOfBirth: "",
      gender: "male",
      panNumber: "",
      aadhaarNumber: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      pincode: "",
      mobileNumber: "",
      emailAddress: user?.email || "",
      entityType: "individual",
      gstNumber: "",
      businessPanNumber: "",
      panCardUploaded: false,
      aadhaarCardUploaded: false,
      addressProofUploaded: false,
      businessProofUploaded: false,
      consentToVerification: false,
      consentToDataSharing: false,
    },
  });

  const watchEntityType = form.watch("entityType");
  const isBusinessEntity = watchEntityType !== "individual";

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async (data: KYCVerificationValues) => {
      // First submit the KYC data
      const response = await apiRequest("POST", "/api/kyc-verification", {
        ...data,
        userId: user?.id,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "KYC verification failed");
      }
      
      // Then initiate verification (this would connect to third-party KYC APIs in a real app)
      setIsVerifying(true);
      
      // Simulate verification process
      return new Promise<{success: boolean, message: string}>((resolve) => {
        setTimeout(() => {
          setIsVerifying(false);
          // In a real app, this would be the result from the verification API
          const result = {
            success: true,
            message: "KYC verification completed successfully."
          };
          
          if (result.success) {
            setVerificationStatus("success");
          } else {
            setVerificationStatus("failed");
          }
          
          resolve(result);
        }, 3000);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kyc-verification", user?.id] });
      toast({
        title: "KYC Verification Successful",
        description: "Your KYC details have been verified successfully.",
      });
    },
    onError: (error: Error) => {
      setVerificationStatus("failed");
      toast({
        title: "Verification failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Simulate document upload (in a real app, this would upload to a server)
  const handleDocumentUpload = (documentId: string) => {
    form.setValue(documentId as any, true);
    form.clearErrors(documentId as any);
    
    toast({
      title: "Document uploaded",
      description: "Your document has been uploaded successfully.",
    });
  };

  // Handle form submission
  const onSubmit = (values: KYCVerificationValues) => {
    setShowConsentDialog(true);
  };
  
  const confirmSubmit = () => {
    setShowConsentDialog(false);
    submitMutation.mutate(form.getValues());
  };

  return (
    <>
      <Card className="w-full shadow-sm">
        <CardHeader>
          <CardTitle>KYC Verification</CardTitle>
          <CardDescription>
            Complete your KYC verification to expedite loan processing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4 mb-8">
                  <TabsTrigger value="personal-info">Personal</TabsTrigger>
                  <TabsTrigger value="identity-info">Identity</TabsTrigger>
                  <TabsTrigger value="business-info">Business</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                </TabsList>
                
                {/* Personal Information Tab */}
                <TabsContent value="personal-info" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="As per PAN card" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date of Birth</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gender</FormLabel>
                          <FormControl>
                            <select
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              {...field}
                            >
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="mobileNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mobile Number</FormLabel>
                          <FormControl>
                            <Input placeholder="10-digit mobile number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="emailAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="Your email address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end">
                    <Button type="button" onClick={() => setActiveTab("identity-info")}>
                      Next: Identity Details
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Identity Information Tab */}
                <TabsContent value="identity-info" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="panNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>PAN Number</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="ABCDE1234F" 
                              {...field} 
                              onChange={(e) => {
                                field.onChange(e.target.value.toUpperCase());
                              }}
                            />
                          </FormControl>
                          <FormDescription>
                            10-character alphanumeric identifier
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="aadhaarNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Aadhaar Number</FormLabel>
                          <FormControl>
                            <Input placeholder="12-digit Aadhaar number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="addressLine1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address Line 1</FormLabel>
                        <FormControl>
                          <Input placeholder="House/Flat No., Building Name, Street" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="addressLine2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address Line 2 (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Area, Landmark, etc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="Your city" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State</FormLabel>
                          <FormControl>
                            <Input placeholder="Your state" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="pincode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pincode</FormLabel>
                          <FormControl>
                            <Input placeholder="6-digit pincode" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="flex justify-between">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setActiveTab("personal-info")}
                    >
                      Back: Personal Details
                    </Button>
                    
                    <Button 
                      type="button" 
                      onClick={() => setActiveTab("business-info")}
                    >
                      Next: Business Details
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Business Information Tab */}
                <TabsContent value="business-info" className="space-y-6">
                  <FormField
                    control={form.control}
                    name="entityType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Entity Type</FormLabel>
                        <FormControl>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="individual">Individual</option>
                            <option value="proprietorship">Proprietorship</option>
                            <option value="partnership">Partnership</option>
                            <option value="private_limited">Private Limited Company</option>
                            <option value="llp">Limited Liability Partnership (LLP)</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {isBusinessEntity && (
                    <>
                      <FormField
                        control={form.control}
                        name="businessPanNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business PAN Number</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="ABCDE1234F" 
                                {...field} 
                                onChange={(e) => {
                                  field.onChange(e.target.value.toUpperCase());
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="gstNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>GST Number (if applicable)</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="e.g., 27AAPFU0939F1ZV" 
                                {...field} 
                                onChange={(e) => {
                                  field.onChange(e.target.value.toUpperCase());
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                  
                  <div className="flex justify-between">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setActiveTab("identity-info")}
                    >
                      Back: Identity Details
                    </Button>
                    
                    <Button 
                      type="button" 
                      onClick={() => setActiveTab("documents")}
                    >
                      Next: Document Upload
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Documents Tab */}
                <TabsContent value="documents" className="space-y-6">
                  <div className="grid grid-cols-1 gap-6">
                    {documentTypes.map((doc) => (
                      <div key={doc.id} className={`border rounded-md p-4 ${isBusinessEntity || !doc.id.includes('business') ? 'block' : 'hidden'}`}>
                        <div className="flex justify-between items-center mb-2">
                          <p className="font-medium">
                            {doc.label}
                            {doc.required && <span className="text-red-500 ml-1">*</span>}
                          </p>
                          <div className="flex items-center text-sm">
                            {form.watch(doc.id as any) ? (
                              <span className="text-green-600 flex items-center">
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                Uploaded
                              </span>
                            ) : (
                              <span className="text-muted-foreground">Not uploaded</span>
                            )}
                          </div>
                        </div>
                        
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full mt-2"
                          onClick={() => handleDocumentUpload(doc.id)}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload {doc.label}
                        </Button>
                        
                        {form.formState.errors[doc.id as keyof KYCVerificationValues] && (
                          <p className="text-sm text-destructive mt-2">
                            {form.formState.errors[doc.id as keyof KYCVerificationValues]?.message?.toString()}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <div className="space-y-3 pt-4 border-t">
                    <FormField
                      control={form.control}
                      name="consentToVerification"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              I consent to the verification of my KYC information with relevant authorities
                            </FormLabel>
                            <FormMessage />
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="consentToDataSharing"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              I consent to the sharing of my data as per RBI guidelines on digital lending
                            </FormLabel>
                            <FormMessage />
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="flex justify-between">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setActiveTab("business-info")}
                    >
                      Back: Business Details
                    </Button>
                    
                    <Button 
                      type="submit" 
                      disabled={submitMutation.isPending || isVerifying}
                    >
                      Submit KYC Information
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </form>
          </Form>
          
          {/* Verification Status */}
          {verificationStatus !== "idle" && (
            <Alert
              className={`mt-6 ${
                verificationStatus === "success" ? "bg-green-50 text-green-900 border-green-200" : 
                "bg-red-50 text-red-900 border-red-200"
              }`}
            >
              {verificationStatus === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-red-600" />
              )}
              <AlertTitle>
                {verificationStatus === "success" ? "KYC Verified" : "Verification Failed"}
              </AlertTitle>
              <AlertDescription>
                {verificationStatus === "success" 
                  ? "Your KYC information has been successfully verified. You can now proceed with loan applications."
                  : "There was an issue verifying your KYC information. Please check the details and try again, or contact support."}
              </AlertDescription>
            </Alert>
          )}
          
          {/* Verification Progress */}
          {isVerifying && (
            <div className="mt-6 p-4 border rounded-md bg-blue-50 text-blue-900 border-blue-200">
              <div className="flex items-center space-x-3">
                <Loader2 className="h-5 w-5 animate-spin text-blue-700" />
                <div>
                  <h4 className="font-semibold">Verifying your information</h4>
                  <p className="text-sm">This may take a few moments. Please do not close this page.</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="bg-muted/50 rounded-b-lg flex-col items-start">
          <div className="text-sm text-muted-foreground">
            <p className="font-semibold mb-1">Important Information:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>All information provided will be verified with relevant authorities</li>
              <li>Providing false information may lead to rejection of loan applications</li>
              <li>Your data will be protected as per the IT Act 2000 and RBI guidelines</li>
            </ul>
          </div>
        </CardFooter>
      </Card>
      
      {/* Consent Dialog */}
      <AlertDialog open={showConsentDialog} onOpenChange={setShowConsentDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Submission</AlertDialogTitle>
            <AlertDialogDescription>
              <p className="mb-4">
                By submitting this KYC information, you confirm that:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>All information provided is accurate and complete</li>
                <li>You authorize us to verify this information with relevant authorities including credit bureaus</li>
                <li>You consent to the usage of this information for loan processing and regulatory reporting</li>
                <li>Your information will be shared only with authorized entities as per RBI guidelines</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSubmit}>
              I Understand & Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}