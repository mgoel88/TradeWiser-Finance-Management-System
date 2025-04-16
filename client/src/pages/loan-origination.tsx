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
} from "@/components/ui/dialog";
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Loan Origination Components
import LoanApplicationForm from '@/components/loan-origination/LoanApplicationForm';
import KYCVerificationForm from '@/components/loan-origination/KYCVerificationForm';
import LoanApplicationDetails from '@/components/loan-origination/LoanApplicationDetails';
import RepaymentForm from '@/components/loan-management/RepaymentForm';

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
  AlertTriangle,
  MoreHorizontal,
  Edit,
  Trash,
  Ban,
  CheckCircle2,
  Building,
  Receipt,
  HelpCircle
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
  const [activeTab, setActiveTab] = useState('active-applications');
  const [openApplicationId, setOpenApplicationId] = useState<number | null>(null);
  const [showNewApplicationDialog, setShowNewApplicationDialog] = useState(false);
  const [showKYCDialog, setShowKYCDialog] = useState(false);
  const [showApplicationDetailsDialog, setShowApplicationDetailsDialog] = useState(false);
  const [showRepaymentDialog, setShowRepaymentDialog] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState<number | null>(null);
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
    
    // Filter by tab
    if (activeTab === 'active-applications' && application.status === 'rejected') {
      return false;
    } else if (activeTab === 'rejected-applications' && application.status !== 'rejected') {
      return false;
    } else if (activeTab === 'approved-applications' && application.status !== 'approved') {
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
  
  // Get applications by tab
  const getApplicationsByTab = (tab: string) => {
    if (tab === 'active-applications') {
      return loanApplications.filter(app => app.status !== 'rejected').length;
    } else if (tab === 'rejected-applications') {
      return loanApplications.filter(app => app.status === 'rejected').length;
    } else if (tab === 'approved-applications') {
      return loanApplications.filter(app => app.status === 'approved').length;
    }
    return loanApplications.length;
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
    setShowApplicationDetailsDialog(true);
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
  
  // Handle loan repayment
  const handleLoanRepayment = (loanId: number) => {
    setSelectedLoanId(loanId);
    setShowRepaymentDialog(true);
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
  
  // Get loan type name
  const getLoanTypeName = (type: string) => {
    switch (type) {
      case 'od':
        return 'Overdraft Facility';
      case 'term_loan':
        return 'Term Loan';
      case 'bullet_repayment':
        return 'Bullet Repayment';
      case 'crop_loan':
        return 'Crop Loan';
      default:
        return type;
    }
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
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2 text-primary" />
              Loan Origination
            </CardTitle>
            <CardDescription>Create and manage loan applications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              className="w-full flex items-center justify-center" 
              onClick={handleCreateNewLoan}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create New Application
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
                  <CreditCard className="mr-2 h-4 w-4 text-blue-500" />
                  Overdraft Facility (OD)
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <CreditCard className="mr-2 h-4 w-4 text-green-500" />
                  Term Loan
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <CreditCard className="mr-2 h-4 w-4 text-orange-500" />
                  Bullet Repayment
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <CreditCard className="mr-2 h-4 w-4 text-purple-500" />
                  Crop Loan
                </Button>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Quick Actions</Label>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start text-sm" onClick={handleExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Applications
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm" onClick={handleFilter}>
                  <Filter className="mr-2 h-4 w-4" />
                  Advanced Filters
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm" onClick={() => setLocation("/borrowers")}>
                  <UserCheck className="mr-2 h-4 w-4" />
                  Manage Borrowers
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm" onClick={() => setLocation("/loan-management")}>
                  <Building className="mr-2 h-4 w-4" />
                  Loan Management
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search bar */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search applications by ID, borrower name, or type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button variant="outline" onClick={handleFilter}>
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
                <Button variant="outline" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Applications List */}
          <Card>
            <CardHeader className="pb-3">
              <Tabs defaultValue="active-applications" className="w-full" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="active-applications" className="text-sm">
                    Active Applications ({getApplicationsByTab('active-applications')})
                  </TabsTrigger>
                  <TabsTrigger value="approved-applications" className="text-sm">
                    Approved ({getApplicationsByTab('approved-applications')})
                  </TabsTrigger>
                  <TabsTrigger value="rejected-applications" className="text-sm">
                    Rejected ({getApplicationsByTab('rejected-applications')})
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[160px] cursor-pointer" onClick={() => toggleSort("applicationId")}>
                        <div className="flex items-center">
                          Application ID
                          <ArrowUpDown className="ml-1 h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead className="cursor-pointer" onClick={() => toggleSort("borrowerName")}>
                        <div className="flex items-center">
                          Borrower
                          <ArrowUpDown className="ml-1 h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="cursor-pointer" onClick={() => toggleSort("requestedAmount")}>
                        <div className="flex items-center">
                          Amount
                          <ArrowUpDown className="ml-1 h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead className="cursor-pointer" onClick={() => toggleSort("submitDate")}>
                        <div className="flex items-center">
                          Date
                          <ArrowUpDown className="ml-1 h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedApplications.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                          No loan applications matching your filters
                        </TableCell>
                      </TableRow>
                    ) : (
                      sortedApplications.map((application) => (
                        <TableRow key={application.id}>
                          <TableCell className="font-medium">{application.applicationId}</TableCell>
                          <TableCell>{application.borrowerName}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-muted/50">
                              {getLoanTypeName(application.loanType)}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatCurrency(application.requestedAmount)}</TableCell>
                          <TableCell>
                            {new Date(application.submitDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{getStatusBadge(application.status)}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => handleViewApplication(application.id)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                
                                {application.status === 'approved' && (
                                  <DropdownMenuItem onClick={() => handleLoanRepayment(application.id)}>
                                    <Building className="h-4 w-4 mr-2" />
                                    Make Repayment
                                  </DropdownMenuItem>
                                )}
                                
                                {application.status !== 'approved' && application.status !== 'rejected' && (
                                  <>
                                    <DropdownMenuItem>
                                      <Edit className="h-4 w-4 mr-2" />
                                      Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Upload className="h-4 w-4 mr-2" />
                                      Upload Documents
                                    </DropdownMenuItem>
                                  </>
                                )}
                                
                                {application.status === 'pending_review' && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem>
                                      <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" />
                                      Approve
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Ban className="h-4 w-4 mr-2 text-red-500" />
                                      Reject
                                    </DropdownMenuItem>
                                  </>
                                )}
                                
                                {(application.status === 'pending_review' || application.status === 'documentation_required') && (
                                  <DropdownMenuItem>
                                    <Trash className="h-4 w-4 mr-2 text-red-500" />
                                    Delete
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          
          {/* Help & Resources Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Help & Resources</CardTitle>
              <CardDescription>
                Guidelines and information about the loan origination process
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-md p-4 hover:bg-muted/50 transition cursor-pointer">
                  <div className="flex items-center mb-2">
                    <FileText className="h-5 w-5 text-primary mr-2" />
                    <h3 className="font-medium">Loan Policy</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">Review the latest loan policies and guidelines</p>
                </div>
                <div className="border rounded-md p-4 hover:bg-muted/50 transition cursor-pointer">
                  <div className="flex items-center mb-2">
                    <HelpCircle className="h-5 w-5 text-primary mr-2" />
                    <h3 className="font-medium">Underwriting Guide</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">Learn about warehouse receipt loan underwriting</p>
                </div>
                <div className="border rounded-md p-4 hover:bg-muted/50 transition cursor-pointer">
                  <div className="flex items-center mb-2">
                    <Receipt className="h-5 w-5 text-primary mr-2" />
                    <h3 className="font-medium">Document Requirements</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">Checklist for required borrower documents</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* New Loan Application Dialog */}
      <Dialog open={showNewApplicationDialog} onOpenChange={setShowNewApplicationDialog}>
        <DialogContent className="sm:max-w-[800px] p-0">
          <LoanApplicationForm onClose={() => setShowNewApplicationDialog(false)} />
        </DialogContent>
      </Dialog>
      
      {/* KYC Verification Dialog */}
      <Dialog open={showKYCDialog} onOpenChange={setShowKYCDialog}>
        <DialogContent className="sm:max-w-[800px] p-0">
          <KYCVerificationForm 
            onClose={() => setShowKYCDialog(false)} 
            onComplete={() => {
              setShowKYCDialog(false);
              setShowNewApplicationDialog(true);
            }}
          />
        </DialogContent>
      </Dialog>
      
      {/* Loan Details Dialog */}
      <Dialog open={showApplicationDetailsDialog} onOpenChange={setShowApplicationDetailsDialog}>
        <DialogContent className="sm:max-w-[900px] p-0">
          {openApplicationId && (
            <LoanApplicationDetails 
              applicationId={openApplicationId} 
              onClose={() => setShowApplicationDetailsDialog(false)} 
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Loan Repayment Dialog */}
      <Dialog open={showRepaymentDialog} onOpenChange={setShowRepaymentDialog}>
        <DialogContent className="sm:max-w-[700px] p-0">
          <RepaymentForm 
            onClose={() => setShowRepaymentDialog(false)} 
            preSelectedLoan={selectedLoanId || undefined}
          />
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default LoanOrigination;