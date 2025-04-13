import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  AlertTriangle,
  RefreshCw,
  Search,
  Upload,
  Calendar,
  TrendingUp,
  TrendingDown,
  Percent,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';

const Pricing = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('prices');

  // Mock data (would be fetched from API in production)
  const commodityPrices = [
    {
      id: 1,
      commodityName: 'Wheat',
      grade: 'MP-1121',
      lastPrice: 2450,
      previousPrice: 2510,
      change: -60,
      changePercent: -2.4,
      unitOfMeasure: 'Quintal',
      updatedAt: '2023-05-02T14:30:00'
    },
    {
      id: 2,
      commodityName: 'Rice',
      grade: 'Basmati',
      lastPrice: 3750,
      previousPrice: 3705,
      change: 45,
      changePercent: 1.2,
      unitOfMeasure: 'Quintal',
      updatedAt: '2023-05-02T14:30:00'
    },
    {
      id: 3,
      commodityName: 'Soybean',
      grade: 'Grade A',
      lastPrice: 4120,
      previousPrice: 4088,
      change: 32,
      changePercent: 0.8,
      unitOfMeasure: 'Quintal',
      updatedAt: '2023-05-02T14:30:00'
    },
    {
      id: 4,
      commodityName: 'Cotton',
      grade: 'Medium Staple',
      lastPrice: 58250,
      previousPrice: 59136,
      change: -886,
      changePercent: -1.5,
      unitOfMeasure: 'Candy',
      updatedAt: '2023-05-02T14:30:00'
    },
    {
      id: 5,
      commodityName: 'Maize',
      grade: 'Feed Grade',
      lastPrice: 1920,
      previousPrice: 1920,
      change: 0,
      changePercent: 0,
      unitOfMeasure: 'Quintal',
      updatedAt: '2023-05-02T14:30:00'
    }
  ];

  // Historical price data for charts (would be fetched from API in production)
  const historicalPriceData = [
    { date: '2023-04-02', Wheat: 2520, Rice: 3680, Soybean: 4050, Cotton: 59500, Maize: 1900 },
    { date: '2023-04-09', Wheat: 2510, Rice: 3690, Soybean: 4080, Cotton: 59200, Maize: 1910 },
    { date: '2023-04-16', Wheat: 2490, Rice: 3700, Soybean: 4100, Cotton: 58900, Maize: 1920 },
    { date: '2023-04-23', Wheat: 2510, Rice: 3705, Soybean: 4088, Cotton: 59136, Maize: 1920 },
    { date: '2023-04-30', Wheat: 2450, Rice: 3750, Soybean: 4120, Cotton: 58250, Maize: 1920 }
  ];

  // Format the dates for the chart
  const formattedHistoricalData = historicalPriceData.map(item => ({
    ...item,
    date: format(new Date(item.date), 'MMM dd')
  }));

  const handleRefreshPrices = () => {
    toast({
      title: "Prices Updated",
      description: "Latest commodity prices have been fetched successfully.",
    });
  };

  const handleUploadPrices = () => {
    toast({
      title: "Feature in development",
      description: "Price upload functionality will be available soon.",
    });
  };

  const handleRunMTM = () => {
    toast({
      title: "Running MTM calculation",
      description: "Mark-to-market calculation has been initiated.",
    });
  };

  return (
    <MainLayout title="Pricing & MTM">
      {/* Alert for price changes */}
      <Card className="mb-6 bg-amber-50 border-amber-200">
        <CardContent className="p-4 flex items-start">
          <AlertTriangle className="h-5 w-5 text-amber-500 mr-3 mt-0.5" />
          <div>
            <h3 className="font-medium text-amber-800">Price Change Alert</h3>
            <p className="text-amber-700 text-sm">
              Wheat prices have decreased by 2.4% since yesterday. This affects 14 loans with wheat collateral.
            </p>
            <div className="mt-2">
              <Button variant="outline" size="sm" className="border-amber-300 text-amber-800 hover:bg-amber-100">
                View Affected Loans
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Button variant="outline" className="flex items-center" onClick={handleRefreshPrices}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Prices
        </Button>
        <Button variant="outline" className="flex items-center" onClick={handleUploadPrices}>
          <Upload className="h-4 w-4 mr-2" />
          Upload Price Feed
        </Button>
        <Button variant="secondary" className="flex items-center" onClick={handleRunMTM}>
          <Percent className="h-4 w-4 mr-2" />
          Run MTM Calculation
        </Button>
      </div>

      {/* Search and status */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <div className="relative w-full md:w-auto mb-4 md:mb-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search commodities..." 
            className="pl-10 w-full md:w-64"
          />
        </div>
        <div className="flex items-center text-sm text-neutral-500">
          <Calendar className="h-4 w-4 mr-2" />
          Last Updated: {format(new Date(commodityPrices[0].updatedAt), 'MMMM d, yyyy h:mm a')}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="prices">Current Prices</TabsTrigger>
          <TabsTrigger value="history">Price History</TabsTrigger>
          <TabsTrigger value="impact">MTM Impact</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Content */}
      <TabsContent value="prices" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle>Commodity Prices</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Commodity</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead className="text-right">Current Price</TableHead>
                  <TableHead className="text-right">Change</TableHead>
                  <TableHead className="text-right">% Change</TableHead>
                  <TableHead>Unit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commodityPrices.map((commodity) => (
                  <TableRow key={commodity.id}>
                    <TableCell className="font-medium">{commodity.commodityName}</TableCell>
                    <TableCell>{commodity.grade}</TableCell>
                    <TableCell className="text-right font-mono">
                      ₹{commodity.lastPrice.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      <span className={commodity.change > 0 ? 'text-green-600' : commodity.change < 0 ? 'text-red-600' : 'text-neutral-500'}>
                        {commodity.change > 0 ? '+' : ''}{commodity.change.toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end">
                        {commodity.changePercent > 0 ? (
                          <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                        ) : commodity.changePercent < 0 ? (
                          <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                        ) : (
                          <span className="h-4 w-4 mr-1">—</span>
                        )}
                        <span className={commodity.changePercent > 0 ? 'text-green-600' : commodity.changePercent < 0 ? 'text-red-600' : 'text-neutral-500'}>
                          {commodity.changePercent > 0 ? '+' : ''}{commodity.changePercent.toFixed(1)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>per {commodity.unitOfMeasure}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="history" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle>Commodity Price History (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={formattedHistoricalData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value}`, '']} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="Wheat" 
                    stroke="#1E4D8C" 
                    activeDot={{ r: 8 }} 
                    name="Wheat (MP-1121)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Rice" 
                    stroke="#3C8DBC" 
                    name="Rice (Basmati)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Soybean" 
                    stroke="#E8913A" 
                    name="Soybean (Grade A)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Maize" 
                    stroke="#2E8B57" 
                    name="Maize (Feed Grade)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="impact" className="mt-0">
        <Card>
          <CardHeader>
            <CardTitle>MTM Impact on Portfolio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'Wheat', beforeMTM: 70.5, afterMTM: 72.8 },
                    { name: 'Rice', beforeMTM: 65.2, afterMTM: 64.3 },
                    { name: 'Soybean', beforeMTM: 68.8, afterMTM: 68.2 },
                    { name: 'Cotton', beforeMTM: 66.3, afterMTM: 67.5 },
                    { name: 'Maize', beforeMTM: 62.1, afterMTM: 62.1 }
                  ]}
                  margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis 
                    label={{ value: 'LTV (%)', angle: -90, position: 'insideLeft' }} 
                    domain={[50, 80]}
                  />
                  <Tooltip formatter={(value) => [`${value}%`, '']} />
                  <Legend />
                  <Bar 
                    dataKey="beforeMTM"
                    name="LTV before MTM" 
                    fill="#1E4D8C" 
                  />
                  <Bar 
                    dataKey="afterMTM" 
                    name="LTV after MTM" 
                    fill="#E8913A" 
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 p-4 bg-neutral-50 rounded-md">
              <h4 className="text-sm font-medium mb-2">MTM Summary</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span className="text-neutral-600">Total Loans Affected:</span>
                  <span className="font-medium">24</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Loans Above 75% LTV:</span>
                  <span className="font-medium text-red-600">8</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Average LTV Change:</span>
                  <span className="font-medium">+1.2%</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Total Value Change:</span>
                  <span className="font-medium text-red-600">-₹84.6 Lakh</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </MainLayout>
  );
};

export default Pricing;
