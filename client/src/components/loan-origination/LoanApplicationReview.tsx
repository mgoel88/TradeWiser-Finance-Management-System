import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

// UI Components
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Loader2, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  FileText, 
  User, 
  Box, 
  Send, 
  HelpCircle,
  FileCheck,
  Percent 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Types
type LoanApplication = {
  id: number;
  borrowerId: number;
  borrowerName: string;
  applicationDate: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'more_info_required';
  requestedAmount: number;
  loanType: string;
  purpose: string;
  tenor: number;
  assignedTo?: number;
  warehouseReceiptNumbers: string[];
  warehouseName: string;
  warehouseLocation: string;
  commodityName: string;
  commodityGrade: string;
  quantity: number;
  unitOfMeasure: string;
  currentMarketPrice?: number;
  collateralValue?: number;
  ltv?: number;
  creditScore?: number;
  riskRating?: 'low' | 'medium' | 'high';
  reviewNotes?: string[];
  additionalNotes?: string;
};

type Borrower = {
  id: number;
  userId: number;
  fullName: string;
  businessName?: string;
  entityType: string;
  kycStatus: 'not_submitted' | 'pending' | 'verified' | 'rejected';
  lastUpdated: string;
};

// Review decision schema
const reviewDecisionSchema = z.object({
  decision: z.enum(['approve', 'reject', 'more_info', 'assign']),
  notes: z.string().min(10, "Please provide detailed notes about your decision").max(500),
  assignedTo: z.number().optional(),
  approvedAmount: z.number().optional(),
  interestRate: z.number().optional(),
  processingFee: z.number().optional(),
  ltvRatio: z.number().optional(),
  additionalConditions: z.string().optional(),
});

type ReviewDecisionValues = z.infer<typeof reviewDecisionSchema>;

