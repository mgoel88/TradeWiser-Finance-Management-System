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
  LinkIcon,
  UnlinkIcon,
  FileCheck,
  Warehouse,
  MoreVertical 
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

  // Filter warehouse receipts based on search query
  const filteredReceipts = searchQuery 
    ? warehouseReceipts.filter(receipt => 
        receipt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.commodityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.warehouseName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : warehouseReceipts;

  return (
    <MainLayout title="Warehouse Receipts">
      {/* Search and Actions Row */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search receipts..." 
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
          <Button onClick={handleAddReceipt}>
            <Plus className="h-4 w-4 mr-2" />
            Add Receipt
          </Button>
        </div>
      </div>

      {/* Warehouse Receipts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Warehouse Receipts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt ID</TableHead>
                <TableHead>Borrower</TableHead>
                <TableHead>Commodity Details</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Expiry Date</TableHead>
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
                filteredReceipts.map((receipt) => (
                  <TableRow key={receipt.id}>
                    <TableCell className="font-medium">{receipt.id}</TableCell>
                    <TableCell>{receipt.borrowerName}</TableCell>
                    <TableCell>
                      <div>{receipt.commodityName}</div>
                      <div className="text-sm text-neutral-500">{receipt.grade}, {receipt.quantity}</div>
                    </TableCell>
                    <TableCell>{receipt.warehouseName}</TableCell>
                    <TableCell>
                      <div>{new Date(receipt.expiryDate).toLocaleDateString()}</div>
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
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleViewReceipt(receipt.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {receipt.lienStatus === 'Unlocked' ? (
                            <DropdownMenuItem onClick={() => handleMarkLien(receipt.id)}>
                              <LinkIcon className="h-4 w-4 mr-2" />
                              Mark Lien
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleReleaseLien(receipt.id)}>
                              <UnlinkIcon className="h-4 w-4 mr-2" />
                              Release Lien
                            </DropdownMenuItem>
                          )}
                          {receipt.verificationStatus === 'Pending Verification' && (
                            <DropdownMenuItem onClick={() => handleVerifyReceipt(receipt.id)}>
                              <FileCheck className="h-4 w-4 mr-2" />
                              Verify Receipt
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem>
                            <Warehouse className="h-4 w-4 mr-2" />
                            Contact Warehouse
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

export default WarehouseReceipts;
