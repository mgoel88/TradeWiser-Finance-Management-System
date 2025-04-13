import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

// Layout Components
import MainLayout from '@/components/layout/main-layout';

// UI Components
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from '@/components/ui/separator';

// Loan Origination Components
import LoanApplicationForm from '@/components/loan-origination/LoanApplicationForm';
import KYCVerificationForm from '@/components/loan-origination/KYCVerificationForm';
import LoanApplicationReview from '@/components/loan-origination/LoanApplicationReview';

// Icons
import { 
  AlertCircle, 
  FileText, 
  Plus, 
  Search, 
  Upload, 
  Filter, 
  Download, 
  ChevronRight, 
  Users,
  ClipboardCheck,
  CreditCard,
  BarChart3,
  UserCheck,
  Loader2,
  Eye,
  ArrowUpDown,
  AlertTriangle
} from 'lucide-react';

// Types for loan applications
type LoanApplication = {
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
  reviewerId?: number;
  loanType: string;
  tenor: number;
  commodityName?: string;
  quantity?: number;
  warehouseReceipts?: string[];
  creditScore?: number;
  ltvRatio?: number;
  lastUpdated: string;
};

const LoanOrigination = () => {
  const [activeTab, setActiveTab] = useState('new-applications');
  const [openApplicationId, setOpenApplicationId] = useState<number | null>(null);
  const [showNewApplicationDialog, setShowNewApplicationDialog] = useState(false);
  const [showKYCDialog, setShowKYCDialog] = useState(false);
  const [showLoanReviewDialog, setShowLoanReviewDialog] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortField, setSortField] = useState<string>("submitDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  // Fetch loan applications
  const {
    data: loanApplications = [],
    isLoading,
    error,
  } = useQuery<LoanApplication[]>({
    queryKey: ['/api/loan-applications'],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/loan-applications');
        return res.json();
      } catch (error) {
        console.error("Error fetching loan applications:", error);
        // Return mock data for development until the API is ready
        return [
          {
            id: 1,
            applicationId: 'LN-2023-0475',
            borrowerId: 101,
            borrowerName: 'Bharat Kisan Federation',
            applicationType: 'New Credit Line',
            requestedAmount: 1250000,
            purpose: 'Working capital for agricultural commodities',
            submitDate: '2023-05-02',
            status: 'pending_review',
            loanType: 'od',
            tenor: 90,
            commodityName: 'Wheat',
            quantity: 50,
            warehouseReceipts: ['WR-1234', 'WR-1235'],
            lastUpdated: '2023-05-02T15:30:00Z'
          },
          {
            id: 2,
            applicationId: 'LN-2023-0474',
            borrowerId: 102,
            borrowerName: 'Krishi Farmers Pvt Ltd',
            applicationType: 'Credit Line Increase',
            requestedAmount: 800000,
            purpose: 'Expansion of storage capacity',
            submitDate: '2023-05-01',
            status: 'documentation_required',
            loanType: 'od',
            tenor: 120,
            commodityName: 'Rice',
            quantity: 30,
            warehouseReceipts: ['WR-2345'],
            lastUpdated: '2023-05-01T11:15:00Z'
          },
          {
            id: 3,
            applicationId: 'LN-2023-0473',
            borrowerId: 103,
            borrowerName: 'Suncrop Agri Ltd',
            applicationType: 'New Credit Line',
            requestedAmount: 1500000,
            purpose: 'Purchase of commodities',
            submitDate: '2023-04-29',
            status: 'underwriting',
            assignedTo: 5,
            loanType: 'od',
            tenor: 180,
            commodityName: 'Soybeans',
            quantity: 100,
            warehouseReceipts: ['WR-3456', 'WR-3457', 'WR-3458'],
            creditScore: 720,
            lastUpdated: '2023-04-30T09:45:00Z'
          },
          {
            id: 4,
            applicationId: 'LN-2023-0472',
            borrowerId: 104,
            borrowerName: 'Agro Traders LLP',
            applicationType: 'Warehouse Receipt Update',
            requestedAmount: 520000,
            purpose: 'Additional commodities storage',
            submitDate: '2023-04-28',
            status: 'approved',
            reviewerId: 3,
            loanType: 'od',
            tenor: 60,
            commodityName: 'Maize',
            quantity: 40,
            warehouseReceipts: ['WR-4567'],
            creditScore: 750,
            ltvRatio: 65,
            lastUpdated: '2023-04-29T14:20:00Z'
          },
          {
            id: 5,
            applicationId: 'LN-2023-0471',
            borrowerId: 105,
            borrowerName: 'GS Agri Cooperative',
            applicationType: 'New Credit Line',
            requestedAmount: 975000,
            purpose: 'Seasonal financing',
            submitDate: '2023-04-27',
            status: 'rejected',
            reviewerId: 4,
            loanType: 'od',
            tenor: 90,
            commodityName: 'Cotton',
            quantity: 25,
            warehouseReceipts: ['WR-5678'],
            creditScore: 620,
            lastUpdated: '2023-04-28T10:30:00Z'
          }
        ];
      }
    },
  });
  
  // Create new loan application mutation
  const createLoanMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('POST', '/api/loan-applications', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] });
      setShowNewApplicationDialog(false);
      toast({
        title: 'Success',
        description: 'Loan application created successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Filter applications based on status and search query
  const filteredApplications = loanApplications.filter((application) => {
    // Filter by status
    if (filterStatus !== "all" && application.status !== filterStatus) {
      return false;
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        application.applicationId.toLowerCase().includes(query) ||
        application.borrowerName.toLowerCase().includes(query) ||
        application.applicationType.toLowerCase().includes(query)
      );
    }
    
    return true;
  });
  
  // Sort applications
  const sortedApplications = [...filteredApplications].sort((a, b) => {
    const aValue = a[sortField as keyof LoanApplication];
    const bValue = b[sortField as keyof LoanApplication];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      if (sortDirection === 'asc') {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      if (sortDirection === 'asc') {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    }
    
    return 0;
  });
  
  // Get applications by status type
  const getApplicationsByStatus = (status: string) => {
    return loanApplications.filter(app => app.status === status).length;
  };
  
  // Toggle sort direction
  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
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
  
  // Handle view application
  const handleViewApplication = (id: number) => {
    setOpenApplicationId(id);
    setShowLoanReviewDialog(true);
  };
  
  // Handle creating a new loan application
  const handleCreateNewLoan = () => {
    // Check if KYC is completed
    const kycComplete = true; // This would be fetched from API in production
    
    if (!kycComplete) {
      setShowKYCDialog(true);
    } else {
      setShowNewApplicationDialog(true);
    }
  };
  
  // Handle export
  const handleExport = () => {
    toast({
      description: "Generating export file...",
    });
    
    // This would be an API call in production
    setTimeout(() => {
      toast({
        title: "Export Complete",
        description: "Loan applications exported successfully.",
      });
    }, 2000);
  };
  
  // Handle filter
  const handleFilter = () => {
    toast({
      description: "Advanced filtering options will be available soon.",
    });
  };
  
  // Loading state
  if (isLoading) {
    return (
      <MainLayout title="Loan Origination">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="ml-2">Loading loan applications...</p>
        </div>
      </MainLayout>
    );
  }
  
  // Error state
  if (error) {
    return (
      <MainLayout title="Loan Origination">
        <Card className="border-red-200">
          <CardHeader className="bg-red-50 text-red-800">
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Error Loading Loan Applications
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <p>There was an error loading the loan applications. Please try again or contact support.</p>
            <Button className="mt-4" variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/loan-applications'] })}>
              Retry
            </Button>
          </CardContent>
        </Card>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Loan Origination">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Loan Applications</CardTitle>
            <CardDescription>Create and manage loan applications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              className="w-full flex items-center justify-center" 
              onClick={handleCreateNewLoan}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create New Loan
            </Button>
            
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Quick Filters</Label>
              <div className="space-y-1">
                <Button 
                  variant={filterStatus === "all" ? "default" : "ghost"} 
                  className="w-full justify-start text-sm"
                  onClick={() => setFilterStatus("all")}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  All Applications ({loanApplications.length})
                </Button>
                <Button 
                  variant={filterStatus === "pending_review" ? "default" : "ghost"} 
                  className="w-full justify-start text-sm"
                  onClick={() => setFilterStatus("pending_review")}
                >
                  <AlertCircle className="mr-2 h-4 w-4 text-yellow-500" />
                  Pending Review ({getApplicationsByStatus('pending_review')})
                </Button>
                <Button 
                  variant={filterStatus === "documentation_required" ? "default" : "ghost"} 
                  className="w-full justify-start text-sm"
                  onClick={() => setFilterStatus("documentation_required")}
                >
                  <Users className="mr-2 h-4 w-4 text-blue-500" />
                  Documentation Required ({getApplicationsByStatus('documentation_required')})
                </Button>
                <Button 
                  variant={filterStatus === "underwriting" ? "default" : "ghost"} 
                  className="w-full justify-start text-sm"
                  onClick={() => setFilterStatus("underwriting")}
                >
                  <BarChart3 className="mr-2 h-4 w-4 text-purple-500" />
                  Underwriting ({getApplicationsByStatus('underwriting')})
                </Button>
                <Button 
                  variant={filterStatus === "approved" ? "default" : "ghost"} 
                  className="w-full justify-start text-sm"
                  onClick={() => setFilterStatus("approved")}
                >
                  <ClipboardCheck className="mr-2 h-4 w-4 text-green-500" />
                  Approved ({getApplicationsByStatus('approved')})
                </Button>
                <Button 
                  variant={filterStatus === "rejected" ? "default" : "ghost"} 
                  className="w-full justify-start text-sm"
                  onClick={() => setFilterStatus("rejected")}
                >
                  <AlertCircle className="mr-2 h-4 w-4 text-red-500" />
                  Rejected ({getApplicationsByStatus('rejected')})
                </Button>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Loan Types</Label>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <CreditCard className="mr-2 h-4 w-4 text-primary" />
                  OD Lines ({loanApplications.filter(app => app.loanType === 'od').length})
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <FileText className="mr-2 h-4 w-4 text-primary" />
                  Term Loans (0)
                </Button>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Tools</Label>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start text-sm" onClick={handleExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Applications
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm" onClick={() => setShowKYCDialog(true)}>
                  <UserCheck className="mr-2 h-4 w-4" />
                  KYC Verification
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Main content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search and filter row */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
              <Input 
                type="text" 
                placeholder="Search applications..." 
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={handleFilter}>
                <Filter className="h-4 w-4" />
              </Button>
              <Select 
                value={filterStatus}
                onValueChange={setFilterStatus}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending_review">Pending Review</SelectItem>
                  <SelectItem value="documentation_required">Documentation Required</SelectItem>
                  <SelectItem value="underwriting">Underwriting</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Tabs and Table */}
          <Card>
            <CardHeader className="px-6 pb-0">
              <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList>
                  <TabsTrigger value="new-applications">New Applications</TabsTrigger>
                  <TabsTrigger value="in-progress">In Progress</TabsTrigger>
                  <TabsTrigger value="completed">Completed</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className="px-6 py-4">
              <TabsContent value="new-applications" className="mt-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead 
                        className="cursor-pointer"
                        onClick={() => toggleSort("applicationId")}
                      >
                        <div className="flex items-center">
                          Application ID
                          {sortField === "applicationId" && (
                            <ArrowUpDown className="ml-1 h-4 w-4" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer"
                        onClick={() => toggleSort("borrowerName")}
                      >
                        <div className="flex items-center">
                          Borrower
                          {sortField === "borrowerName" && (
                            <ArrowUpDown className="ml-1 h-4 w-4" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead 
                        className="cursor-pointer text-right"
                        onClick={() => toggleSort("requestedAmount")}
                      >
                        <div className="flex items-center justify-end">
                          Amount
                          {sortField === "requestedAmount" && (
                            <ArrowUpDown className="ml-1 h-4 w-4" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer"
                        onClick={() => toggleSort("submitDate")}
                      >
                        <div className="flex items-center">
                          Date
                          {sortField === "submitDate" && (
                            <ArrowUpDown className="ml-1 h-4 w-4" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer"
                        onClick={() => toggleSort("status")}
                      >
                        <div className="flex items-center">
                          Status
                          {sortField === "status" && (
                            <ArrowUpDown className="ml-1 h-4 w-4" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedApplications.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                          No applications found. {searchQuery && "Try adjusting your search criteria."}
                        </TableCell>
                      </TableRow>
                    ) : (
                      sortedApplications.map((application) => (
                        <TableRow key={application.id}>
                          <TableCell className="font-medium">
                            {application.applicationId}
                          </TableCell>
                          <TableCell>{application.borrowerName}</TableCell>
                          <TableCell>{application.applicationType}</TableCell>
                          <TableCell className="font-mono text-right">
                            {formatCurrency(application.requestedAmount)}
                          </TableCell>
                          <TableCell>{new Date(application.submitDate).toLocaleDateString()}</TableCell>
                          <TableCell>
                            {getStatusBadge(application.status)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleViewApplication(application.id)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TabsContent>
              <TabsContent value="in-progress" className="mt-0">
                <div className="py-8 text-center text-neutral-500">
                  <p>In-progress applications will be displayed here.</p>
                </div>
              </TabsContent>
              <TabsContent value="completed" className="mt-0">
                <div className="py-8 text-center text-neutral-500">
                  <p>Completed applications will be displayed here.</p>
                </div>
              </TabsContent>
            </CardContent>
            <CardFooter className="border-t flex justify-between items-center px-6 py-4">
              <p className="text-sm text-neutral-500">
                Showing {sortedApplications.length} of {loanApplications.length} applications
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="outline" size="sm">Next</Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
      
      {/* New Loan Application Dialog */}
      <Dialog open={showNewApplicationDialog} onOpenChange={setShowNewApplicationDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>New Loan Application</DialogTitle>
            <DialogDescription>
              Complete the form below to create a new loan application.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[70vh] overflow-y-auto pr-2">
            <LoanApplicationForm />
          </div>
        </DialogContent>
      </Dialog>
      
      {/* KYC Dialog */}
      <Dialog open={showKYCDialog} onOpenChange={setShowKYCDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>KYC Verification</DialogTitle>
            <DialogDescription>
              Complete KYC verification to proceed with loan applications.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[70vh] overflow-y-auto pr-2">
            <KYCVerificationForm />
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Loan Review Dialog */}
      {showLoanReviewDialog && openApplicationId && (
        <Dialog open={showLoanReviewDialog} onOpenChange={setShowLoanReviewDialog}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Loan Application Review</DialogTitle>
              <DialogDescription>
                Review the details of this loan application.
              </DialogDescription>
            </DialogHeader>
            <LoanApplicationReview applicationId={openApplicationId} />
          </DialogContent>
        </Dialog>
      )}
    </MainLayout>
  );
};

export default LoanOrigination;
