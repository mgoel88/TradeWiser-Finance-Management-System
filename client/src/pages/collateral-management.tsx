import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Eye, Download, Filter, MoreVertical, Link as LinkIcon, Unlink2, Check, Search, Plus } from 'lucide-react';
import StatCard from '@/components/dashboard/stat-card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

const CollateralManagement = () => {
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
      lienAmount: '₹4,50,000',
      ltvPercentage: 73.5,
      lienStatus: 'Full Lien',
      statusClass: 'bg-red-100 text-red-800'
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
      lienAmount: '₹0',
      ltvPercentage: 0,
      lienStatus: 'Unlocked',
      statusClass: 'bg-green-100 text-green-800'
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
      lienAmount: '₹10,40,000',
      ltvPercentage: 75.2,
      lienStatus: 'Full Lien',
      statusClass: 'bg-red-100 text-red-800'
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
      lienAmount: '₹8,00,000',
      ltvPercentage: 67.7,
      lienStatus: 'Full Lien',
      statusClass: 'bg-red-100 text-red-800'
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
      lienAmount: '₹3,40,000',
      ltvPercentage: 63.2,
      lienStatus: 'Partial Lien',
      statusClass: 'bg-yellow-100 text-yellow-800'
    }
  ];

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

  const handleViewDetails = (id: string) => {
    toast({
      title: "Opening warehouse receipt",
      description: `Viewing details for ${id}`,
    });
  };

  const handleExportData = () => {
    toast({
      description: "Export functionality will be available soon.",
    });
  };

  const handleAddNewReceipt = () => {
    toast({
      description: "Add new warehouse receipt functionality will be available soon.",
    });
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
    <MainLayout title="Collateral Management">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Warehouse Receipts"
          value={152}
          icon="inventory_2"
          trend={{ value: "+8", direction: "up", description: "this month" }}
          iconColor="text-primary-500"
        />
        
        <StatCard
          title="Total Collateral Value"
          value="₹32.9 Cr"
          icon="currency_rupee"
          trend={{ value: "-2.4%", direction: "down", description: "from yesterday" }}
          iconColor="text-accent-500"
        />
        
        <StatCard
          title="Liened Collateral"
          value="₹24.7 Cr"
          icon="lock"
          trend={{ value: "+5.2%", direction: "up", description: "from last month" }}
          iconColor="text-red-500"
        />
        
        <StatCard
          title="Expiring Soon"
          value="12"
          icon="schedule"
          trend={{ value: "", direction: "neutral", description: "Within 30 days" }}
          iconColor="text-warning"
        />
      </div>

      {/* Search and Actions Row */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search by receipt ID, borrower, commodity, warehouse..." 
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
          <Button onClick={handleAddNewReceipt}>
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
                <TableHead>Commodity</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Current Value</TableHead>
                <TableHead>Lien Status</TableHead>
                <TableHead>LTV</TableHead>
                <TableHead>Expiry</TableHead>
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
                      {receipt.commodityName}
                      <span className="text-xs text-neutral-500 block">
                        {receipt.grade}, {receipt.quantity}
                      </span>
                    </TableCell>
                    <TableCell>{receipt.warehouseName}</TableCell>
                    <TableCell className="font-mono">{receipt.currentValue}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${receipt.statusClass}`}>
                        {receipt.lienStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="w-24">
                        <div className="flex justify-between mb-1 text-xs">
                          <span>{receipt.ltvPercentage}%</span>
                          <span className="text-neutral-500">80%</span>
                        </div>
                        <Progress 
                          value={receipt.ltvPercentage} 
                          max={80} 
                          className={`h-2 ${
                            receipt.ltvPercentage >= 75 ? 'bg-red-200' : 
                            receipt.ltvPercentage >= 70 ? 'bg-yellow-200' : 
                            'bg-green-200'
                          }`}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {new Date(receipt.expiryDate).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-neutral-500 block">
                        {Math.ceil((new Date(receipt.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days left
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
                          <DropdownMenuItem onClick={() => handleViewDetails(receipt.id)}>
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
                              <Unlink2 className="h-4 w-4 mr-2" />
                              Release Lien
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem>
                            <Check className="h-4 w-4 mr-2" />
                            Verify Receipt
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

export default CollateralManagement;
