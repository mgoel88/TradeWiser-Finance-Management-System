import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  CreditCard, 
  FileText, 
  MoreVertical, 
  UserCheck 
} from 'lucide-react';
import StatCard from '@/components/dashboard/stat-card';

const Borrowers = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');

  // Sample borrowers data (would come from API in production)
  const borrowers = [
    {
      id: 1,
      name: 'Krishi Farmers Pvt Ltd',
      type: 'Company',
      contactPerson: 'Rajesh Kumar',
      location: 'Mumbai, Maharashtra',
      activeLoans: 2,
      totalExposure: '₹12,00,000',
      availableLimit: '₹8,00,000',
      kycStatus: 'Completed',
      approvalStatus: 'Approved',
      joinDate: '2023-01-15'
    },
    {
      id: 2,
      name: 'Agro Traders LLP',
      type: 'LLP',
      contactPerson: 'Sunil Patil',
      location: 'Pune, Maharashtra',
      activeLoans: 1,
      totalExposure: '₹5,00,000',
      availableLimit: '₹3,00,000',
      kycStatus: 'Completed',
      approvalStatus: 'Approved',
      joinDate: '2023-02-10'
    },
    {
      id: 3,
      name: 'Harvest FPO',
      type: 'FPO',
      contactPerson: 'Anita Desai',
      location: 'Indore, Madhya Pradesh',
      activeLoans: 1,
      totalExposure: '₹12,00,000',
      availableLimit: '₹3,00,000',
      kycStatus: 'Completed',
      approvalStatus: 'Approved',
      joinDate: '2023-01-05'
    },
    {
      id: 4,
      name: 'Suncrop Agri Ltd',
      type: 'Company',
      contactPerson: 'Vijay Singh',
      location: 'Ahmedabad, Gujarat',
      activeLoans: 1,
      totalExposure: '₹8,00,000',
      availableLimit: '₹2,00,000',
      kycStatus: 'Completed',
      approvalStatus: 'Approved',
      joinDate: '2023-02-22'
    },
    {
      id: 5,
      name: 'Grain Futures Co.',
      type: 'Partnership',
      contactPerson: 'Aditya Sharma',
      location: 'Delhi, NCR',
      activeLoans: 1,
      totalExposure: '₹10,00,000',
      availableLimit: '₹6,60,000',
      kycStatus: 'Completed',
      approvalStatus: 'Approved',
      joinDate: '2023-03-10'
    },
    {
      id: 6,
      name: 'GS Agri Cooperative',
      type: 'Cooperative',
      contactPerson: 'Rahul Gupta',
      location: 'Jaipur, Rajasthan',
      activeLoans: 0,
      totalExposure: '₹0',
      availableLimit: '₹5,00,000',
      kycStatus: 'Pending',
      approvalStatus: 'Pending',
      joinDate: '2023-04-18'
    },
    {
      id: 7,
      name: 'Bharat Kisan Federation',
      type: 'FPO',
      contactPerson: 'Manoj Yadav',
      location: 'Lucknow, Uttar Pradesh',
      activeLoans: 0,
      totalExposure: '₹0',
      availableLimit: '₹0',
      kycStatus: 'In Progress',
      approvalStatus: 'Pending',
      joinDate: '2023-04-25'
    }
  ];

  const handleViewBorrower = (id: number) => {
    toast({
      title: "Opening borrower profile",
      description: `Viewing borrower ID: ${id}`,
    });
  };

  const handleEditBorrower = (id: number) => {
    toast({
      title: "Edit borrower",
      description: `Editing borrower ID: ${id}`,
    });
  };

  const handleAddBorrower = () => {
    toast({
      description: "Add borrower functionality will be available soon.",
    });
  };

  const handleExportData = () => {
    toast({
      description: "Export functionality will be available soon.",
    });
  };

  // Get status badge color
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Approved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  // Filter borrowers based on search query
  const filteredBorrowers = searchQuery 
    ? borrowers.filter(borrower => 
        borrower.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        borrower.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        borrower.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
        borrower.location.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : borrowers;

  return (
    <MainLayout title="Borrowers">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Borrowers"
          value={borrowers.length}
          icon="people"
          trend={{ value: "+3", direction: "up", description: "this month" }}
        />
        
        <StatCard
          title="Active Borrowers"
          value={borrowers.filter(b => b.activeLoans > 0).length}
          icon="person"
          trend={{ value: "+2", direction: "up", description: "this month" }}
          iconColor="text-secondary-500"
        />
        
        <StatCard
          title="Total Exposure"
          value="₹47,00,000"
          icon="account_balance"
          trend={{ value: "+8.5%", direction: "up", description: "from last month" }}
          iconColor="text-accent-500"
        />
        
        <StatCard
          title="Pending KYC"
          value={borrowers.filter(b => b.kycStatus !== 'Completed').length}
          icon="assignment_late"
          trend={{ value: "-1", direction: "down", description: "this week" }}
          iconColor="text-warning"
        />
      </div>

      {/* Search and Actions Row */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search borrowers..." 
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={handleExportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleAddBorrower}>
            <Plus className="h-4 w-4 mr-2" />
            Add Borrower
          </Button>
        </div>
      </div>

      {/* Borrowers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Borrower Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Borrower Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Active Loans</TableHead>
                <TableHead>Exposure</TableHead>
                <TableHead>KYC Status</TableHead>
                <TableHead>Approval Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBorrowers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-6 text-neutral-500">
                    No borrowers found
                  </TableCell>
                </TableRow>
              ) : (
                filteredBorrowers.map((borrower) => (
                  <TableRow key={borrower.id}>
                    <TableCell className="font-medium">{borrower.name}</TableCell>
                    <TableCell>{borrower.type}</TableCell>
                    <TableCell>
                      <div>{borrower.contactPerson}</div>
                      <div className="text-sm text-neutral-500">{borrower.location}</div>
                    </TableCell>
                    <TableCell className="text-center">{borrower.activeLoans}</TableCell>
                    <TableCell>
                      <div className="font-mono">{borrower.totalExposure}</div>
                      <div className="text-xs text-neutral-500">
                        Available: <span className="font-mono">{borrower.availableLimit}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeClass(borrower.kycStatus)}>
                        {borrower.kycStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeClass(borrower.approvalStatus)}>
                        {borrower.approvalStatus}
                      </Badge>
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
                          <DropdownMenuItem onClick={() => handleViewBorrower(borrower.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditBorrower(borrower.id)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Borrower
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <CreditCard className="h-4 w-4 mr-2" />
                            Manage Credit Line
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FileText className="h-4 w-4 mr-2" />
                            View Documents
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <UserCheck className="h-4 w-4 mr-2" />
                            Verify KYC
                          </DropdownMenuItem>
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

export default Borrowers;
