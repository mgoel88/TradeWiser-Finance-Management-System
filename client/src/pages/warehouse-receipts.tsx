import { useState } from 'react';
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
  DialogTrigger,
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
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from '@/components/ui/tooltip';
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
  RefreshCw,
  Camera,
  Scan,
  CheckCircle2,
  BarChart4,
  Calendar,
  ArrowUpDown,
  Clock
} from 'lucide-react';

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

  const handleViewReceipt = (id: string) => {
    toast({
      title: "Opening warehouse receipt",
      description: `Viewing receipt ${id}`,
    });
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
    toast({
      description: "Add new warehouse receipt functionality will be available soon.",
    });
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

  // This is replaced by getFilteredReceipts function below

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

  return (
    <MainLayout title="Warehouse Receipts">
      {currentView === "list" && (
        <>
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
              <TabsTrigger value="e-warehouse">e-Warehouse Receipts</TabsTrigger>
              <TabsTrigger value="newr">NeWR Compliant</TabsTrigger>
            </TabsList>
            
            <TabsContent value="registered" className="p-0 border-0">
              <Card>
                <CardHeader className="pb-0">
                  <CardTitle>Warehouse Receipts</CardTitle>
                  <CardDescription>
                    Manage all registered warehouse receipts, verify their status, and mark/release liens for collateralization.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">Receipt ID</TableHead>
                        <TableHead>Borrower</TableHead>
                        <TableHead>Commodity Details</TableHead>
                        <TableHead>Warehouse</TableHead>
                        <TableHead>
                          <div className="flex items-center">
                            Expiry Date
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                          </div>
                        </TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Verification</TableHead>
                        <TableHead>Lien Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredReceipts.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center py-6 text-neutral-500">
                            No warehouse receipts found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredReceipts.map((receipt) => {
                          const expiryWarning = getExpiryWarning(receipt.expiryDate);
                          
                          return (
                            <TableRow key={receipt.id} className="cursor-pointer hover:bg-muted/50" onClick={() => viewReceiptDetails(receipt.id)}>
                              <TableCell className="font-medium">{receipt.id}</TableCell>
                              <TableCell>{receipt.borrowerName}</TableCell>
                              <TableCell>
                                <div>{receipt.commodityName}</div>
                                <div className="text-sm text-neutral-500">{receipt.grade}, {receipt.quantity}</div>
                              </TableCell>
                              <TableCell>{receipt.warehouseName}</TableCell>
                              <TableCell>
                                <div className="flex items-center">
                                  {new Date(receipt.expiryDate).toLocaleDateString()}
                                  
                                  {expiryWarning === "high" && (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger>
                                          <AlertTriangle className="ml-2 h-4 w-4 text-red-500" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Expiring soon! Less than 30 days left</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  )}
                                  
                                  {expiryWarning === "medium" && (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger>
                                          <AlertTriangle className="ml-2 h-4 w-4 text-yellow-500" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Expiring in less than 60 days</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  )}
                                </div>
                                <div className="text-xs text-neutral-500">
                                  {Math.ceil((new Date(receipt.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days left
                                </div>
                              </TableCell>
                              <TableCell className="font-mono">{receipt.currentValue}</TableCell>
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
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                    <Button variant="ghost" size="sm">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={(e) => {
                                      e.stopPropagation();
                                      viewReceiptDetails(receipt.id);
                                    }}>
                                      <Eye className="h-4 w-4 mr-2" />
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    {receipt.lienStatus === 'Unlocked' ? (
                                      <DropdownMenuItem onClick={(e) => {
                                        e.stopPropagation();
                                        handleMarkLien(receipt.id);
                                      }}>
                                        <LinkIcon className="h-4 w-4 mr-2" />
                                        Mark Lien
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem onClick={(e) => {
                                        e.stopPropagation();
                                        handleReleaseLien(receipt.id);
                                      }}>
                                        <UnlinkIcon className="h-4 w-4 mr-2" />
                                        Release Lien
                                      </DropdownMenuItem>
                                    )}
                                    {receipt.verificationStatus === 'Pending Verification' && (
                                      <DropdownMenuItem onClick={(e) => {
                                        e.stopPropagation();
                                        startVerification(receipt.id);
                                      }}>
                                        <FileCheck className="h-4 w-4 mr-2" />
                                        Start Verification
                                      </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                      <Warehouse className="h-4 w-4 mr-2" />
                                      Contact Warehouse
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="e-warehouse" className="p-0 border-0">
              <Card>
                <CardHeader>
                  <CardTitle>e-Warehouse Receipts</CardTitle>
                  <CardDescription>
                    Electronic warehouse receipts with digital signatures and blockchain verification.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                  <Cloud className="h-16 w-16 text-neutral-300 mb-4" />
                  <h3 className="text-lg font-medium mb-2">e-Warehouse Receipt System</h3>
                  <p className="text-neutral-500 max-w-md mb-6">
                    Electronic warehouse receipts provide enhanced security with digital signatures, 
                    immutable audit trails, and real-time commodity tracking.
                  </p>
                  <Button variant="outline" onClick={() => setIsImportDialogOpen(true)}>
                    <Cloud className="h-4 w-4 mr-2" />
                    Import e-Receipts from Tradewiser
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="newr" className="p-0 border-0">
              <Card>
                <CardHeader>
                  <CardTitle>NeWR Compliant Receipts</CardTitle>
                  <CardDescription>
                    Negotiable Warehouse Receipts (NeWR) compliant with government standards.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                  <Scan className="h-16 w-16 text-neutral-300 mb-4" />
                  <h3 className="text-lg font-medium mb-2">NeWR Integration</h3>
                  <p className="text-neutral-500 max-w-md mb-6">
                    NeWR-compliant receipts follow government standards for negotiable warehouse receipts, 
                    enabling secure financing and commodity trading.
                  </p>
                  <Button variant="outline" onClick={() => setIsNeWRDialogOpen(true)}>
                    <Scan className="h-4 w-4 mr-2" />
                    Verify NeWR Receipt
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
      
      {/* Receipt Details View */}
      {currentView === "details" && selectedReceipt && (
        <div>
          <div className="flex items-center mb-6">
            <Button variant="outline" size="sm" onClick={backToList} className="mr-2">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Back to List
            </Button>
            <h2 className="text-xl font-bold">Receipt Details: {selectedReceipt.id}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Warehouse Receipt Information</CardTitle>
                <CardDescription>
                  Complete details about the warehouse receipt and stored commodity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Receipt ID</h4>
                    <p className="font-medium">{selectedReceipt.id}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Borrower</h4>
                    <p>{selectedReceipt.borrowerName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Commodity</h4>
                    <p>{selectedReceipt.commodityName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Grade</h4>
                    <p>{selectedReceipt.grade}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Quantity</h4>
                    <p>{selectedReceipt.quantity}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Warehouse</h4>
                    <p>{selectedReceipt.warehouseName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Deposit Date</h4>
                    <p>{new Date(selectedReceipt.depositDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Expiry Date</h4>
                    <p className="flex items-center">
                      {new Date(selectedReceipt.expiryDate).toLocaleDateString()}
                      {getExpiryWarning(selectedReceipt.expiryDate) === "high" && (
                        <AlertTriangle className="ml-2 h-4 w-4 text-red-500" />
                      )}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Current Value</h4>
                    <p className="font-mono font-medium">{selectedReceipt.currentValue}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Verification Status</h4>
                    <Badge className={getVerificationBadgeClass(selectedReceipt.verificationStatus)}>
                      {selectedReceipt.verificationStatus}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Lien Status</h4>
                    <Badge className={getLienBadgeClass(selectedReceipt.lienStatus)}>
                      {selectedReceipt.lienStatus}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500">Digital Footprint</h4>
                    <p className="text-xs font-mono text-neutral-500">
                      SHA256: e7d81b30c1a0c8bbea1e3b7ca45b0efc763f35a3...
                    </p>
                  </div>
                </div>
                
                <div className="mt-8 border-t pt-6">
                  <h4 className="font-medium mb-4">Quality Parameters</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <h5 className="text-sm font-medium text-neutral-500">Moisture</h5>
                      <p>13.2%</p>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-neutral-500">Foreign Matter</h5>
                      <p>0.8%</p>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-neutral-500">Damaged Grains</h5>
                      <p>1.2%</p>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-neutral-500">Weevilled Grains</h5>
                      <p>0.0%</p>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-neutral-500">Broken Grains</h5>
                      <p>2.1%</p>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-neutral-500">Admixture</h5>
                      <p>0.5%</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-8">
                  {selectedReceipt.lienStatus === 'Unlocked' ? (
                    <Button onClick={() => handleMarkLien(selectedReceipt.id)}>
                      <LinkIcon className="h-4 w-4 mr-2" />
                      Mark Lien
                    </Button>
                  ) : (
                    <Button onClick={() => handleReleaseLien(selectedReceipt.id)} variant="destructive">
                      <UnlinkIcon className="h-4 w-4 mr-2" />
                      Release Lien
                    </Button>
                  )}
                  
                  {selectedReceipt.verificationStatus === 'Pending Verification' && (
                    <Button onClick={() => startVerification(selectedReceipt.id)}>
                      <FileCheck className="h-4 w-4 mr-2" />
                      Start Verification
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Commodity Price Tracking</CardTitle>
                <CardDescription>
                  Real-time market prices and LTV monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 mb-1">Current Market Price</h4>
                    <div className="text-2xl font-bold">₹2,450 <span className="text-sm font-normal text-red-500">(-3.1%)</span></div>
                    <p className="text-xs text-neutral-500">per Metric Ton</p>
                  </div>
                  
                  <div className="pt-2">
                    <h4 className="text-sm font-medium text-neutral-500 mb-2">Price Trend (30 days)</h4>
                    <div className="h-20 bg-neutral-100 rounded-md flex items-end">
                      <div className="w-[10%] h-[70%] bg-neutral-200 mx-[2px]"></div>
                      <div className="w-[10%] h-[80%] bg-neutral-200 mx-[2px]"></div>
                      <div className="w-[10%] h-[75%] bg-neutral-200 mx-[2px]"></div>
                      <div className="w-[10%] h-[85%] bg-neutral-200 mx-[2px]"></div>
                      <div className="w-[10%] h-[90%] bg-neutral-200 mx-[2px]"></div>
                      <div className="w-[10%] h-[80%] bg-neutral-200 mx-[2px]"></div>
                      <div className="w-[10%] h-[70%] bg-neutral-200 mx-[2px]"></div>
                      <div className="w-[10%] h-[60%] bg-neutral-300 mx-[2px]"></div>
                      <div className="w-[10%] h-[50%] bg-neutral-300 mx-[2px]"></div>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="text-sm font-medium text-neutral-500 mb-2">LTV Monitoring</h4>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">Current LTV</span>
                      <span className="font-medium">68%</span>
                    </div>
                    <div className="w-full bg-neutral-200 rounded-full h-2 mb-3">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span>Safe: ≤ 70%</span>
                      <span>Warning: 70-80%</span>
                      <span>Danger: ≥ 80%</span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="text-sm font-medium text-neutral-500 mb-2">Weather Impact</h4>
                    <div className="flex items-center mb-1">
                      <div className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
                      <span className="text-sm">Medium risk due to rainfall forecast</span>
                    </div>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full mt-6" onClick={viewAnalytics}>
                  <BarChart4 className="h-4 w-4 mr-2" />
                  View Full Analytics
                </Button>
              </CardContent>
            </Card>
            
            <Card className="md:col-span-3">
              <CardHeader>
                <CardTitle>Activity History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <div className="w-[1px] h-full bg-neutral-200"></div>
                    </div>
                    <div>
                      <div className="flex items-center">
                        <p className="font-medium">Receipt Registered</p>
                        <Badge variant="outline" className="ml-2">System</Badge>
                      </div>
                      <p className="text-sm text-neutral-500">April 10, 2023 - 10:24 AM</p>
                      <p className="text-sm mt-1">Warehouse receipt registered in the system</p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <div className="w-[1px] h-full bg-neutral-200"></div>
                    </div>
                    <div>
                      <div className="flex items-center">
                        <p className="font-medium">Quality Verification Completed</p>
                        <Badge variant="outline" className="ml-2">Satish Kumar</Badge>
                      </div>
                      <p className="text-sm text-neutral-500">April 12, 2023 - 3:45 PM</p>
                      <p className="text-sm mt-1">Commodity quality parameters verified and approved</p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                      <div className="w-[1px] h-full bg-neutral-200"></div>
                    </div>
                    <div>
                      <div className="flex items-center">
                        <p className="font-medium">Lien Marked</p>
                        <Badge variant="outline" className="ml-2">Ravi Sharma</Badge>
                      </div>
                      <p className="text-sm text-neutral-500">April 15, 2023 - 11:30 AM</p>
                      <p className="text-sm mt-1">Full lien marked against loan #LA-2023-0045</p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="mr-4 flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    </div>
                    <div>
                      <div className="flex items-center">
                        <p className="font-medium">MTM Value Updated</p>
                        <Badge variant="outline" className="ml-2">System</Badge>
                      </div>
                      <p className="text-sm text-neutral-500">Today - 1:15 AM</p>
                      <p className="text-sm mt-1">Mark-to-market value updated based on latest commodity prices</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
      
      {/* Verification Process View */}
      {currentView === "verification" && selectedReceipt && (
        <div>
          <div className="flex items-center mb-6">
            <Button variant="outline" size="sm" onClick={backToList} className="mr-2">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Back to List
            </Button>
            <h2 className="text-xl font-bold">Receipt Verification: {selectedReceipt.id}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Document Verification</CardTitle>
                <CardDescription>
                  Verify the authenticity of the warehouse receipt
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="border border-dashed rounded-md p-8 flex flex-col items-center justify-center text-center">
                    <Upload className="h-8 w-8 text-neutral-300 mb-2" />
                    <h3 className="text-base font-medium">Upload Receipt Document</h3>
                    <p className="text-sm text-neutral-500 mb-4">Upload physical receipt scan or digital document</p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-2" />
                        Browse Files
                      </Button>
                      <Button variant="outline" size="sm">
                        <Camera className="h-4 w-4 mr-2" />
                        Use Camera
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-base font-medium mb-3">Verification Checklist</h3>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input type="checkbox" id="verification-1" className="mr-2" />
                        <label htmlFor="verification-1" className="text-sm">Warehouse receipt has correct borrower details</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="verification-2" className="mr-2" />
                        <label htmlFor="verification-2" className="text-sm">Commodity details match the declared information</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="verification-3" className="mr-2" />
                        <label htmlFor="verification-3" className="text-sm">Warehouse signature and stamp are present and valid</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="verification-4" className="mr-2" />
                        <label htmlFor="verification-4" className="text-sm">Receipt date and expiry date are clearly mentioned</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="verification-5" className="mr-2" />
                        <label htmlFor="verification-5" className="text-sm">Storage charges and insurance details are mentioned</label>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-base font-medium mb-3">Quality Verification Report</h3>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Document completeness</span>
                      <span className="font-medium text-green-600">Passed</span>
                    </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Digital signature validation</span>
                      <span className="font-medium text-yellow-600">Pending</span>
                    </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Warehouse code verification</span>
                      <span className="font-medium text-green-600">Passed</span>
                    </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Quality parameters verification</span>
                      <span className="font-medium text-yellow-600">Pending</span>
                    </div>
                  </div>
                </div>
                
                <div className="pt-6 mt-6 border-t">
                  <Button className="w-full" onClick={() => handleVerifyReceipt(selectedReceipt.id)}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Complete Verification
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Physical Verification</CardTitle>
                <CardDescription>
                  Verify the physical storage of the commodity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-medium mb-3">Warehouse Details</h3>
                    <div className="text-sm grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-neutral-500">Warehouse Name:</span>
                        <p>{selectedReceipt.warehouseName}</p>
                      </div>
                      <div>
                        <span className="text-neutral-500">License Number:</span>
                        <p>WH-45621-MP</p>
                      </div>
                      <div>
                        <span className="text-neutral-500">Contact Person:</span>
                        <p>Ramesh Patel</p>
                      </div>
                      <div>
                        <span className="text-neutral-500">Contact Number:</span>
                        <p>+91 9876543210</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-neutral-500">Address:</span>
                        <p>Plot 45, Industrial Area, Phase II, Raigad, Maharashtra - 410206</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-base font-medium mb-3">Inspection Schedule</h3>
                    <div className="flex justify-between mb-3">
                      <Button variant="outline" size="sm">
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule Inspection
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-2" />
                        Upload Third-Party Report
                      </Button>
                    </div>
                    <div className="border rounded-md p-3 bg-yellow-50 text-sm">
                      <p className="font-medium mb-1">Pending Inspection</p>
                      <p className="text-neutral-600">An inspection needs to be scheduled or a third-party report uploaded for verification.</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-base font-medium mb-3">Commodity Details to Verify</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <input type="checkbox" id="commodity-1" className="mr-2" />
                        <label htmlFor="commodity-1">Commodity: {selectedReceipt.commodityName}</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="commodity-2" className="mr-2" />
                        <label htmlFor="commodity-2">Grade: {selectedReceipt.grade}</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="commodity-3" className="mr-2" />
                        <label htmlFor="commodity-3">Quantity: {selectedReceipt.quantity}</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="commodity-4" className="mr-2" />
                        <label htmlFor="commodity-4">Storage Conditions: Appropriate for commodity type</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="commodity-5" className="mr-2" />
                        <label htmlFor="commodity-5">Quality Parameters: Match declared specifications</label>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-base font-medium mb-3">Photo Documentation</h3>
                    <div className="border border-dashed rounded-md p-4 flex flex-col items-center justify-center text-center">
                      <Camera className="h-6 w-6 text-neutral-300 mb-2" />
                      <p className="text-sm text-neutral-500 mb-3">Upload photos of commodity and storage</p>
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Photos
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="pt-6 mt-6 border-t">
                  <Button className="w-full" onClick={() => handleVerifyReceipt(selectedReceipt.id)}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Complete Physical Verification
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
      
      {/* Analytics View */}
      {currentView === "analytics" && (
        <div>
          <div className="flex items-center mb-6">
            <Button variant="outline" size="sm" onClick={backToList} className="mr-2">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Back to List
            </Button>
            <h2 className="text-xl font-bold">Mark-to-Market Analytics</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-gray-50 to-gray-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-gray-800 rounded-full p-2 mr-4">
                  <BarChart4 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Total Portfolio Value</p>
                  <h3 className="text-2xl font-bold text-gray-900">{mtmData.totalValue}</h3>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-red-50 to-red-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-red-500 rounded-full p-2 mr-4">
                  <AlertTriangle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-red-600 font-medium">High Risk Value</p>
                  <h3 className="text-2xl font-bold text-red-900">{mtmData.highRisk}</h3>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-yellow-500 rounded-full p-2 mr-4">
                  <BarChart4 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-yellow-600 font-medium">Medium Risk Value</p>
                  <h3 className="text-2xl font-bold text-yellow-900">{mtmData.mediumRisk}</h3>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-green-50 to-green-100">
              <CardContent className="flex items-center p-4">
                <div className="bg-green-500 rounded-full p-2 mr-4">
                  <CheckCircle2 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-green-600 font-medium">Low Risk Value</p>
                  <h3 className="text-2xl font-bold text-green-900">{mtmData.lowRisk}</h3>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Commodity Price Trends</CardTitle>
                <CardDescription>
                  Latest price movement across commodity types
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="h-[300px] bg-neutral-50 rounded-md flex flex-col justify-end p-4">
                    <div className="h-[250px] flex items-end justify-between w-full">
                      <div className="flex flex-col items-center w-20">
                        <div className={`h-[60%] w-6 rounded-t ${mtmData.commodityTrends[0].status === 'declining' ? 'bg-red-400' : 'bg-green-400'}`}></div>
                        <p className="text-xs mt-2">{mtmData.commodityTrends[0].commodity}</p>
                        <p className={`text-xs font-bold ${mtmData.commodityTrends[0].status === 'declining' ? 'text-red-500' : 'text-green-500'}`}>{mtmData.commodityTrends[0].trend}</p>
                      </div>
                      <div className="flex flex-col items-center w-20">
                        <div className={`h-[30%] w-6 rounded-t ${mtmData.commodityTrends[1].status === 'declining' ? 'bg-red-400' : 'bg-green-400'}`}></div>
                        <p className="text-xs mt-2">{mtmData.commodityTrends[1].commodity}</p>
                        <p className={`text-xs font-bold ${mtmData.commodityTrends[1].status === 'declining' ? 'text-red-500' : 'text-green-500'}`}>{mtmData.commodityTrends[1].trend}</p>
                      </div>
                      <div className="flex flex-col items-center w-20">
                        <div className={`h-[80%] w-6 rounded-t ${mtmData.commodityTrends[2].status === 'declining' ? 'bg-red-400' : 'bg-green-400'}`}></div>
                        <p className="text-xs mt-2">{mtmData.commodityTrends[2].commodity}</p>
                        <p className={`text-xs font-bold ${mtmData.commodityTrends[2].status === 'declining' ? 'text-red-500' : 'text-green-500'}`}>{mtmData.commodityTrends[2].trend}</p>
                      </div>
                      <div className="flex flex-col items-center w-20">
                        <div className={`h-[20%] w-6 rounded-t ${mtmData.commodityTrends[3].status === 'declining' ? 'bg-red-400' : 'bg-green-400'}`}></div>
                        <p className="text-xs mt-2">{mtmData.commodityTrends[3].commodity}</p>
                        <p className={`text-xs font-bold ${mtmData.commodityTrends[3].status === 'declining' ? 'text-red-500' : 'text-green-500'}`}>{mtmData.commodityTrends[3].trend}</p>
                      </div>
                      <div className="flex flex-col items-center w-20">
                        <div className={`h-[40%] w-6 rounded-t ${mtmData.commodityTrends[4].status === 'declining' ? 'bg-red-400' : 'bg-green-400'}`}></div>
                        <p className="text-xs mt-2">{mtmData.commodityTrends[4].commodity}</p>
                        <p className={`text-xs font-bold ${mtmData.commodityTrends[4].status === 'declining' ? 'text-red-500' : 'text-green-500'}`}>{mtmData.commodityTrends[4].trend}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-base font-medium mb-3">Market Commentary</h3>
                    <p className="text-sm text-neutral-600">
                      Agricultural commodity markets showed a general downward trend this week, with wheat, soybean, and maize 
                      prices declining due to favorable weather forecasts and expected increase in global production. 
                      Rice and cotton prices remained relatively stable, supported by steady demand and limited supply disruptions.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Risk Assessment</CardTitle>
                <CardDescription>
                  Loan portfolio risk based on commodity price movements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500 mb-1">Overall Market Movement</h3>
                    <div className="flex items-center">
                      <div className="text-2xl font-bold text-red-500 mr-2">{mtmData.priceChange}</div>
                      <span className="text-sm text-neutral-500">in last 7 days</span>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500 mb-2">Portfolio Risk Assessment</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between mb-1 text-sm">
                          <span>High Risk (&gt;80% LTV)</span>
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
                          <span>Low Risk (&lt;70% LTV)</span>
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
              </CardContent>
            </Card>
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
