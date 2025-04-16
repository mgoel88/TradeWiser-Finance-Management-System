import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

// UI Components
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Alert,
  AlertDescription,
  AlertTitle
} from "@/components/ui/alert";

// Icons
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Loader2, 
  LucideIcon,
  FileCheck,
  FileWarning,
  FileX,
  FileQuestion,
  Building,
  CircleCheck,
  CircleDashed,
  BarChart4,
  Upload,
  Download,
  ChevronRight,
  ArrowRightCircle,
  XCircle,
  CalendarDays,
  BriefcaseBusiness,
  ThumbsUp,
  ThumbsDown,
  Wallet,
  Calendar,
  FileDown,
  Warehouse,
  Scale,
  User,
  Landmark,
  AlertTriangle
} from "lucide-react";

// Types
interface LoanApplication {
  id: number;
  applicationId: string;
  borrowerId: number;
  borrowerName: string;
  applicationType: string;
  requestedAmount: number;
  purpose: string;
  submitDate: string;
  status: 'pending_review' | 'documentation_required' | 'underwriting' | 'approved' | 'rejected';
  assignedTo?: number;
  assignedToName?: string;
  reviewerId?: number;
  reviewerName?: string;
  loanType: string;
  tenor: number;
  commodityName?: string;
  quantity?: number;
  warehouseReceipts?: string[];
  creditScore?: number;
  ltvRatio?: number;
  lastUpdated: string;
  documents?: LoanDocument[];
  warehouseDetails?: {
    name: string;
    location: string;
    type: string;
  };
  collateralValue?: number;
  actualDisbursementDate?: string;
  disbursementMethod?: string;
  expectedMaturityDate?: string;
  approvalDate?: string;
  interestRate?: number;
  processingFee?: number;
  comments?: string[];
  rejectionReason?: string;
  pendingDocuments?: string[];
}

interface LoanDocument {
  id: number;
  documentName: string;
  documentType: string;
  uploadDate: string;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  uploadedBy: number;
  uploadedByName: string;
}

interface Activity {
  id: number;
  activityType: string;
  description: string;
  timestamp: string;
  performedBy: string;
  details?: any;
}

interface LoanApplicationDetailsProps {
  applicationId: number;
  onClose: () => void;
}