export default function LoanApplicationReview({ applicationId }: { applicationId: number }) {
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedDecision, setSelectedDecision] = useState<ReviewDecisionValues | null>(null);
  const [activeTab, setActiveTab] = useState("application-details");
  
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Form for review decision
  const form = useForm<ReviewDecisionValues>({
    resolver: zodResolver(reviewDecisionSchema),
    defaultValues: {
      decision: 'approve',
      notes: '',
      approvedAmount: 0,
      interestRate: 12.5,
      processingFee: 1,
      ltvRatio: 70,
    },
  });
  
  // Fetch application details
  const { data: application, isLoading, error } = useQuery<LoanApplication>({
    queryKey: ['/api/loan-applications', applicationId],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/loan-applications/${applicationId}`);
      return res.json();
    },
  });
  
  // Fetch borrower details
  const { data: borrower } = useQuery<Borrower>({
    queryKey: ['/api/borrowers', application?.borrowerId],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/borrowers/${application?.borrowerId}`);
      return res.json();
    },
    enabled: !!application?.borrowerId,
  });
  
  // Fetch team members for assignment (only for underwriters and admins)
  const { data: teamMembers } = useQuery<{id: number, name: string, role: string}[]>({
    queryKey: ['/api/team-members'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/team-members');
      return res.json();
    },
    enabled: user?.role === 'underwriter' || user?.role === 'admin',
  });
  
  // Submit review decision
  const reviewMutation = useMutation({
    mutationFn: async (data: ReviewDecisionValues) => {
      const res = await apiRequest('POST', `/api/loan-applications/${applicationId}/review`, {
        ...data,
        reviewerId: user?.id,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications', applicationId] });
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
      toast({
        title: 'Review submitted',
        description: `The loan application has been ${form.getValues().decision === 'approve' ? 'approved' : form.getValues().decision === 'reject' ? 'rejected' : 'updated'}.`,
      });
      setReviewDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Handle review submission
  const onSubmitReview = (values: ReviewDecisionValues) => {
    setSelectedDecision(values);
    setConfirmDialogOpen(true);
  };
  
  const confirmReview = () => {
    if (selectedDecision) {
      reviewMutation.mutate(selectedDecision);
    }
    setConfirmDialogOpen(false);
  };
  
  // Calculate LTV ratio
  const calculateLTV = (approvedAmount: number, collateralValue: number) => {
    if (!collateralValue) return 0;
    return (approvedAmount / collateralValue) * 100;
  };
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  // Status badge color
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'under_review':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Under Review</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>;
      case 'more_info_required':
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">More Info Required</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  // KYC status badge
  const getKycStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Verified</Badge>;
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>;
      case 'not_submitted':
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Not Submitted</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  // Risk rating badge
  const getRiskRatingBadge = (rating?: string) => {
    switch (rating) {
      case 'low':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Low Risk</Badge>;
      case 'medium':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Medium Risk</Badge>;
      case 'high':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">High Risk</Badge>;
      default:
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Not Assessed</Badge>;
    }
  };
  
  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-2">Loading application details...</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Error state
  if (error || !application) {
    return (
      <Card className="border-red-200">
        <CardHeader className="bg-red-50 text-red-800">
          <CardTitle className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Error Loading Application
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <p>There was an error loading the application details. Please try again or contact support.</p>
          <Button className="mt-4" variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/loan-applications', applicationId] })}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <>
      <div className="space-y-6">
        {/* Application Status Banner */}
        <Card className={`${
            application.status === 'approved' ? 'border-green-200 bg-green-50' :
            application.status === 'rejected' ? 'border-red-200 bg-red-50' :
            application.status === 'more_info_required' ? 'border-purple-200 bg-purple-50' :
            application.status === 'under_review' ? 'border-blue-200 bg-blue-50' :
            'border-yellow-200 bg-yellow-50'
          }`}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center">
              {application.status === 'approved' && <CheckCircle className="h-5 w-5 mr-2 text-green-600" />}
              {application.status === 'rejected' && <XCircle className="h-5 w-5 mr-2 text-red-600" />}
              {application.status === 'more_info_required' && <HelpCircle className="h-5 w-5 mr-2 text-purple-600" />}
              {application.status === 'under_review' && <Clock className="h-5 w-5 mr-2 text-blue-600" />}
              {application.status === 'pending' && <Clock className="h-5 w-5 mr-2 text-yellow-600" />}
              
              <div>
                <p className="font-medium">Application {getStatusBadge(application.status)}</p>
                <p className="text-sm">Application ID: {application.id} • Submitted on {new Date(application.applicationDate).toLocaleDateString()}</p>
              </div>
            </div>
            
            {/* Only show action buttons for certain roles and statuses */}
            {(user?.role === 'loan_officer' || user?.role === 'underwriter' || user?.role === 'admin') && 
             (application.status === 'pending' || application.status === 'under_review') && (
              <Button onClick={() => setReviewDialogOpen(true)}>
                Review Application
              </Button>
            )}
          </CardContent>
        </Card>
        
        {/* Application Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="application-details">Application Details</TabsTrigger>
            <TabsTrigger value="borrower-details">Borrower Details</TabsTrigger>
            <TabsTrigger value="collateral-details">Collateral & Risk</TabsTrigger>
          </TabsList>
          
          {/* Application Details Tab */}
          <TabsContent value="application-details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Loan Application Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                  <div>
                    <Label className="text-sm text-muted-foreground">Loan Type</Label>
                    <p className="font-medium capitalize">{application.loanType}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-muted-foreground">Requested Amount</Label>
                    <p className="font-medium">{formatCurrency(application.requestedAmount)}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-muted-foreground">Purpose</Label>
                    <p className="font-medium">{application.purpose}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-muted-foreground">Tenor</Label>
                    <p className="font-medium">{application.tenor} days</p>
                  </div>
                  
                  <div className="col-span-2">
                    <Label className="text-sm text-muted-foreground">Additional Notes</Label>
                    <p>{application.additionalNotes || 'No additional notes provided'}</p>
                  </div>
                </div>
                
                {/* Review History Accordion */}
                {application.reviewNotes && application.reviewNotes.length > 0 && (
                  <Accordion type="single" collapsible className="w-full mt-6">
                    <AccordionItem value="review-history">
                      <AccordionTrigger>Review History</AccordionTrigger>
                      <AccordionContent>
                        {application.reviewNotes.map((note, index) => (
                          <div key={index} className="border-b last:border-0 py-3">
                            <p className="text-sm text-muted-foreground">{new Date().toLocaleString()}</p>
                            <p>{note}</p>
                          </div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Borrower Details Tab */}
          <TabsContent value="borrower-details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Borrower Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {borrower ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                    <div>
                      <Label className="text-sm text-muted-foreground">Borrower Name</Label>
                      <p className="font-medium">{borrower.fullName}</p>
                    </div>
                    
                    <div>
                      <Label className="text-sm text-muted-foreground">KYC Status</Label>
                      <p className="font-medium">{getKycStatusBadge(borrower.kycStatus)}</p>
                    </div>
                    
                    <div>
                      <Label className="text-sm text-muted-foreground">Entity Type</Label>
                      <p className="font-medium capitalize">{borrower.entityType.replace('_', ' ')}</p>
                    </div>
                    
                    {borrower.businessName && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Business Name</Label>
                        <p className="font-medium">{borrower.businessName}</p>
                      </div>
                    )}
                    
                    <div>
                      <Label className="text-sm text-muted-foreground">Last Updated</Label>
                      <p className="font-medium">{new Date(borrower.lastUpdated).toLocaleDateString()}</p>
                    </div>
                    
                    {application.creditScore && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Credit Score</Label>
                        <p className="font-medium">{application.creditScore}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex justify-center items-center p-4">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <p>Loading borrower details...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Collateral & Risk Tab */}
          <TabsContent value="collateral-details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <Box className="h-5 w-5 mr-2" />
                  Warehouse Receipt & Collateral
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                  <div>
                    <Label className="text-sm text-muted-foreground">Warehouse Name</Label>
                    <p className="font-medium">{application.warehouseName}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-muted-foreground">Warehouse Location</Label>
                    <p className="font-medium">{application.warehouseLocation}</p>
                  </div>
                  
                  <div className="col-span-2">
                    <Label className="text-sm text-muted-foreground">Warehouse Receipt Numbers</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {application.warehouseReceiptNumbers.map((number, index) => (
                        <Badge key={index} variant="secondary">{number}</Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-muted-foreground">Commodity</Label>
                    <p className="font-medium">{application.commodityName}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-muted-foreground">Grade</Label>
                    <p className="font-medium">{application.commodityGrade}</p>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-muted-foreground">Quantity</Label>
                    <p className="font-medium">{application.quantity.toLocaleString()} {application.unitOfMeasure}</p>
                  </div>
                  
                  {application.currentMarketPrice && (
                    <div>
                      <Label className="text-sm text-muted-foreground">Current Market Price</Label>
                      <p className="font-medium">₹{application.currentMarketPrice.toLocaleString()} per {application.unitOfMeasure}</p>
                    </div>
                  )}
                </div>
                
                {/* Collateral Valuation */}
                {application.collateralValue && (
                  <div className="mt-6 border-t pt-6">
                    <h3 className="font-semibold mb-4">Collateral Valuation</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card className="bg-primary-50">
                        <CardContent className="pt-6">
                          <div className="text-center">
                            <p className="text-sm text-muted-foreground mb-1">Total Collateral Value</p>
                            <p className="text-2xl font-bold">{formatCurrency(application.collateralValue)}</p>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="bg-primary-50">
                        <CardContent className="pt-6">
                          <div className="text-center">
                            <p className="text-sm text-muted-foreground mb-1">Requested LTV</p>
                            <p className="text-2xl font-bold">
                              {application.ltv ? application.ltv.toFixed(2) : calculateLTV(application.requestedAmount, application.collateralValue).toFixed(2)}%
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="bg-primary-50">
                        <CardContent className="pt-6">
                          <div className="text-center">
                            <p className="text-sm text-muted-foreground mb-1">Risk Rating</p>
                            <p className="text-xl font-bold flex justify-center items-center">
                              {getRiskRatingBadge(application.riskRating)}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Loan Application</DialogTitle>
            <DialogDescription>
              Review and process the loan application. Your decision will be recorded in the audit log.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitReview)} className="space-y-6">
              {/* Decision */}
              <FormField
                control={form.control}
                name="decision"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Decision</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select decision" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="approve">Approve Application</SelectItem>
                        <SelectItem value="reject">Reject Application</SelectItem>
                        <SelectItem value="more_info">Request More Information</SelectItem>
                        <SelectItem value="assign">Assign to Team Member</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Assigned To - only show if decision is "assign" */}
              {form.watch("decision") === "assign" && (
                <FormField
                  control={form.control}
                  name="assignedTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assign To</FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select team member" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teamMembers?.map((member) => (
                            <SelectItem key={member.id} value={member.id.toString()}>
                              {member.name} ({member.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              {/* Approval details - only show if decision is "approve" */}
              {form.watch("decision") === "approve" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="approvedAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Approved Amount (₹)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                              defaultValue={application.requestedAmount}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="interestRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Interest Rate (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.1" 
                              {...field} 
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="processingFee"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Processing Fee (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.1" 
                              {...field} 
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="ltvRatio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>LTV Ratio (%)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="additionalConditions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Conditions (if any)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter any additional conditions for approval" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              
              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Review Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Provide detailed notes about your decision" 
                        className="min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      These notes will be recorded in the audit log and may be visible to the borrower.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setReviewDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {form.watch("decision") === "approve" ? "Approve Application" :
                   form.watch("decision") === "reject" ? "Reject Application" :
                   form.watch("decision") === "more_info" ? "Request More Information" :
                   "Assign Application"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selectedDecision?.decision === "approve" ? "Confirm Approval" :
               selectedDecision?.decision === "reject" ? "Confirm Rejection" :
               selectedDecision?.decision === "more_info" ? "Confirm Information Request" :
               "Confirm Assignment"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedDecision?.decision === "approve" && (
                <>
                  You are about to approve this loan application for {formatCurrency(selectedDecision.approvedAmount || 0)} with an interest rate of {selectedDecision.interestRate}% and LTV of {selectedDecision.ltvRatio}%.
                </>
              )}
              
              {selectedDecision?.decision === "reject" && (
                <>
                  You are about to reject this loan application. This action cannot be undone.
                </>
              )}
              
              {selectedDecision?.decision === "more_info" && (
                <>
                  You are requesting additional information from the borrower. The application will be marked as "More Info Required".
                </>
              )}
              
              {selectedDecision?.decision === "assign" && (
                <>
                  You are assigning this application to another team member for review.
                </>
              )}
              
              <div className="mt-4 pt-4 border-t border-muted">
                <p className="font-medium">Review Notes:</p>
                <p className="italic">{selectedDecision?.notes}</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReview}>
              {selectedDecision?.decision === "approve" ? "Approve" :
               selectedDecision?.decision === "reject" ? "Reject" :
               selectedDecision?.decision === "more_info" ? "Request Info" :
               "Assign"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}