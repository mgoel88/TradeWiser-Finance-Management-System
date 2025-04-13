import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Eye, Download, Filter, MoreVertical, Search, User, Wallet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import StatCard from '@/components/dashboard/stat-card';

const LoanManagement = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('active-loans');

  // Sample loans data (would come from API in production)
  const loans = [
    {
      id: 'LN-2023-0472',
      borrowerName: 'Krishi Farmers Pvt Ltd',
      loanType: 'OD Account',
      sanctionedAmount: '₹7,50,000',
      disbursedAmount: '₹4,50,000',
      outstandingAmount: '₹4,50,000',
      startDate: '2023-04-15',
      interestRate: '12.5%',
      ltv: '68.4%',
      status: 'Active',
      statusClass: 'bg-green-100 text-green-800'
    },
    {
      id: 'LN-2023-0468',
      borrowerName: 'Agro Traders LLP',
      loanType: 'OD Account',
      sanctionedAmount: '₹5,00,000',
      disbursedAmount: '₹2,75,000',
      outstandingAmount: '₹0',
      startDate: '2023-04-10',
      interestRate: '13.0%',
      ltv: '65.2%',
      status: 'Active',
      statusClass: 'bg-green-100 text-green-800'
    },
    {
      id: 'LN-2023-0459',
      borrowerName: 'Harvest FPO',
      loanType: 'OD Account',
      sanctionedAmount: '₹12,00,000',
      disbursedAmount: '₹10,40,000',
      outstandingAmount: '₹10,40,000',
      startDate: '2023-03-28',
      interestRate: '12.75%',
      ltv: '74.8%',
      status: 'Margin Call',
      statusClass: 'bg-yellow-100 text-yellow-800'
    },
    {
      id: 'LN-2023-0452',
      borrowerName: 'Suncrop Agri Ltd',
      loanType: 'OD Account',
      sanctionedAmount: '₹8,00,000',
      disbursedAmount: '₹8,00,000',
      outstandingAmount: '₹8,00,000',
      startDate: '2023-03-25',
      interestRate: '12.5%',
      ltv: '67.1%',
      status: 'Active',
      statusClass: 'bg-green-100 text-green-800'
    },
    {
      id: 'LN-2023-0447',
      borrowerName: 'Grain Futures Co.',
      loanType: 'OD Account',
      sanctionedAmount: '₹10,00,000',
      disbursedAmount: '₹6,80,000',
      outstandingAmount: '₹3,40,000',
      startDate: '2023-03-22',
      interestRate: '13.25%',
      ltv: '62.5%',
      status: 'Active',
      statusClass: 'bg-green-100 text-green-800'
    }
  ];

  const handleViewLoan = (id: string) => {
    toast({
      title: "Opening loan details",
      description: `Viewing loan ${id}`,
    });
  };

  const handleViewBorrower = (borrowerName: string) => {
    toast({
      title: "Opening borrower profile",
      description: `Viewing ${borrowerName}`,
    });
  };

  const handleFilter = () => {
    toast({
      description: "Filtering functionality will be available soon.",
    });
  };

  const handleExport = () => {
    toast({
      description: "Export functionality will be available soon.",
    });
  };

  return (
    <MainLayout title="Loan Management">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Active Loans"
          value={127}
          icon="account_balance_wallet"
          trend={{ value: "+4", direction: "up", description: "this month" }}
        />
        
        <StatCard
          title="Outstanding Amount"
          value="₹18.2 Cr"
          icon="payments"
          trend={{ value: "+5.2%", direction: "up", description: "from last month" }}
          iconColor="text-secondary-500"
        />
        
        <StatCard
          title="Available Credit"
          value="₹7.8 Cr"
          icon="account_balance"
          trend={{ value: "-2.4%", direction: "down", description: "from last month" }}
          iconColor="text-primary-500"
        />
        
        <StatCard
          title="Loans at Risk"
          value="12"
          icon="warning"
          trend={{ value: "+3", direction: "up", description: "this week" }}
          iconColor="text-warning"
        />
      </div>

      {/* Search and Actions Row */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search loans by ID, borrower name..." 
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={handleFilter}>
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            New Loan
          </Button>
        </div>
      </div>

      {/* Loans Table */}
      <Card>
        <CardHeader className="px-6 pb-0">
          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList>
              <TabsTrigger value="active-loans">Active Loans</TabsTrigger>
              <TabsTrigger value="pending-loans">Pending</TabsTrigger>
              <TabsTrigger value="closed-loans">Closed</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="px-6 py-4">
          <TabsContent value="active-loans" className="mt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Loan ID</TableHead>
                  <TableHead>Borrower</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Sanctioned</TableHead>
                  <TableHead>Outstanding</TableHead>
                  <TableHead>Interest Rate</TableHead>
                  <TableHead>LTV</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell className="font-medium">{loan.id}</TableCell>
                    <TableCell>{loan.borrowerName}</TableCell>
                    <TableCell>{loan.loanType}</TableCell>
                    <TableCell className="font-mono">{loan.sanctionedAmount}</TableCell>
                    <TableCell className="font-mono">{loan.outstandingAmount}</TableCell>
                    <TableCell>{loan.interestRate}</TableCell>
                    <TableCell>{loan.ltv}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs rounded-full ${loan.statusClass}`}>
                        {loan.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleViewLoan(loan.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Loan Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewBorrower(loan.borrowerName)}>
                            <User className="h-4 w-4 mr-2" />
                            View Borrower
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Wallet className="h-4 w-4 mr-2" />
                            Process Disbursement
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Wallet className="h-4 w-4 mr-2" />
                            Process Repayment
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="pending-loans" className="mt-0">
            <div className="py-8 text-center text-neutral-500">
              <p>Pending loans will be displayed here.</p>
            </div>
          </TabsContent>
          <TabsContent value="closed-loans" className="mt-0">
            <div className="py-8 text-center text-neutral-500">
              <p>Closed loans will be displayed here.</p>
            </div>
          </TabsContent>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default LoanManagement;