const LoanApplicationDetails: React.FC<LoanApplicationDetailsProps> = ({
  applicationId,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [comments, setComments] = useState("");
  const [activeSection, setActiveSection] = useState<string>("all");
  const [uploading, setUploading] = useState(false);

  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch loan application details
  const {
    data: application,
    isLoading,
    error,
  } = useQuery<LoanApplication>({
    queryKey: [`/api/loan-applications/${applicationId}`],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', `/api/loan-applications/${applicationId}`);
        return res.json();
      } catch (error) {
        console.error("Error fetching loan application details:", error);
        throw error;
      }
    },
  });

  // Fetch application activity log
  const {
    data: activities = [],
    isLoading: loadingActivities,
  } = useQuery<Activity[]>({
    queryKey: [`/api/loan-applications/${applicationId}/activities`],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', `/api/loan-applications/${applicationId}/activities`);
        return res.json();
      } catch (error) {
        console.error("Error fetching application activities:", error);
        return [];
      }
    },
  });

  // Approve application mutation
  const approveMutation = useMutation({
    mutationFn: async (data: { comments: string }) => {
      const res = await apiRequest('POST', `/api/loan-applications/${applicationId}/approve`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/loan-applications/${applicationId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
      toast({
        title: 'Success',
        description: `Application ${application?.applicationId} has been approved.`,
      });
      setShowApproveDialog(false);
      setComments("");
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to approve application. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Reject application mutation
  const rejectMutation = useMutation({
    mutationFn: async (data: { rejectionReason: string }) => {
      const res = await apiRequest('POST', `/api/loan-applications/${applicationId}/reject`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/loan-applications/${applicationId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
      toast({
        title: 'Application Rejected',
        description: `Application ${application?.applicationId} has been rejected.`,
      });
      setShowRejectDialog(false);
      setComments("");
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject application. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Request documents mutation
  const requestDocumentsMutation = useMutation({
    mutationFn: async (data: { documents: string[], comments: string }) => {
      const res = await apiRequest('POST', `/api/loan-applications/${applicationId}/request-documents`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/loan-applications/${applicationId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
      toast({
        title: 'Documents Requested',
        description: 'Document request has been sent to the borrower.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to request documents. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Assign to underwriter mutation
  const assignToUnderwriterMutation = useMutation({
    mutationFn: async (data: { userId: number }) => {
      const res = await apiRequest('POST', `/api/loan-applications/${applicationId}/assign`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/loan-applications/${applicationId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
      toast({
        title: 'Application Assigned',
        description: 'Application has been assigned for underwriting.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to assign application. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_review':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending Review</Badge>;
      case 'documentation_required':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Documentation Required</Badge>;
      case 'underwriting':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Underwriting</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // Get status icon
  const getStatusIcon = (status: string): LucideIcon => {
    switch (status) {
      case 'pending_review':
        return Clock;
      case 'documentation_required':
        return FileText;
      case 'underwriting':
        return BarChart4;
      case 'approved':
        return CheckCircle2;
      case 'rejected':
        return AlertCircle;
      default:
        return FileQuestion;
    }
  };

  // Get document status icon
  const getDocumentStatusIcon = (status: string): LucideIcon => {
    switch (status) {
      case 'approved':
        return FileCheck;
      case 'rejected':
        return FileX;
      case 'pending':
      default:
        return FileWarning;
    }
  };

  // Get activity icon
  const getActivityIcon = (activityType: string): LucideIcon => {
    switch (activityType) {
      case 'APPLICATION_CREATED':
        return FileText;
      case 'DOCUMENT_UPLOADED':
        return Upload;
      case 'DOCUMENT_APPROVED':
        return CheckCircle2;
      case 'DOCUMENT_REJECTED':
        return XCircle;
      case 'STATUS_CHANGED':
        return ArrowRightCircle;
      case 'COMMENT_ADDED':
        return FileText;
      case 'ASSIGNED':
        return User;
      case 'APPROVED':
        return ThumbsUp;
      case 'REJECTED':
        return ThumbsDown;
      default:
        return Clock;
    }
  };

  // Handle approval
  const handleApprove = () => {
    approveMutation.mutate({ comments });
  };

  // Handle rejection
  const handleReject = () => {
    rejectMutation.mutate({ rejectionReason: comments });
  };

  // Parse loan type
  const getLoanTypeName = (type: string) => {
    switch (type) {
      case 'od':
        return 'Overdraft Facility';
      case 'term_loan':
        return 'Term Loan';
      case 'bullet_repayment':
        return 'Bullet Repayment Loan';
      case 'crop_loan':
        return 'Crop Loan';
      default:
        return type;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading application details...</p>
      </div>
    );
  }

  // Error state
  if (error || !application) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load application details. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  const StatusIcon = getStatusIcon(application.status);

  return (
    <div className="bg-white rounded-lg overflow-hidden max-h-[80vh] flex flex-col">
      <div className="bg-primary/5 p-4 flex justify-between items-center border-b">
        <div className="flex items-center">
          <FileText className="h-5 w-5 mr-2 text-primary" />
          <div>
            <h2 className="text-lg font-semibold">Loan Application: {application.applicationId}</h2>
            <p className="text-sm text-muted-foreground">
              Submitted on {formatDate(application.submitDate)}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(application.status)}
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="border-b bg-muted/30">
          <TabsList className="px-4 h-12">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary/10">
              <FileText className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="documents" className="data-[state=active]:bg-primary/10">
              <FileCheck className="h-4 w-4 mr-2" />
              Documents
            </TabsTrigger>
            <TabsTrigger value="activity" className="data-[state=active]:bg-primary/10">
              <Clock className="h-4 w-4 mr-2" />
              Activity Log
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto">
          <TabsContent value="overview" className="p-0 flex-1">
            <ScrollArea className="h-[calc(80vh-7rem)]">
              <div className="p-4 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Application Status Card */}
                  <Card className="md:col-span-3 border-l-4 border-l-primary">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center">
                          <div className="p-2 rounded-full bg-primary/10 mr-4">
                            <StatusIcon className="h-8 w-8 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">Current Status: {application.status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</h3>
                            <p className="text-muted-foreground">
                              Last updated on {formatDate(application.lastUpdated)}
                            </p>
                          </div>
                        </div>

                        <div className="space-x-2">
                          {application.status === 'pending_review' && (
                            <>
                              <Button 
                                variant="outline" 
                                onClick={() => assignToUnderwriterMutation.mutate({ userId: 5 })}
                                disabled={assignToUnderwriterMutation.isPending}
                              >
                                {assignToUnderwriterMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : (
                                  <User className="h-4 w-4 mr-2" />
                                )}
                                Assign to Underwriter
                              </Button>
                              <Button 
                                variant="outline" 
                                onClick={() => requestDocumentsMutation.mutate({ 
                                  documents: ['identity_proof', 'income_statement'], 
                                  comments: 'Please provide these documents for verification.' 
                                })}
                                disabled={requestDocumentsMutation.isPending}
                              >
                                {requestDocumentsMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : (
                                  <FileText className="h-4 w-4 mr-2" />
                                )}
                                Request Documents
                              </Button>
                            </>
                          )}
                          
                          {(application.status === 'pending_review' || application.status === 'underwriting') && (
                            <>
                              <Button 
                                variant="destructive" 
                                onClick={() => setShowRejectDialog(true)}
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Reject
                              </Button>
                              <Button 
                                variant="default"
                                onClick={() => setShowApproveDialog(true)}
                              >
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Approve
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {application.status === 'rejected' && application.rejectionReason && (
                        <Alert variant="destructive" className="mt-4">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Application Rejected</AlertTitle>
                          <AlertDescription>
                            {application.rejectionReason}
                          </AlertDescription>
                        </Alert>
                      )}
                      
                      {application.status === 'documentation_required' && application.pendingDocuments && (
                        <Alert className="mt-4 border-blue-200 bg-blue-50 text-blue-800">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Documents Required</AlertTitle>
                          <AlertDescription>
                            The following documents are required: {application.pendingDocuments.join(', ')}
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>

                  {/* Borrower Information */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <User className="h-4 w-4 mr-2 text-primary" />
                        Borrower Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Name</span>
                          <span className="font-medium">{application.borrowerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Borrower ID</span>
                          <span>{application.borrowerId}</span>
                        </div>
                        {application.creditScore && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Credit Score</span>
                            <span>{application.creditScore}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Button variant="outline" size="sm" className="w-full">
                        <User className="h-4 w-4 mr-2" />
                        View Borrower Profile
                      </Button>
                    </CardFooter>
                  </Card>

                  {/* Loan Details */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <BriefcaseBusiness className="h-4 w-4 mr-2 text-primary" />
                        Loan Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Loan Type</span>
                          <span className="font-medium">{getLoanTypeName(application.loanType)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Amount</span>
                          <span className="font-semibold">{formatCurrency(application.requestedAmount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tenor</span>
                          <span>{application.tenor} days</span>
                        </div>
                        {application.interestRate && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Interest Rate</span>
                            <span>{application.interestRate}% p.a.</span>
                          </div>
                        )}
                        {application.processingFee && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Processing Fee</span>
                            <span>{formatCurrency(application.processingFee)}</span>
                          </div>
                        )}
                        {application.ltvRatio && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">LTV Ratio</span>
                            <span>{application.ltvRatio}%</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Dates & Timeline */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-primary" />
                        Dates & Timeline
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Submission Date</span>
                          <span>{formatDate(application.submitDate)}</span>
                        </div>
                        {application.actualDisbursementDate && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Disbursement Date</span>
                            <span>{formatDate(application.actualDisbursementDate)}</span>
                          </div>
                        )}
                        {application.expectedMaturityDate && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Maturity Date</span>
                            <span>{formatDate(application.expectedMaturityDate)}</span>
                          </div>
                        )}
                        {application.approvalDate && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Approval Date</span>
                            <span>{formatDate(application.approvalDate)}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Warehouse Receipt Details */}
                  <Card className="md:col-span-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <Warehouse className="h-4 w-4 mr-2 text-primary" />
                        Warehouse Receipt Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium text-muted-foreground">Warehouse Information</h4>
                          <div className="text-sm">
                            <p><span className="font-medium">Name:</span> {application.warehouseDetails?.name || 'N/A'}</p>
                            <p><span className="font-medium">Location:</span> {application.warehouseDetails?.location || 'N/A'}</p>
                            <p><span className="font-medium">Type:</span> {application.warehouseDetails?.type || 'N/A'}</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-sm font-medium text-muted-foreground">Receipt Numbers</h4>
                          <div className="text-sm">
                            {application.warehouseReceipts && application.warehouseReceipts.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {application.warehouseReceipts.map((receipt, index) => (
                                  <Badge key={index} variant="outline" className="bg-muted/50">
                                    {receipt}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <p>No warehouse receipts available</p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-sm font-medium text-muted-foreground">Commodity Details</h4>
                          <div className="text-sm">
                            <p><span className="font-medium">Name:</span> {application.commodityName || 'N/A'}</p>
                            <p><span className="font-medium">Quantity:</span> {application.quantity || 'N/A'} MT</p>
                            <p><span className="font-medium">Collateral Value:</span> {application.collateralValue ? formatCurrency(application.collateralValue) : 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Loan Purpose */}
                  <Card className="md:col-span-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <FileText className="h-4 w-4 mr-2 text-primary" />
                        Loan Purpose
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{application.purpose}</p>
                    </CardContent>
                  </Card>

                  {/* Disbursement Details */}
                  {(application.status === 'approved' || application.disbursementMethod) && (
                    <Card className="md:col-span-3">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base flex items-center">
                          <Wallet className="h-4 w-4 mr-2 text-primary" />
                          Disbursement Details
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <h4 className="text-sm font-medium text-muted-foreground">Disbursement Method</h4>
                            <div className="text-sm">
                              <p>{application.disbursementMethod || 'Not specified'}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-sm font-medium text-muted-foreground">Disbursement Status</h4>
                            <div className="text-sm flex items-center">
                              {application.actualDisbursementDate ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                                  <span>Disbursed on {formatDate(application.actualDisbursementDate)}</span>
                                </>
                              ) : (
                                <>
                                  <Clock className="h-4 w-4 text-yellow-500 mr-2" />
                                  <span>Pending Disbursement</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-sm font-medium text-muted-foreground">Disbursement Amount</h4>
                            <div className="text-sm font-semibold">
                              {formatCurrency(application.requestedAmount)}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Comments Section */}
                  {application.comments && application.comments.length > 0 && (
                    <Card className="md:col-span-3">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base flex items-center">
                          <FileText className="h-4 w-4 mr-2 text-primary" />
                          Comments & Notes
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {application.comments.map((comment, index) => (
                            <div key={index} className="border-l-2 border-muted pl-4 py-2">
                              <p className="text-sm">{comment}</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="documents" className="p-0 flex-1">
            <ScrollArea className="h-[calc(80vh-7rem)]">
              <div className="p-4 space-y-6">
                <div className="flex justify-between items-center mb-4">
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold">Application Documents</h3>
                    <p className="text-sm text-muted-foreground">
                      View and manage documents for this loan application
                    </p>
                  </div>
                  <Button>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload New Document
                  </Button>
                </div>

                <div className="flex space-x-2 mb-4">
                  <Button
                    variant={activeSection === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveSection('all')}
                  >
                    All Documents
                  </Button>
                  <Button
                    variant={activeSection === 'pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveSection('pending')}
                  >
                    Pending Review
                  </Button>
                  <Button
                    variant={activeSection === 'approved' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveSection('approved')}
                  >
                    Approved
                  </Button>
                  <Button
                    variant={activeSection === 'rejected' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveSection('rejected')}
                  >
                    Rejected
                  </Button>
                </div>

                {!application.documents || application.documents.length === 0 ? (
                  <div className="text-center py-8 border rounded-lg bg-muted/30">
                    <FileQuestion className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <h3 className="text-lg font-medium mb-1">No Documents Found</h3>
                    <p className="text-sm text-muted-foreground">
                      There are no documents associated with this application yet
                    </p>
                  </div>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]">Status</TableHead>
                          <TableHead>Document Name</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Uploaded By</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {application.documents
                          .filter(doc => activeSection === 'all' || doc.status === activeSection)
                          .map((document) => {
                            const StatusIcon = getDocumentStatusIcon(document.status);
                            return (
                              <TableRow key={document.id}>
                                <TableCell>
                                  <div className="flex items-center">
                                    <StatusIcon className={`h-4 w-4 ${
                                      document.status === 'approved' 
                                        ? 'text-green-500' 
                                        : document.status === 'rejected' 
                                          ? 'text-red-500' 
                                          : 'text-yellow-500'
                                    }`} />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="font-medium">{document.documentName}</div>
                                </TableCell>
                                <TableCell>{document.documentType}</TableCell>
                                <TableCell>{document.uploadedByName}</TableCell>
                                <TableCell>{formatDate(document.uploadDate)}</TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end space-x-2">
                                    <Button variant="ghost" size="icon">
                                      <Download className="h-4 w-4" />
                                    </Button>
                                    {document.status === 'pending' && (
                                      <>
                                        <Button variant="ghost" size="icon" className="text-green-600">
                                          <CheckCircle2 className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="text-red-600">
                                          <XCircle className="h-4 w-4" />
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {/* Required Documents Section */}
                {application.pendingDocuments && application.pendingDocuments.length > 0 && (
                  <div className="mt-8">
                    <div className="flex items-center mb-4">
                      <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2" />
                      <h3 className="text-lg font-semibold">Required Documents</h3>
                    </div>
                    
                    <Alert variant="warning">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Documents Required</AlertTitle>
                      <AlertDescription>
                        The following documents are required to proceed with the application.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="mt-4 space-y-2">
                      {application.pendingDocuments.map((doc, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-md">
                          <div className="flex items-center">
                            <FileWarning className="h-5 w-5 text-yellow-500 mr-3" />
                            <div>
                              <p className="font-medium">{doc.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</p>
                              <p className="text-xs text-muted-foreground">Required for verification</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            <Upload className="h-4 w-4 mr-2" />
                            Upload
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="activity" className="p-0 flex-1">
            <ScrollArea className="h-[calc(80vh-7rem)]">
              <div className="p-4 space-y-6">
                <div className="flex justify-between items-center mb-4">
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold">Activity Log</h3>
                    <p className="text-sm text-muted-foreground">
                      History of all activities related to this application
                    </p>
                  </div>
                </div>

                {loadingActivities ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : activities.length === 0 ? (
                  <div className="text-center py-8 border rounded-lg bg-muted/30">
                    <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <h3 className="text-lg font-medium mb-1">No Activity Found</h3>
                    <p className="text-sm text-muted-foreground">
                      There is no recorded activity for this application yet
                    </p>
                  </div>
                ) : (
                  <div className="relative pl-6 border-l-2 border-muted">
                    {activities.map((activity, index) => {
                      const ActivityIcon = getActivityIcon(activity.activityType);
                      return (
                        <div key={index} className="mb-6 relative">
                          <div className="absolute -left-[25px] bg-background p-1 rounded-full border-2 border-muted">
                            <ActivityIcon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="bg-muted/20 p-4 rounded-lg">
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="font-medium">{activity.activityType.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</h4>
                              <span className="text-xs text-muted-foreground">
                                {new Date(activity.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm">{activity.description}</p>
                            <div className="flex items-center mt-2 text-xs text-muted-foreground">
                              <User className="h-3 w-3 mr-1" />
                              {activity.performedBy}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </div>
      </Tabs>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Loan Application</DialogTitle>
            <DialogDescription>
              You are about to approve the loan application {application.applicationId}. 
              This will move the application to the approved state and initiate the loan disbursement process.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="approve-comments">Comments (Optional)</Label>
              <Textarea
                id="approve-comments"
                placeholder="Add any comments or conditions for approval"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleApprove} disabled={approveMutation.isPending}>
              {approveMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Approving...
                </>
              ) : (
                "Approve Application"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Loan Application</DialogTitle>
            <DialogDescription>
              You are about to reject the loan application {application.applicationId}. 
              Please provide a reason for rejection.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reject-reason">Rejection Reason <span className="text-red-500">*</span></Label>
              <Textarea
                id="reject-reason"
                placeholder="Please provide a detailed reason for rejecting this application"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={4}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject} 
              disabled={rejectMutation.isPending || !comments.trim()}
            >
              {rejectMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                "Reject Application"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoanApplicationDetails;