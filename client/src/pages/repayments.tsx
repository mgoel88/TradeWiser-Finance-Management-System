import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  EyeIcon, 
  MoreVertical, 
  FileText, 
  FilePlus, 
  CalendarCheck,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import StatCard from '@/components/dashboard/stat-card';

const Repayments = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample repayments data (would come from API in production)
  const repayments = [
    {
      id: 'R-2023-0062',
      borrowerName: 'Agro Traders LLP',
      loanNumber: 'LN-2023-0468',
      amount: '₹2,75,000',
      date: '2023-05-02',
      status: 'Completed',
      paymentMethod: 'UPI',
      referenceNumber: 'UPI123456789',
      interestAmount: '₹15,400',
      principalAmount: '₹2,59,600',
      notes: 'Full repayment'
    },
    {
      id: 'R-2023-0061',
      borrowerName: 'Grain Futures Co.',
      loanNumber: 'LN-2023-0447',
      amount: '₹3,40,000',
      date: '2023-04-28',
      status: 'Completed',
      paymentMethod: 'NEFT',
      referenceNumber: 'NEFT987654321',
      interestAmount: '₹22,100',
      principalAmount: '₹3,17,900',
      notes: 'Partial repayment'
    },
    {
      id: 'R-2023-0060',
      borrowerName: 'Krishi Farmers Pvt Ltd',
      loanNumber: 'LN-2023-0472',
      amount: '₹1,20,000',
      date: '2023-04-25',
      status: 'Pending',
      paymentMethod: 'eNACH',
      referenceNumber: 'Pending',
      interestAmount: '₹8,500',
      principalAmount: '₹1,11,500',
      notes: 'Scheduled monthly payment'
    },
    {
      id: 'R-2023-0059',
      borrowerName: 'Suncrop Agri Ltd',
      loanNumber: 'LN-2023-0452',
      amount: '₹45,000',
      date: '2023-04-20',
      status: 'Completed',
      paymentMethod: 'IMPS',
      referenceNumber: 'IMPS567891234',
      interestAmount: '₹45,000',
      principalAmount: '₹0',
      notes: 'Interest-only payment'
    },
    {
      id: 'R-2023-0058',
      borrowerName: 'Harvest FPO',
      loanNumber: 'LN-2023-0459',
      amount: '₹78,500',
      date: '2023-04-15',
      status: 'Failed',
      paymentMethod: 'eNACH',
      referenceNumber: 'eNACH456123789',
      interestAmount: '₹42,300',
      principalAmount: '₹36,200',
      notes: 'Insufficient funds'
    },
    {
      id: 'R-2023-0057',
      borrowerName: 'Grain Futures Co.',
      loanNumber: 'LN-2023-0447',
      amount: '₹55,000',
      date: '2023-04-10',
      status: 'Completed',
      paymentMethod: 'UPI',
      referenceNumber: 'UPI987123456',
      interestAmount: '₹55,000',
      principalAmount: '₹0',
      notes: 'Interest-only payment'
    }
  ];

  const handleViewRepayment = (id: string) => {
    toast({
      title: "Opening repayment details",
      description: `Viewing repayment ${id}`,
    });
  };

  const handleNewRepayment = () => {
    toast({
      description: "New repayment functionality will be available soon.",
    });
  };

  const handleExport = () => {
    toast({
      description: "Export functionality will be available soon.",
    });
  };

  const handleVerifyRepayment = (id: string) => {
    toast({
      title: "Repayment Verified",
      description: `Repayment ${id} has been verified successfully`,
    });
  };

  const handleRejectRepayment = (id: string) => {
    toast({
      title: "Repayment Rejected",
      description: `Repayment ${id} has been rejected`,
      variant: "destructive"
    });
  };

  // Get status badge color
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  // Filter repayments based on active tab
  const tabFilteredRepayments = activeTab === 'all' 
    ? repayments 
    : repayments.filter(r => r.status.toLowerCase() === activeTab);

  // Apply search query filter on top of tab filter
  const filteredRepayments = searchQuery 
    ? tabFilteredRepayments.filter(repayment => 
        repayment.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repayment.borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repayment.loanNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : tabFilteredRepayments;

  return (
    <MainLayout title="Repayments">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Repayments"
          value="₹18.5 Cr"
          icon="receipt_long"
          trend={{ value: "+5.3%", direction: "up", description: "from last month" }}
        />
        
        <StatCard
          title="This Month"
          value="₹3.2 Cr"
          icon="date_range"
          trend={{ value: "+9.1%", direction: "up", description: "from last month" }}
          iconColor="text-secondary-500"
        />
        
        <StatCard
          title="Interest Collected"
          value="₹2.4 Cr"
          icon="paid"
          trend={{ value: "+4.2%", direction: "up", description: "from last quarter" }}
          iconColor="text-accent-500"
        />
        
        <StatCard
          title="Failed Repayments"
          value="₹32.5 Lakh"
          icon="error_outline"
          trend={{ value: "-12.0%", direction: "down", description: "from last month" }}
          iconColor="text-red-500"
        />
      </div>

      {/* Search and Actions Row */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search repayments..." 
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleNewRepayment}>
            <Plus className="h-4 w-4 mr-2" />
            New Repayment
          </Button>
        </div>
      </div>

      {/* Repayments Table */}
      <Card>
        <CardHeader className="px-6 pb-0">
          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Repayments</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="failed">Failed</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="px-6 py-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repayment ID</TableHead>
                <TableHead>Borrower</TableHead>
                <TableHead>Loan Number</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Breakdown</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRepayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-6 text-neutral-500">
                    No repayments found
                  </TableCell>
                </TableRow>
              ) : (
                filteredRepayments.map((repayment) => (
                  <TableRow key={repayment.id}>
                    <TableCell className="font-medium">{repayment.id}</TableCell>
                    <TableCell>{repayment.borrowerName}</TableCell>
                    <TableCell>{repayment.loanNumber}</TableCell>
                    <TableCell className="font-mono">{repayment.amount}</TableCell>
                    <TableCell>
                      <div className="text-xs">
                        <div>Principal: <span className="font-mono">{repayment.principalAmount}</span></div>
                        <div>Interest: <span className="font-mono">{repayment.interestAmount}</span></div>
                      </div>
                    </TableCell>
                    <TableCell>{new Date(repayment.date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeClass(repayment.status)}>
                        {repayment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{repayment.paymentMethod}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleViewRepayment(repayment.id)}>
                            <EyeIcon className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <FileText className="h-4 w-4 mr-2" />
                            View Receipt
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FilePlus className="h-4 w-4 mr-2" />
                            Upload Document
                          </DropdownMenuItem>
                          {repayment.status === 'Pending' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleVerifyRepayment(repayment.id)}>
                                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                Verify Repayment
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleRejectRepayment(repayment.id)}>
                                <XCircle className="h-4 w-4 mr-2 text-red-600" />
                                Reject Repayment
                              </DropdownMenuItem>
                            </>
                          )}
                          {repayment.status === 'Failed' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem>
                                <CalendarCheck className="h-4 w-4 mr-2" />
                                Schedule Retry
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default Repayments;
