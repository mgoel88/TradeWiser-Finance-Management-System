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

// Lazily load the AdvancedAnalytics component to prevent SSR issues with charts
const AdvancedAnalytics = lazy(() => import('@/components/warehouse/advanced-analytics'));

// Component to handle lazy loading of the advanced analytics
const AdvancedAnalyticsLoader = () => {
  return <AdvancedAnalytics />;
};

const WarehouseReceipts = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');

  // Sample warehouse receipts data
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

  // State for selected tab, dialogs, and views
  const [selectedTab, setSelectedTab] = useState("registered");
  const [isAddReceiptDialogOpen, setIsAddReceiptDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isNeWRDialogOpen, setIsNeWRDialogOpen] = useState(false);
  const [currentView, setCurrentView] = useState("list"); // list, details, verification, analytics
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);
  
  // States for filtering
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCommodity, setFilterCommodity] = useState("all");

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

  // Event handlers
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

  const handleImportFromTradewiser = () => {
    toast({
      title: "Connecting to Tradewiser API",
      description: "Fetching latest warehouse receipts...",
    });
    setIsImportDialogOpen(false);
  };

  const handleVerifyNeWRReceipt = () => {
    toast({
      title: "Verifying NeWR Receipt",
      description: "Connecting to government repository...",
    });
    setIsNeWRDialogOpen(false);
  };

  const handleExportData = () => {
    toast({
      description: "Export functionality will be available soon.",
    });
  };

  // View management
  const viewReceiptDetails = (id: string) => {
    setSelectedReceiptId(id);
    setCurrentView("details");
  };

  const backToList = () => {
    setCurrentView("list");
    setSelectedReceiptId(null);
  };

  const viewAnalytics = () => {
    setCurrentView("analytics");
  };

  const startVerification = (id: string) => {
    setSelectedReceiptId(id);
    setCurrentView("verification");
  };

  // Utility functions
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

  const getExpiryWarning = (expiryDate: string) => {
    const daysLeft = Math.ceil((new Date(expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 30) return "high";
    if (daysLeft <= 60) return "medium";
    return "low";
  };

  const getFilteredReceipts = () => {
    let filtered = warehouseReceipts;
    
    if (searchQuery) {
      filtered = filtered.filter(receipt => 
        receipt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.commodityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.warehouseName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (filterStatus !== "all") {
      filtered = filtered.filter(receipt => {
        if (filterStatus === "verified") return receipt.verificationStatus === "Verified";
        if (filterStatus === "pending") return receipt.verificationStatus === "Pending Verification";
        if (filterStatus === "lien") return receipt.lienStatus === "Full Lien" || receipt.lienStatus === "Partial Lien";
        if (filterStatus === "unlocked") return receipt.lienStatus === "Unlocked";
        return true;
      });
    }
    
    if (filterCommodity !== "all") {
      filtered = filtered.filter(receipt => 
        receipt.commodityName.toLowerCase() === filterCommodity.toLowerCase()
      );
    }
    
    return filtered;
  };

  const filteredReceipts = getFilteredReceipts();
  
  const selectedReceipt = selectedReceiptId 
    ? warehouseReceipts.find(r => r.id === selectedReceiptId) 
    : null;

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
          {/* Dashboard summary cards */}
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

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3 mb-4">
            <Button onClick={() => setIsAddReceiptDialogOpen(true)}>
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
          
          {/* Search and filters */}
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
