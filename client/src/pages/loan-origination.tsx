import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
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
import { useToast } from '@/hooks/use-toast';
import { 
  AlertCircle, 
  FileText, 
  Plus, 
  Search, 
  Upload, 
  Filter, 
  Download, 
  ChevronRight, 
  Users 
} from 'lucide-react';

const LoanOrigination = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('new-applications');

  // Sample loan applications data (would come from API in production)
  const loanApplications = [
    {
      id: 'LN-2023-0475',
      borrowerName: 'Bharat Kisan Federation',
      applicationType: 'New Credit Line',
      amount: '₹12,50,000',
      submitDate: '2023-05-02',
      status: 'Pending Review',
      statusClass: 'bg-yellow-100 text-yellow-800'
    },
    {
      id: 'LN-2023-0474',
      borrowerName: 'Krishi Farmers Pvt Ltd',
      applicationType: 'Credit Line Increase',
      amount: '₹8,00,000',
      submitDate: '2023-05-01',
      status: 'Documentation Required',
      statusClass: 'bg-blue-100 text-blue-800'
    },
    {
      id: 'LN-2023-0473',
      borrowerName: 'Suncrop Agri Ltd',
      applicationType: 'New Credit Line',
      amount: '₹15,00,000',
      submitDate: '2023-04-29',
      status: 'Underwriting',
      statusClass: 'bg-purple-100 text-purple-800'
    },
    {
      id: 'LN-2023-0472',
      borrowerName: 'Agro Traders LLP',
      applicationType: 'Warehouse Receipt Update',
      amount: '₹5,20,000',
      submitDate: '2023-04-28',
      status: 'Approved',
      statusClass: 'bg-green-100 text-green-800'
    },
    {
      id: 'LN-2023-0471',
      borrowerName: 'GS Agri Cooperative',
      applicationType: 'New Credit Line',
      amount: '₹9,75,000',
      submitDate: '2023-04-27',
      status: 'Rejected',
      statusClass: 'bg-red-100 text-red-800'
    }
  ];

  const handleCreateNewLoan = () => {
    toast({
      title: "Feature in development",
      description: "New loan application creation will be available soon.",
    });
  };

  const handleViewApplication = (id: string) => {
    toast({
      title: "Opening application",
      description: `Viewing application ${id}`,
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
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <FileText className="mr-2 h-4 w-4" />
                  All Applications
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <AlertCircle className="mr-2 h-4 w-4 text-yellow-500" />
                  Pending Review (12)
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <Users className="mr-2 h-4 w-4 text-blue-500" />
                  Documentation Required (5)
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm text-purple-700">
                  <ChevronRight className="mr-2 h-4 w-4" />
                  Underwriting (3)
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm text-green-700">
                  <ChevronRight className="mr-2 h-4 w-4" />
                  Approved (28)
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm text-red-700">
                  <ChevronRight className="mr-2 h-4 w-4" />
                  Rejected (7)
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Tools</Label>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start text-sm" onClick={handleExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Applications
                </Button>
                <Button variant="ghost" className="w-full justify-start text-sm">
                  <Upload className="mr-2 h-4 w-4" />
                  Import Data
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
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={handleFilter}>
                <Filter className="h-4 w-4" />
              </Button>
              <Select defaultValue="all">
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending Review</SelectItem>
                  <SelectItem value="documentation">Documentation Required</SelectItem>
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
                      <TableHead>Application ID</TableHead>
                      <TableHead>Borrower</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loanApplications.map((application) => (
                      <TableRow key={application.id}>
                        <TableCell className="font-medium">{application.id}</TableCell>
                        <TableCell>{application.borrowerName}</TableCell>
                        <TableCell>{application.applicationType}</TableCell>
                        <TableCell className="font-mono">{application.amount}</TableCell>
                        <TableCell>{new Date(application.submitDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 text-xs rounded-full ${application.statusClass}`}>
                            {application.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleViewApplication(application.id)}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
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
              <p className="text-sm text-neutral-500">Showing 5 of 55 applications</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="outline" size="sm">Next</Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default LoanOrigination;
