import { useState, lazy, Suspense } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  LinkIcon,
  UnlinkIcon,
  FileCheck,
  Warehouse,
  MoreVertical,
  AlertTriangle,
  Cloud,
  FileText,
  Upload,
  Camera,
  Scan,
  CheckCircle2,
  BarChart4,
  ArrowUpDown,
  Clock
} from 'lucide-react';

// Lazy load the AdvancedAnalytics component to prevent it from causing SSR issues
const AdvancedAnalytics = lazy(() => import('@/components/warehouse/advanced-analytics'));

// Component to handle the lazy loading of AdvancedAnalytics
const AdvancedAnalyticsLoader = () => {
  return <AdvancedAnalytics />;
};

const WarehouseReceipts = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');

  // Sample warehouse receipts data (would come from API in production)
  const warehouseReceipts = [
    {
      id: 'WR-2023-1001',
      borrowerName: 'Krishi Farmers Pvt Ltd',
      commodityName: 'Wheat',
      grade: 'MP-1121',
      quantity: '250 MT',
      warehouseName: 'Raigad Warehouse',
      depositDate: '2023-04-10',
      expiryDate: '2023-10-10',
      currentValue: '₹6,12,500',
      verificationStatus: 'Verified',
      lienStatus: 'Full Lien'
    },
    {
      id: 'WR-2023-1002',
      borrowerName: 'Agro Traders LLP',
      commodityName: 'Rice',
      grade: 'Basmati',
      quantity: '180 MT',
      warehouseName: 'Nagpur Warehouse',
      depositDate: '2023-04-05',
      expiryDate: '2023-10-05',
      currentValue: '₹6,75,000',
      verificationStatus: 'Verified',
      lienStatus: 'Unlocked'
    },
    {
      id: 'WR-2023-0998',
      borrowerName: 'Harvest FPO',
      commodityName: 'Soybean',
      grade: 'Grade A',
      quantity: '320 MT',
      warehouseName: 'Indore Warehouse',
      depositDate: '2023-03-28',
      expiryDate: '2023-09-28',
      currentValue: '₹13,82,400',
      verificationStatus: 'Verified',
      lienStatus: 'Full Lien'
    },
    {
      id: 'WR-2023-0995',
      borrowerName: 'Suncrop Agri Ltd',
      commodityName: 'Cotton',
      grade: 'Medium Staple',
      quantity: '150 Candy',
      warehouseName: 'Ahmedabad Warehouse',
      depositDate: '2023-03-25',
      expiryDate: '2023-09-25',
      currentValue: '₹11,81,250',
      verificationStatus: 'Verified',
      lienStatus: 'Full Lien'
    },
    {
      id: 'WR-2023-0992',
      borrowerName: 'Grain Futures Co.',
      commodityName: 'Maize',
      grade: 'Feed Grade',
      quantity: '280 MT',
      warehouseName: 'Patna Warehouse',
      depositDate: '2023-03-20',
      expiryDate: '2023-09-20',
      currentValue: '₹5,37,600',
      verificationStatus: 'Verified',
      lienStatus: 'Partial Lien'
    },
    {
      id: 'WR-2023-1005',
      borrowerName: 'Harvest FPO',
      commodityName: 'Rice',
      grade: 'Basmati',
      quantity: '210 MT',
      warehouseName: 'Nagpur Warehouse',
      depositDate: '2023-04-25',
      expiryDate: '2023-10-25',
      currentValue: '₹7,87,500',
      verificationStatus: 'Pending Verification',
      lienStatus: 'Unlocked'
    }
  ];

  // Button handlers
  const handleViewReceipt = (id: string) => {
    toast({
      title: "Opening warehouse receipt",
      description: `Viewing receipt ${id}`,
    });
    viewReceiptDetails(id);
  };

  const handleMarkLien = (id: string) => {
    toast({
      title: "Lien Marked",
      description: `Lien successfully marked for receipt ${id}`,
    });
  };

  const handleReleaseLien = (id: string) => {
    toast({
      title: "Lien Released",
      description: `Lien successfully released for receipt ${id}`,
    });
  };

  const handleVerifyReceipt = (id: string) => {
    toast({
      title: "Receipt Verified",
      description: `Receipt ${id} has been verified successfully`,
    });
  };

  const handleAddReceipt = () => {
    setIsAddReceiptDialogOpen(true);
  };

  const handleExportData = () => {
    toast({
      description: "Export functionality will be available soon.",
    });
  };

  // Get verification status badge color
  const getVerificationBadgeClass = (status: string) => {
    switch (status) {
      case 'Verified':
        return 'bg-green-100 text-green-800';
      case 'Pending Verification':
        return 'bg-yellow-100 text-yellow-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  // Get lien status badge color
  const getLienBadgeClass = (status: string) => {
    switch (status) {
      case 'Full Lien':
        return 'bg-red-100 text-red-800';
      case 'Partial Lien':
        return 'bg-yellow-100 text-yellow-800';
      case 'Unlocked':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  // State for selected tab
  const [selectedTab, setSelectedTab] = useState("registered");
  
  // State for dialog open status
  const [isAddReceiptDialogOpen, setIsAddReceiptDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isNeWRDialogOpen, setIsNeWRDialogOpen] = useState(false);
  const [currentView, setCurrentView] = useState("list"); // list, details, verification, analytics
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);

  // States for MTM analytics
  const [mtmData] = useState({
    totalValue: "₹45,76,250",
    highRisk: "₹6,12,500",
    mediumRisk: "₹11,56,250",
    lowRisk: "₹28,07,500",
    priceChange: "-2.4%",
    commodityTrends: [
      { commodity: "Wheat", trend: "-3.1%", status: "declining" },
      { commodity: "Rice", trend: "+1.2%", status: "stable" },
      { commodity: "Soybean", trend: "-4.5%", status: "declining" },
      { commodity: "Cotton", trend: "+0.8%", status: "stable" },
      { commodity: "Maize", trend: "-2.1%", status: "declining" }
    ]
  });

  // States for filtering
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCommodity, setFilterCommodity] = useState("all");

  // Function to handle opening receipt details
  const viewReceiptDetails = (id: string) => {
    setSelectedReceiptId(id);
    setCurrentView("details");
  };

  // Function to go back to the receipt list
  const backToList = () => {
    setCurrentView("list");
    setSelectedReceiptId(null);
  };

  // Function to handle receipt import from Tradewiser API
  const handleImportFromTradewiser = () => {
    toast({
      title: "Connecting to Tradewiser API",
      description: "Fetching latest warehouse receipts...",
    });
    setIsImportDialogOpen(false);
    // In real implementation, this would call an API endpoint
  };

  // Function to handle NeWR receipt verification
  const handleVerifyNeWRReceipt = () => {
    toast({
      title: "Verifying NeWR Receipt",
      description: "Connecting to government repository...",
    });
    setIsNeWRDialogOpen(false);
    // In real implementation, this would call an API endpoint
  };

  // Function to switch to analytics view
  const viewAnalytics = () => {
    setCurrentView("analytics");
  };

  // Function to handle verification process
  const startVerification = (id: string) => {
    setSelectedReceiptId(id);
    setCurrentView("verification");
  };

  // Get filtered receipts based on all filters
  const getFilteredReceipts = () => {
    let filtered = warehouseReceipts;
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(receipt => 
        receipt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.commodityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.warehouseName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter(receipt => {
        if (filterStatus === "verified") return receipt.verificationStatus === "Verified";
        if (filterStatus === "pending") return receipt.verificationStatus === "Pending Verification";
        if (filterStatus === "lien") return receipt.lienStatus === "Full Lien" || receipt.lienStatus === "Partial Lien";
        if (filterStatus === "unlocked") return receipt.lienStatus === "Unlocked";
        return true;
      });
    }
    
    // Apply commodity filter
    if (filterCommodity !== "all") {
      filtered = filtered.filter(receipt => 
        receipt.commodityName.toLowerCase() === filterCommodity.toLowerCase()
      );
    }
    
    return filtered;
  };

  const filteredReceipts = getFilteredReceipts();

  // Get selected receipt for details view
  const selectedReceipt = selectedReceiptId 
    ? warehouseReceipts.find(r => r.id === selectedReceiptId) 
    : null;

  // Calculate receipt expiration warning
  const getExpiryWarning = (expiryDate: string) => {
    const daysLeft = Math.ceil((new Date(expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 30) return "high";
    if (daysLeft <= 60) return "medium";
    return "low";
  };

  // Render the risk assessment section
  const renderRiskAssessment = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <h3 className="text-sm font-medium text-neutral-500 mb-2">Portfolio Risk Assessment</h3>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between mb-1 text-sm">
              <span>High Risk (above 80% LTV)</span>
              <span className="font-medium">13.4%</span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div className="bg-red-500 h-2 rounded-full" style={{ width: '13.4%' }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1 text-sm">
              <span>Medium Risk (70-80% LTV)</span>
              <span className="font-medium">25.3%</span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '25.3%' }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1 text-sm">
              <span>Low Risk (below 70% LTV)</span>
              <span className="font-medium">61.3%</span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '61.3%' }}></div>
            </div>
          </div>
        </div>
      </div>
      
      <div>
        <h3 className="text-sm font-medium text-neutral-500 mb-2">Recommended Actions</h3>
        <div className="space-y-2">
          <div className="flex items-start">
            <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 mr-2"></div>
            <p className="text-sm">Request additional collateral for high-risk loans</p>
          </div>
          <div className="flex items-start">
            <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5 mr-2"></div>
            <p className="text-sm">Monitor medium-risk positions daily</p>
          </div>
          <div className="flex items-start">
            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 mr-2"></div>
            <p className="text-sm">Consider price hedging for wheat and soybean positions</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <MainLayout title="Warehouse Receipts">
      {currentView === "list" && (
        <div>
          {/* Header with dashboard summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-blue-500 rounded-full p-2 mr-4">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-blue-700 font-medium">Total Receipts</p>
                  <h3 className="text-2xl font-bold text-blue-900">{warehouseReceipts.length}</h3>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-green-50 to-green-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-green-500 rounded-full p-2 mr-4">
                  <LinkIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-green-700 font-medium">Collateralized</p>
                  <h3 className="text-2xl font-bold text-green-900">
                    {warehouseReceipts.filter(r => r.lienStatus === "Full Lien" || r.lienStatus === "Partial Lien").length}
                  </h3>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-yellow-500 rounded-full p-2 mr-4">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-yellow-700 font-medium">Pending Verification</p>
                  <h3 className="text-2xl font-bold text-yellow-900">
                    {warehouseReceipts.filter(r => r.verificationStatus === "Pending Verification").length}
                  </h3>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-purple-500 rounded-full p-2 mr-4">
                  <BarChart4 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-purple-700 font-medium">Portfolio Value</p>
                  <h3 className="text-2xl font-bold text-purple-900">{mtmData.totalValue}</h3>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mb-4">
            <Button onClick={handleAddReceipt}>
              <Plus className="h-4 w-4 mr-2" />
              New Receipt
            </Button>
            
            <Button variant="outline" onClick={() => setIsNeWRDialogOpen(true)}>
              <Scan className="h-4 w-4 mr-2" />
              Verify NeWR
            </Button>
            
            <Button variant="outline" onClick={() => setIsImportDialogOpen(true)}>
              <Cloud className="h-4 w-4 mr-2" />
              Import from Tradewiser
            </Button>
            
            <Button variant="outline" onClick={viewAnalytics}>
              <BarChart4 className="h-4 w-4 mr-2" />
              MTM Analytics
            </Button>
            
            <Button variant="outline" onClick={handleExportData}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
          
          {/* Search and Filters Row */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
              <Input 
                type="text" 
                placeholder="Search receipts by ID, borrower, commodity..." 
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending Verification</SelectItem>
                  <SelectItem value="lien">With Lien</SelectItem>
                  <SelectItem value="unlocked">Unlocked</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filterCommodity} onValueChange={setFilterCommodity}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Filter by commodity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Commodities</SelectItem>
                  <SelectItem value="wheat">Wheat</SelectItem>
                  <SelectItem value="rice">Rice</SelectItem>
                  <SelectItem value="soybean">Soybean</SelectItem>
                  <SelectItem value="cotton">Cotton</SelectItem>
                  <SelectItem value="maize">Maize</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tabs for different receipt types */}
          <Tabs defaultValue="registered" value={selectedTab} onValueChange={setSelectedTab} className="mb-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="registered">Registered Receipts</TabsTrigger>
              <TabsTrigger value="newr">NeWR Receipts</TabsTrigger>
              <TabsTrigger value="e-warehouse">e-Warehouse Receipts</TabsTrigger>
            </TabsList>
            
            <TabsContent value="registered" className="mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl">Standard Warehouse Receipts</CardTitle>
                  <CardDescription>
                    Conventional warehouse receipts registered in the system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Receipt No.</TableHead>
                        <TableHead>Borrower</TableHead>
                        <TableHead>Commodity Details</TableHead>
                        <TableHead>Warehouse</TableHead>
                        <TableHead>
                          Validity
                          <Button variant="ghost" size="sm" className="ml-1 h-5 w-5 p-0">
                            <ArrowUpDown className="h-3 w-3" />
                          </Button>
                        </TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Verification</TableHead>
                        <TableHead>Lien Status</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredReceipts.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center py-10">
                            <div className="flex flex-col items-center justify-center text-neutral-400">
                              <FileText className="h-10 w-10 mb-2" />
                              <p>No warehouse receipts found matching your filters</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredReceipts.map((receipt) => {
                          const expiryWarning = getExpiryWarning(receipt.expiryDate);
                          return (
                            <TableRow key={receipt.id}>
                              <TableCell className="font-medium">{receipt.id}</TableCell>
                              <TableCell>{receipt.borrowerName}</TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{receipt.commodityName}</div>
                                  <div className="text-neutral-500 text-sm">{receipt.grade} • {receipt.quantity}</div>
                                </div>
                              </TableCell>
                              <TableCell>{receipt.warehouseName}</TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <span className="text-neutral-500 text-xs">Deposit: {receipt.depositDate}</span>
                                  <span className="text-neutral-500 text-xs">
                                    Expiry: {receipt.expiryDate}
                                    {expiryWarning === "high" && (
                                      <span className="ml-1 inline-block">
                                        <AlertTriangle className="h-3 w-3 text-red-500 inline" />
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>{receipt.currentValue}</TableCell>
                              <TableCell>
                                <Badge className={getVerificationBadgeClass(receipt.verificationStatus)}>
                                  {receipt.verificationStatus}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge className={getLienBadgeClass(receipt.lienStatus)}>
                                  {receipt.lienStatus}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleViewReceipt(receipt.id)}>
                                      <Eye className="h-4 w-4 mr-2" />
                                      View Details
                                    </DropdownMenuItem>
                                    {receipt.verificationStatus !== 'Verified' && (
                                      <DropdownMenuItem onClick={() => startVerification(receipt.id)}>
                                        <FileCheck className="h-4 w-4 mr-2" />
                                        Verify Receipt
                                      </DropdownMenuItem>
                                    )}
                                    {receipt.lienStatus === 'Unlocked' && (
                                      <DropdownMenuItem onClick={() => handleMarkLien(receipt.id)}>
                                        <LinkIcon className="h-4 w-4 mr-2" />
                                        Mark Lien
                                      </DropdownMenuItem>
                                    )}
                                    {receipt.lienStatus !== 'Unlocked' && (
                                      <DropdownMenuItem onClick={() => handleReleaseLien(receipt.id)}>
                                        <UnlinkIcon className="h-4 w-4 mr-2" />
                                        Release Lien
                                      </DropdownMenuItem>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          )
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="newr" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">NeWR Compliant Receipts</CardTitle>
                  <CardDescription>
                    Warehouse receipts compliant with Negotiable Warehouse Receipt standards
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center justify-center text-center py-10">
                    <Scan className="h-16 w-16 mb-4 text-neutral-300" />
                    <h3 className="text-lg font-medium mb-2">NeWR Repository Connection</h3>
                    <p className="text-neutral-500 max-w-md mb-6">
                      Use the Verify NeWR button to connect to the WDRA repository and import NeWR-compliant warehouse receipts.
                    </p>
                    <Button onClick={() => setIsNeWRDialogOpen(true)}>
                      <Scan className="h-4 w-4 mr-2" />
                      Verify NeWR Receipt
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="e-warehouse" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Tradewiser Electronic Receipts</CardTitle>
                  <CardDescription>
                    Warehouse receipts stored in the Tradewiser electronic repository
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center justify-center text-center py-10">
                    <Cloud className="h-16 w-16 mb-4 text-neutral-300" />
                    <h3 className="text-lg font-medium mb-2">Tradewiser API Connection</h3>
                    <p className="text-neutral-500 max-w-md mb-6">
                      Connect to the Tradewiser API to import electronic warehouse receipts directly into the system.
                    </p>
                    <Button onClick={() => setIsImportDialogOpen(true)}>
                      <Cloud className="h-4 w-4 mr-2" />
                      Import from Tradewiser
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {currentView === "details" && selectedReceipt && (
        <div>
          <div className="mb-6">
            <Button variant="outline" onClick={backToList} className="mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back to Receipts
            </Button>
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">{selectedReceipt.id}</h1>
                <p className="text-neutral-500">
                  {selectedReceipt.commodityName} • {selectedReceipt.quantity} • {selectedReceipt.warehouseName}
                </p>
              </div>
              <div className="flex gap-2">
                {selectedReceipt.lienStatus === 'Unlocked' ? (
                  <Button onClick={() => handleMarkLien(selectedReceipt.id)}>
                    <LinkIcon className="h-4 w-4 mr-2" />
                    Mark Lien
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => handleReleaseLien(selectedReceipt.id)}>
                    <UnlinkIcon className="h-4 w-4 mr-2" />
                    Release Lien
                  </Button>
                )}
                {selectedReceipt.verificationStatus !== 'Verified' && (
                  <Button variant="outline" onClick={() => startVerification(selectedReceipt.id)}>
                    <FileCheck className="h-4 w-4 mr-2" />
                    Verify Receipt
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Receipt Information</CardTitle>
                <CardDescription>Warehouse receipt details and commodity information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Borrower</h3>
                    <p>{selectedReceipt.borrowerName}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Receipt ID</h3>
                    <p>{selectedReceipt.id}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Commodity</h3>
                    <p>{selectedReceipt.commodityName}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Grade/Quality</h3>
                    <p>{selectedReceipt.grade}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Quantity</h3>
                    <p>{selectedReceipt.quantity}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Current Value</h3>
                    <p>{selectedReceipt.currentValue}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Deposit Date</h3>
                    <p>{selectedReceipt.depositDate}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Expiry Date</h3>
                    <p className="flex items-center">
                      {selectedReceipt.expiryDate}
                      {getExpiryWarning(selectedReceipt.expiryDate) === "high" && (
                        <AlertTriangle className="h-4 w-4 text-red-500 ml-1" />
                      )}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Verification Status</h3>
                    <Badge className={getVerificationBadgeClass(selectedReceipt.verificationStatus)}>
                      {selectedReceipt.verificationStatus}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Lien Status</h3>
                    <Badge className={getLienBadgeClass(selectedReceipt.lienStatus)}>
                      {selectedReceipt.lienStatus}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Commodity Price Tracking</CardTitle>
                <CardDescription>Live market prices and historical trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-medium text-neutral-500">Current Market Price</h3>
                      <Badge variant={mtmData.priceChange.startsWith('-') ? 'destructive' : 'outline'}>
                        {mtmData.priceChange}
                      </Badge>
                    </div>
                    <div className="text-2xl font-bold">₹2,450<span className="text-sm font-normal text-neutral-500">/quintal</span></div>
                    <p className="text-sm text-neutral-500">Last updated: Today, 10:15 AM</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500 mb-2">Price History (Last 7 days)</h3>
                    <div className="h-[100px] w-full bg-neutral-50 rounded-md relative">
                      <div className="absolute inset-0 flex items-center justify-center text-neutral-400">
                        Price chart visualization will appear here
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <h3 className="text-sm font-medium text-neutral-500 mb-2">Market Insights</h3>
                    <ul className="space-y-2">
                      <li className="text-sm flex items-start">
                        <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 mr-2"></div>
                        <p>Prices for {selectedReceipt.commodityName.toLowerCase()} have fallen by 2.4% in the last week</p>
                      </li>
                      <li className="text-sm flex items-start">
                        <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5 mr-2"></div>
                        <p>Expected price movement: Potential stabilization in 2-3 weeks</p>
                      </li>
                      <li className="text-sm flex items-start">
                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 mr-2"></div>
                        <p>Market procurement from government agencies to begin next month</p>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activity History</CardTitle>
                <CardDescription>Timeline of actions performed on this receipt</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="h-full w-0.5 bg-neutral-200 mt-2"></div>
                    </div>
                    <div>
                      <p className="font-medium">Receipt Created</p>
                      <p className="text-sm text-neutral-500">Receipt was added to the system</p>
                      <p className="text-xs text-neutral-400 mt-1">Created by: Ajay Singh • {selectedReceipt.depositDate} 10:32 AM</p>
                    </div>
                  </div>

                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="h-full w-0.5 bg-neutral-200 mt-2"></div>
                    </div>
                    <div>
                      <p className="font-medium">Receipt Verified</p>
                      <p className="text-sm text-neutral-500">All receipt documents were verified</p>
                      <p className="text-xs text-neutral-400 mt-1">Verified by: Priya Mehta • {selectedReceipt.depositDate} 02:15 PM</p>
                    </div>
                  </div>

                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <Camera className="h-5 w-5 text-purple-600" />
                      </div>
                      <div className="h-full w-0.5 bg-neutral-200 mt-2"></div>
                    </div>
                    <div>
                      <p className="font-medium">Physical Verification Complete</p>
                      <p className="text-sm text-neutral-500">Quality and quantity verified at warehouse</p>
                      <p className="text-xs text-neutral-400 mt-1">Verified by: Rahul Joshi • {selectedReceipt.depositDate} 04:45 PM</p>
                    </div>
                  </div>

                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                        <LinkIcon className="h-5 w-5 text-red-600" />
                      </div>
                    </div>
                    <div>
                      <p className="font-medium">Lien Marked</p>
                      <p className="text-sm text-neutral-500">Full lien marked against Loan #L-2023-458</p>
                      <p className="text-xs text-neutral-400 mt-1">Marked by: Vikram Desai • {selectedReceipt.depositDate} 05:20 PM</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Warehouse Details</CardTitle>
                <CardDescription>Information about the storage facility</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-neutral-500">Warehouse Name</h3>
                      <p>{selectedReceipt.warehouseName}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-neutral-500">License Number</h3>
                      <p>WH-1234-MH</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-neutral-500">Address</h3>
                      <p>123 Storage Complex, Industrial Area, Mumbai, Maharashtra</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-neutral-500">Contact</h3>
                      <p>+91-9876543210</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500 mb-2">Storage Conditions</h3>
                    <div className="flex space-x-4">
                      <div className="border rounded-md p-2 flex-1 text-center">
                        <p className="text-sm font-medium">Temperature</p>
                        <p className="text-lg">22-25°C</p>
                      </div>
                      <div className="border rounded-md p-2 flex-1 text-center">
                        <p className="text-sm font-medium">Humidity</p>
                        <p className="text-lg">50-60%</p>
                      </div>
                      <div className="border rounded-md p-2 flex-1 text-center">
                        <p className="text-sm font-medium">Security</p>
                        <p className="text-lg">24x7</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500 mb-2">Facility Certifications</h3>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">WDRA Approved</Badge>
                      <Badge variant="outline">ISO 9001:2015</Badge>
                      <Badge variant="outline">FSSAI Compliant</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Mark-to-Market Analytics</CardTitle>
                <CardDescription>Risk assessment and valuation metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {renderRiskAssessment()}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {currentView === "verification" && selectedReceipt && (
        <div>
          <div className="mb-6">
            <Button variant="outline" onClick={backToList} className="mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back to Receipts
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Verification Process</h1>
              <p className="text-neutral-500">Complete verification steps for receipt {selectedReceipt.id}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Document Verification</CardTitle>
                <CardDescription>Verify all required documents for warehouse receipt</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between border p-3 rounded-md">
                    <div className="flex items-center">
                      <div className="bg-blue-100 rounded-md p-2 mr-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Original Receipt Document</p>
                        <p className="text-sm text-neutral-500">warehouse_receipt_1001.pdf</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">View</Button>
                  </div>

                  <div className="flex items-center justify-between border p-3 rounded-md">
                    <div className="flex items-center">
                      <div className="bg-blue-100 rounded-md p-2 mr-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Quality Certificate</p>
                        <p className="text-sm text-neutral-500">quality_cert_1001.pdf</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">View</Button>
                  </div>

                  <div className="flex items-center justify-between border p-3 rounded-md">
                    <div className="flex items-center">
                      <div className="bg-blue-100 rounded-md p-2 mr-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Insurance Certificate</p>
                        <p className="text-sm text-neutral-500">insurance_cert_1001.pdf</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">View</Button>
                  </div>

                  <div className="pt-4">
                    <div className="mb-2">
                      <label className="text-sm font-medium">Verification Comments</label>
                      <Input 
                        placeholder="Add your verification comments here..." 
                        className="mt-1"
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button 
                        onClick={() => handleVerifyReceipt(selectedReceipt.id)}
                        className="mt-2"
                      >
                        <FileCheck className="h-4 w-4 mr-2" />
                        Confirm Document Verification
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Physical Verification</CardTitle>
                <CardDescription>Records of on-site warehouse verification</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between border p-3 rounded-md">
                    <div className="flex items-center">
                      <div className="bg-purple-100 rounded-md p-2 mr-3">
                        <Camera className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">Commodity Photo</p>
                        <p className="text-sm text-neutral-500">wheat_sample_photo.jpg</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">View</Button>
                  </div>

                  <div className="flex items-center justify-between border p-3 rounded-md">
                    <div className="flex items-center">
                      <div className="bg-purple-100 rounded-md p-2 mr-3">
                        <Camera className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">Storage Area Photo</p>
                        <p className="text-sm text-neutral-500">warehouse_storage.jpg</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">View</Button>
                  </div>

                  <div className="border p-3 rounded-md">
                    <h3 className="text-sm font-medium mb-2">Quality Assessment</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs text-neutral-500">Moisture</p>
                        <p className="text-sm">12.5%</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500">Foreign Matter</p>
                        <p className="text-sm">0.8%</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500">Damaged Grains</p>
                        <p className="text-sm">1.2%</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500">Weeviled Grains</p>
                        <p className="text-sm">0.0%</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <div className="mb-2">
                      <label className="text-sm font-medium">Upload New Photo</label>
                      <div className="mt-1 flex items-center justify-center border-2 border-dashed border-neutral-200 rounded-md p-6">
                        <div className="text-center">
                          <Camera className="mx-auto h-8 w-8 text-neutral-400" />
                          <p className="mt-1 text-sm text-neutral-500">Drag and drop or click to upload</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Verification Notes</label>
                      <Input 
                        placeholder="Add notes from physical verification..." 
                        className="mt-1"
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button className="mt-2">
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Confirm Physical Verification
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {currentView === "analytics" && (
        <div>
          <div className="mb-6">
            <Button variant="outline" onClick={backToList} className="mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back to Receipts
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Mark-to-Market Analytics</h1>
              <p className="text-neutral-500">Real-time portfolio valuation and risk assessment</p>
            </div>
          </div>
          
          {/* Import the AdvancedAnalytics component */}
          <div className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Portfolio Summary</CardTitle>
                  <CardDescription>Overall value and distribution by commodity</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="border rounded-md p-4 text-center">
                        <p className="text-sm text-neutral-500">Total Portfolio Value</p>
                        <p className="text-2xl font-bold mt-1">{mtmData.totalValue}</p>
                      </div>
                      <div className="border rounded-md p-4 text-center">
                        <p className="text-sm text-neutral-500">24-Hour Change</p>
                        <p className="text-2xl font-bold mt-1 text-red-600">{mtmData.priceChange}</p>
                      </div>
                      <div className="border rounded-md p-4 text-center">
                        <p className="text-sm text-neutral-500">Avg. LTV Ratio</p>
                        <p className="text-2xl font-bold mt-1">68.2%</p>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-neutral-500 mb-3">Value by Commodity</h3>
                      <div className="h-[200px] w-full bg-neutral-50 rounded-md relative">
                        <div className="absolute inset-0 flex items-center justify-center text-neutral-400">
                          Portfolio distribution chart will appear here
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-neutral-500 mb-3">Market Price Trends</h3>
                      <div className="space-y-3">
                        {mtmData.commodityTrends.map((commodity) => (
                          <div key={commodity.commodity} className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className={`w-2 h-2 rounded-full ${
                                commodity.status === 'declining' ? 'bg-red-500' : 
                                commodity.status === 'rising' ? 'bg-green-500' : 'bg-yellow-500'
                              } mr-2`}></div>
                              <span>{commodity.commodity}</span>
                            </div>
                            <span className={
                              commodity.trend.startsWith('-') ? 'text-red-600' : 
                              commodity.trend.startsWith('+') ? 'text-green-600' : ''
                            }>{commodity.trend}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Risk Analysis</CardTitle>
                  <CardDescription>LTV ratio distribution</CardDescription>
                </CardHeader>
                <CardContent>
                  {renderRiskAssessment()}
                </CardContent>
              </Card>
            </div>
            
            {/* Advanced Analytics Component */}
            <div className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Advanced Analytics Dashboard</CardTitle>
                  <CardDescription>
                    Predictive modeling, scenario analysis, and customizable risk thresholds
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-2">
                    {/* Dynamic import of AdvancedAnalytics to prevent SSR issues with charts */}
                    <Suspense fallback={
                      <div className="flex items-center justify-center h-96">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                      </div>
                    }>
                      <AdvancedAnalyticsLoader />
                    </Suspense>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
      
      {/* Add New Receipt Dialog */}
      <Dialog open={isAddReceiptDialogOpen} onOpenChange={setIsAddReceiptDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Warehouse Receipt</DialogTitle>
            <DialogDescription>
              Add a new warehouse receipt manually with complete details
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Receipt Type</label>
                <Select defaultValue="standard">
                  <SelectTrigger>
                    <SelectValue placeholder="Select receipt type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard Receipt</SelectItem>
                    <SelectItem value="newr">NeWR Compliant</SelectItem>
                    <SelectItem value="e-warehouse">e-Warehouse Receipt</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Receipt Number</label>
                <Input placeholder="WR-YYYY-XXXX" />
              </div>
              
              <div>
                <label className="text-sm font-medium">Borrower</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select borrower" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="krishi">Krishi Farmers Pvt Ltd</SelectItem>
                    <SelectItem value="agro">Agro Traders LLP</SelectItem>
                    <SelectItem value="harvest">Harvest FPO</SelectItem>
                    <SelectItem value="suncrop">Suncrop Agri Ltd</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Warehouse</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="raigad">Raigad Warehouse</SelectItem>
                    <SelectItem value="nagpur">Nagpur Warehouse</SelectItem>
                    <SelectItem value="indore">Indore Warehouse</SelectItem>
                    <SelectItem value="ahmedabad">Ahmedabad Warehouse</SelectItem>
                    <SelectItem value="patna">Patna Warehouse</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Warehouse License No</label>
                <Input placeholder="e.g. WH-12345-MH" />
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Commodity Type</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select commodity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wheat">Wheat</SelectItem>
                    <SelectItem value="rice">Rice</SelectItem>
                    <SelectItem value="soybean">Soybean</SelectItem>
                    <SelectItem value="cotton">Cotton</SelectItem>
                    <SelectItem value="maize">Maize</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Grade/Quality</label>
                <Input placeholder="e.g. Grade A, Feed Grade" />
              </div>
              
              <div>
                <label className="text-sm font-medium">Quantity</label>
                <div className="flex gap-2">
                  <Input placeholder="e.g. 250" className="flex-grow" />
                  <Select defaultValue="MT">
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MT">MT</SelectItem>
                      <SelectItem value="Candy">Candy</SelectItem>
                      <SelectItem value="Quintal">Quintal</SelectItem>
                      <SelectItem value="Bale">Bale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Deposit Date</label>
                <Input type="date" />
              </div>
              
              <div>
                <label className="text-sm font-medium">Expiry Date</label>
                <Input type="date" />
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddReceiptDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              toast({
                title: "Receipt Created",
                description: "New warehouse receipt has been successfully created",
              });
              setIsAddReceiptDialogOpen(false);
            }}>Create Receipt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Import from Tradewiser Dialog */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Import from Tradewiser</DialogTitle>
            <DialogDescription>
              Connect to the Tradewiser API to import warehouse receipts
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="border rounded-md p-4 bg-blue-50">
              <div className="flex">
                <Cloud className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0" />
                <p className="text-sm text-blue-700">
                  Tradewiser is our proprietary depository for electronic warehouse receipts. 
                  This will fetch all available receipts linked to your account.
                </p>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">API Key</label>
              <Input type="password" placeholder="Enter your Tradewiser API key" value="••••••••••••••••" />
            </div>
            
            <div>
              <label className="text-sm font-medium">Fetch Receipts</label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Available Receipts</SelectItem>
                  <SelectItem value="new">New Receipts Only</SelectItem>
                  <SelectItem value="modified">Modified Since Last Import</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsImportDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleImportFromTradewiser}>
              <Cloud className="h-4 w-4 mr-2" />
              Import Receipts
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* NeWR Receipt Verification Dialog */}
      <Dialog open={isNeWRDialogOpen} onOpenChange={setIsNeWRDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>NeWR Receipt Verification</DialogTitle>
            <DialogDescription>
              Verify a NeWR-compliant warehouse receipt
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="border rounded-md p-4 bg-green-50">
              <div className="flex">
                <Scan className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                <p className="text-sm text-green-700">
                  NeWR (Negotiable Warehouse Receipt) is the government standard for 
                  warehouse receipts that can be pledged, traded, or used as collateral.
                </p>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">WDRA Repository Credentials</label>
              <Input placeholder="Username" className="mb-2" />
              <Input type="password" placeholder="Password" value="••••••••••" />
            </div>
            
            <div>
              <label className="text-sm font-medium">Receipt Number</label>
              <Input placeholder="Enter NeWR receipt number" />
            </div>
            
            <div className="flex items-center">
              <input type="checkbox" id="agreement" className="mr-2" />
              <label htmlFor="agreement" className="text-xs text-neutral-500">
                I confirm this receipt is being verified with the consent of the depositor
              </label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNeWRDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleVerifyNeWRReceipt}>
              <Scan className="h-4 w-4 mr-2" />
              Verify Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default WarehouseReceipts;