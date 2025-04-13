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
  CalendarCheck 
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import StatCard from '@/components/dashboard/stat-card';

const Disbursements = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample disbursements data (would come from API in production)
  const disbursements = [
    {
      id: 'D-2023-0052',
      borrowerName: 'Krishi Farmers Pvt Ltd',
      loanNumber: 'LN-2023-0472',
      amount: '₹4,50,000',
      date: '2023-05-02',
      status: 'Completed',
      paymentMethod: 'NEFT',
      referenceNumber: 'NEFT123456789',
      notes: 'Regular drawdown'
    },
    {
      id: 'D-2023-0051',
      borrowerName: 'Suncrop Agri Ltd',
      loanNumber: 'LN-2023-0452',
      amount: '₹8,00,000',
      date: '2023-04-28',
      status: 'Completed',
      paymentMethod: 'RTGS',
      referenceNumber: 'RTGS987654321',
      notes: 'Initial disbursement'
    },
    {
      id: 'D-2023-0050',
      borrowerName: 'Harvest FPO',
      loanNumber: 'LN-2023-0459',
      amount: '₹6,20,000',
      date: '2023-04-25',
      status: 'Pending',
      paymentMethod: 'NEFT',
      referenceNumber: 'Pending',
      notes: 'Awaiting final approval'
    },
    {
      id: 'D-2023-0049',
      borrowerName: 'Agro Traders LLP',
      loanNumber: 'LN-2023-0468',
      amount: '₹2,75,000',
      date: '2023-04-22',
      status: 'Completed',
      paymentMethod: 'IMPS',
      referenceNumber: 'IMPS567891234',
      notes: 'Second drawdown'
    },
    {
      id: 'D-2023-0048',
      borrowerName: 'Grain Futures Co.',
      loanNumber: 'LN-2023-0447',
      amount: '₹3,40,000',
      date: '2023-04-20',
      status: 'Completed',
      paymentMethod: 'NEFT',
      referenceNumber: 'NEFT456123789',
      notes: 'Regular drawdown'
    },
    {
      id: 'D-2023-0047',
      borrowerName: 'Agro Traders LLP',
      loanNumber: 'LN-2023-0468',
      amount: '₹2,25,000',
      date: '2023-04-15',
      status: 'Rejected',
      paymentMethod: 'N/A',
      referenceNumber: 'N/A',
      notes: 'Insufficient collateral value'
    }
  ];

  const handleViewDisbursement = (id: string) => {
    toast({
      title: "Opening disbursement details",
      description: `Viewing disbursement ${id}`,
    });
  };

  const handleNewDisbursement = () => {
    toast({
      description: "New disbursement functionality will be available soon.",
    });
  };

  const handleExport = () => {
    toast({
      description: "Export functionality will be available soon.",
    });
  };

  // Get status badge color
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  // Filter disbursements based on active tab
  const tabFilteredDisbursements = activeTab === 'all' 
    ? disbursements 
    : disbursements.filter(d => d.status.toLowerCase() === activeTab);

  // Apply search query filter on top of tab filter
  const filteredDisbursements = searchQuery 
    ? tabFilteredDisbursements.filter(disbursement => 
        disbursement.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        disbursement.borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        disbursement.loanNumber.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : tabFilteredDisbursements;

  return (
    <MainLayout title="Disbursements">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Disbursements"
          value="₹27.1 Cr"
          icon="payments"
          trend={{ value: "+8.2%", direction: "up", description: "from last month" }}
        />
        
        <StatCard
          title="This Month"
          value="₹4.8 Cr"
          icon="date_range"
          trend={{ value: "+12.5%", direction: "up", description: "from last month" }}
          iconColor="text-secondary-500"
        />
        
        <StatCard
          title="Pending"
          value="₹1.2 Cr"
          icon="schedule"
          trend={{ value: "-0.4%", direction: "down", description: "from last week" }}
          iconColor="text-yellow-500"
        />
        
        <StatCard
          title="Average Loan Size"
          value="₹7.2 Lakh"
          icon="calculate"
          trend={{ value: "+5.8%", direction: "up", description: "from last quarter" }}
          iconColor="text-accent-500"
        />
      </div>

      {/* Search and Actions Row */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search disbursements..." 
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
          <Button onClick={handleNewDisbursement}>
            <Plus className="h-4 w-4 mr-2" />
            New Disbursement
          </Button>
        </div>
      </div>

      {/* Disbursements Table */}
      <Card>
        <CardHeader className="px-6 pb-0">
          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Disbursements</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="px-6 py-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Disbursement ID</TableHead>
                <TableHead>Borrower</TableHead>
                <TableHead>Loan Number</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDisbursements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-6 text-neutral-500">
                    No disbursements found
                  </TableCell>
                </TableRow>
              ) : (
                filteredDisbursements.map((disbursement) => (
                  <TableRow key={disbursement.id}>
                    <TableCell className="font-medium">{disbursement.id}</TableCell>
                    <TableCell>{disbursement.borrowerName}</TableCell>
                    <TableCell>{disbursement.loanNumber}</TableCell>
                    <TableCell className="font-mono">{disbursement.amount}</TableCell>
                    <TableCell>{new Date(disbursement.date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeClass(disbursement.status)}>
                        {disbursement.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{disbursement.paymentMethod}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleViewDisbursement(disbursement.id)}>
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
                          {disbursement.status === 'Pending' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem>
                                <CalendarCheck className="h-4 w-4 mr-2" />
                                Approve Disbursement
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

export default Disbursements;
