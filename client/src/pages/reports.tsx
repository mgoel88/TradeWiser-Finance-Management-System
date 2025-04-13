import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Download, 
  Calendar, 
  BarChart4, 
  PieChart, 
  TrendingUp, 
  FileText, 
  Printer, 
  Share2, 
  Shield, 
  RefreshCw 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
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
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts';

const Reports = () => {
  const { toast } = useToast();
  const [selectedReportType, setSelectedReportType] = useState<string>('ltv');

  // Report types
  const reportTypes = [
    { id: 'ltv', name: 'LTV Analysis Report', icon: <BarChart4 className="h-6 w-6" />, description: 'Analyze loan-to-value ratios across portfolio' },
    { id: 'exposure', name: 'Commodity Exposure', icon: <PieChart className="h-6 w-6" />, description: 'Distribution of commodity types in collateral' },
    { id: 'portfolio', name: 'Portfolio Performance', icon: <TrendingUp className="h-6 w-6" />, description: 'Track key metrics and growth over time' },
    { id: 'rbi', name: 'RBI Compliance Report', icon: <Shield className="h-6 w-6" />, description: 'Required regulatory reports and compliance data' },
  ];

  // Sample LTV analysis data
  const ltvData = [
    { range: '<50%', count: 21, value: '₹4.2 Cr' },
    { range: '50-60%', count: 35, value: '₹7.8 Cr' },
    { range: '60-70%', count: 42, value: '₹10.5 Cr' },
    { range: '70-75%', count: 23, value: '₹4.8 Cr' },
    { range: '75-80%', count: 8, value: '₹1.6 Cr' },
    { range: '>80%', count: 2, value: '₹0.5 Cr' },
  ];

  // Sample commodity exposure data
  const commodityData = [
    { name: 'Wheat', value: 35, color: '#1E4D8C' },
    { name: 'Rice', value: 25, color: '#3C8DBC' },
    { name: 'Soybean', value: 18, color: '#E8913A' },
    { name: 'Cotton', value: 12, color: '#D32F2F' },
    { name: 'Maize', value: 10, color: '#2E8B57' },
  ];

  // Sample portfolio performance data
  const portfolioData = [
    { month: 'Jan', disbursed: 1.8, repaid: 1.2, outstanding: 12.5 },
    { month: 'Feb', disbursed: 2.2, repaid: 1.5, outstanding: 13.2 },
    { month: 'Mar', disbursed: 2.5, repaid: 1.8, outstanding: 13.9 },
    { month: 'Apr', disbursed: 3.2, repaid: 2.1, outstanding: 15.0 },
    { month: 'May', disbursed: 2.8, repaid: 2.3, outstanding: 15.5 },
  ];

  // Sample RBI compliance metrics
  const complianceMetrics = [
    { metric: 'Active Loans', value: '127', status: 'Compliant', details: 'All reporting up to date' },
    { metric: 'Avg. LTV Ratio', value: '65.3%', status: 'Compliant', details: 'Below 70% mandated limit' },
    { metric: 'High LTV Loans', value: '10', status: 'Attention', details: 'Above 75% LTV, monitoring required' },
    { metric: 'Co-lending Ratio', value: '22.5%', status: 'Compliant', details: 'Within prescribed limits' },
    { metric: 'KYC Completion', value: '100%', status: 'Compliant', details: 'All borrower KYC verified' },
    { metric: 'FLDG Provided', value: '12.5%', status: 'Compliant', details: 'Below 20% FLDG limit' },
  ];

  const handleGenerateReport = () => {
    toast({
      title: "Report Generated",
      description: `The ${selectedReportType.toUpperCase()} report has been generated successfully.`,
    });
  };

  const handleDownloadReport = (format: string) => {
    toast({
      title: `Download Started`,
      description: `The report is being downloaded in ${format.toUpperCase()} format.`,
    });
  };

  const handleRefreshData = () => {
    toast({
      title: "Data Refreshed",
      description: "Report data has been refreshed with the latest information.",
    });
  };

  return (
    <MainLayout title="Reports">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Report Selection */}
        <div className="lg:w-64 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Report Types</CardTitle>
              <CardDescription>Select a report to view</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {reportTypes.map(report => (
                  <Button
                    key={report.id}
                    variant={selectedReportType === report.id ? "secondary" : "ghost"}
                    className="w-full justify-start text-left p-3 h-auto"
                    onClick={() => setSelectedReportType(report.id)}
                  >
                    <div className="flex items-start">
                      <div className={`mr-3 ${selectedReportType === report.id ? 'text-primary-600' : 'text-neutral-500'}`}>
                        {report.icon}
                      </div>
                      <div>
                        <div className="font-medium">{report.name}</div>
                        <div className="text-xs text-neutral-500 mt-1">{report.description}</div>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full flex items-center justify-center" onClick={handleGenerateReport}>
                <FileText className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
              
              <DropdownMenu>
                <Button variant="outline" className="w-full flex items-center justify-center">
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
                <Button variant="outline" className="w-full flex items-center justify-center mt-2" onClick={() => handleDownloadReport('pdf')}>
                  <FileText className="mr-2 h-4 w-4" />
                  PDF Format
                </Button>
                <Button variant="outline" className="w-full flex items-center justify-center mt-2" onClick={() => handleDownloadReport('excel')}>
                  <FileText className="mr-2 h-4 w-4" />
                  Excel Format
                </Button>
                <Button variant="outline" className="w-full flex items-center justify-center mt-2" onClick={() => handleDownloadReport('csv')}>
                  <FileText className="mr-2 h-4 w-4" />
                  CSV Format
                </Button>
              </DropdownMenu>
              
              <Button variant="outline" className="w-full flex items-center justify-center">
                <Printer className="mr-2 h-4 w-4" />
                Print Report
              </Button>
              
              <Button variant="outline" className="w-full flex items-center justify-center">
                <Share2 className="mr-2 h-4 w-4" />
                Share Report
              </Button>
              
              <Button variant="outline" className="w-full flex items-center justify-center" onClick={handleRefreshData}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh Data
              </Button>
            </CardContent>
          </Card>
        </div>
        
        {/* Report Content */}
        <div className="flex-1">
          {/* LTV Analysis Report */}
          {selectedReportType === 'ltv' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>LTV Analysis Report</CardTitle>
                    <CardDescription className="mt-1 flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      Generated on {format(new Date(), 'MMMM d, yyyy')}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={ltvData.map(item => ({ range: item.range, count: item.count }))}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`${value} loans`, '']} />
                      <Legend />
                      <Bar dataKey="count" name="Number of Loans" fill="#1E4D8C" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>LTV Range</TableHead>
                      <TableHead>Number of Loans</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>RBI Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ltvData.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>{row.range}</TableCell>
                        <TableCell>{row.count}</TableCell>
                        <TableCell className="font-mono">{row.value}</TableCell>
                        <TableCell>
                          {index <= 3 ? (
                            <Badge className="bg-green-100 text-green-800">
                              Compliant
                            </Badge>
                          ) : index === 4 ? (
                            <Badge className="bg-yellow-100 text-yellow-800">
                              Monitor
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800">
                              Action Required
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                  <h4 className="text-sm font-semibold mb-2">Key Insights</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start">
                      <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                      <span>92% of portfolio by value is within safe LTV limits (below 75%)</span>
                    </li>
                    <li className="flex items-start">
                      <span className="material-icons text-yellow-600 mr-2 text-sm">warning</span>
                      <span>8 loans (₹1.6 Cr) are in the 75-80% monitoring range</span>
                    </li>
                    <li className="flex items-start">
                      <span className="material-icons text-red-600 mr-2 text-sm">error</span>
                      <span>2 loans (₹0.5 Cr) exceed RBI-mandated maximum LTV threshold</span>
                    </li>
                    <li className="flex items-start">
                      <span className="material-icons text-blue-600 mr-2 text-sm">info</span>
                      <span>Recommended action: Schedule collateral review for high LTV loans</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Commodity Exposure Report */}
          {selectedReportType === 'exposure' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Commodity Exposure Report</CardTitle>
                    <CardDescription className="mt-1 flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      Generated on {format(new Date(), 'MMMM d, yyyy')}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={commodityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {commodityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value}% of portfolio`, '']} />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold">Portfolio Summary</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                        <div className="text-sm text-neutral-500 mb-1">Total Exposure</div>
                        <div className="text-2xl font-semibold font-mono">₹29.4 Cr</div>
                      </div>
                      <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                        <div className="text-sm text-neutral-500 mb-1">Commodities</div>
                        <div className="text-2xl font-semibold">5 Types</div>
                      </div>
                      <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                        <div className="text-sm text-neutral-500 mb-1">Top Commodity</div>
                        <div className="text-xl font-semibold">Wheat (35%)</div>
                      </div>
                      <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                        <div className="text-sm text-neutral-500 mb-1">Warehouses</div>
                        <div className="text-xl font-semibold">12 Locations</div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
                      <h4 className="text-sm font-semibold mb-2 text-primary-900">Concentration Analysis</h4>
                      <p className="text-sm text-primary-700 mb-2">
                        The portfolio shows a moderate concentration in wheat (35%) and rice (25%).
                      </p>
                      <div className="text-sm text-primary-800 flex items-center">
                        <span className="material-icons text-primary-600 mr-2 text-sm">info</span>
                        Diversification across other commodities is recommended.
                      </div>
                    </div>
                  </div>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Commodity</TableHead>
                      <TableHead>Exposure (%)</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Avg. LTV</TableHead>
                      <TableHead>Price Trend (30d)</TableHead>
                      <TableHead>Risk Level</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Wheat</TableCell>
                      <TableCell>35%</TableCell>
                      <TableCell className="font-mono">₹10.29 Cr</TableCell>
                      <TableCell>68.2%</TableCell>
                      <TableCell className="text-red-600 flex items-center">
                        <span className="material-icons text-sm mr-1">trending_down</span>
                        -2.4%
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Rice</TableCell>
                      <TableCell>25%</TableCell>
                      <TableCell className="font-mono">₹7.35 Cr</TableCell>
                      <TableCell>64.5%</TableCell>
                      <TableCell className="text-green-600 flex items-center">
                        <span className="material-icons text-sm mr-1">trending_up</span>
                        +1.2%
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800">Low</Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Soybean</TableCell>
                      <TableCell>18%</TableCell>
                      <TableCell className="font-mono">₹5.29 Cr</TableCell>
                      <TableCell>66.8%</TableCell>
                      <TableCell className="text-green-600 flex items-center">
                        <span className="material-icons text-sm mr-1">trending_up</span>
                        +0.8%
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800">Low</Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Cotton</TableCell>
                      <TableCell>12%</TableCell>
                      <TableCell className="font-mono">₹3.53 Cr</TableCell>
                      <TableCell>70.2%</TableCell>
                      <TableCell className="text-red-600 flex items-center">
                        <span className="material-icons text-sm mr-1">trending_down</span>
                        -1.5%
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Maize</TableCell>
                      <TableCell>10%</TableCell>
                      <TableCell className="font-mono">₹2.94 Cr</TableCell>
                      <TableCell>62.1%</TableCell>
                      <TableCell className="text-neutral-500 flex items-center">
                        <span className="material-icons text-sm mr-1">horizontal_rule</span>
                        0.0%
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800">Low</Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
          
          {/* Portfolio Performance Report */}
          {selectedReportType === 'portfolio' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Portfolio Performance Report</CardTitle>
                    <CardDescription className="mt-1 flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      Generated on {format(new Date(), 'MMMM d, yyyy')}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={portfolioData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`₹${value} Cr`, '']} />
                      <Legend />
                      <Line type="monotone" dataKey="disbursed" name="Disbursed" stroke="#1E4D8C" strokeWidth={2} />
                      <Line type="monotone" dataKey="repaid" name="Repaid" stroke="#E8913A" strokeWidth={2} />
                      <Line type="monotone" dataKey="outstanding" name="Outstanding" stroke="#3C8DBC" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                    <div className="text-sm text-neutral-500 mb-1">Outstanding Portfolio</div>
                    <div className="text-2xl font-semibold font-mono">₹15.5 Cr</div>
                    <div className="text-sm text-green-600 flex items-center mt-1">
                      <span className="material-icons text-sm mr-1">trending_up</span>
                      +1.6% from last month
                    </div>
                  </div>
                  <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                    <div className="text-sm text-neutral-500 mb-1">Disbursement Growth</div>
                    <div className="text-2xl font-semibold font-mono">+24.0%</div>
                    <div className="text-sm text-green-600 flex items-center mt-1">
                      <span className="material-icons text-sm mr-1">trending_up</span>
                      Quarter-on-Quarter
                    </div>
                  </div>
                  <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                    <div className="text-sm text-neutral-500 mb-1">Interest Income</div>
                    <div className="text-2xl font-semibold font-mono">₹56.4 Lakh</div>
                    <div className="text-sm text-green-600 flex items-center mt-1">
                      <span className="material-icons text-sm mr-1">trending_up</span>
                      +8.2% from last month
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-lg font-semibold mb-3">Portfolio Metrics</h4>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Total Active Loans</TableCell>
                          <TableCell className="font-mono">127</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">New Loans This Month</TableCell>
                          <TableCell className="font-mono">12</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Average Loan Size</TableCell>
                          <TableCell className="font-mono">₹12.2 Lakh</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Weighted Average Interest Rate</TableCell>
                          <TableCell className="font-mono">12.8%</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Average Loan Tenor</TableCell>
                          <TableCell className="font-mono">6.2 months</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-3">Risk Metrics</h4>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Weighted Average LTV</TableCell>
                          <TableCell className="font-mono">65.3%</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">30+ DPD</TableCell>
                          <TableCell className="font-mono">1.2%</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">90+ DPD</TableCell>
                          <TableCell className="font-mono">0.3%</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Loan Loss Provision</TableCell>
                          <TableCell className="font-mono">₹25.2 Lakh</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Margin Calls Issued</TableCell>
                          <TableCell className="font-mono">8 (this month)</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="text-sm font-semibold mb-2 text-green-900">Performance Summary</h4>
                  <p className="text-sm text-green-700 mb-2">
                    The portfolio shows strong positive growth with increasing disbursements and stable repayment patterns. Key risk metrics remain within acceptable thresholds.
                  </p>
                  <div className="text-sm text-green-800 flex items-center">
                    <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                    Portfolio health indicators are positive with minimal delinquency.
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* RBI Compliance Report */}
          {selectedReportType === 'rbi' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>RBI Compliance Report</CardTitle>
                    <CardDescription className="mt-1 flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      Generated on {format(new Date(), 'MMMM d, yyyy')}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 flex items-start">
                  <Shield className="h-8 w-8 text-blue-600 mr-3 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-blue-800">RBI Digital Lending Guidelines Compliance</h3>
                    <p className="text-blue-700 text-sm mt-1">
                      This report tracks compliance with RBI's Digital Lending Guidelines (2022/2023) and other applicable regulatory requirements.
                    </p>
                  </div>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Compliance Metric</TableHead>
                      <TableHead>Current Value</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {complianceMetrics.map((metric, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{metric.metric}</TableCell>
                        <TableCell>{metric.value}</TableCell>
                        <TableCell>
                          <Badge className={metric.status === 'Compliant' 
                            ? 'bg-green-100 text-green-800'
                            : metric.status === 'Attention'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                          }>
                            {metric.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{metric.details}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-lg font-semibold mb-3">Digital Lending Checklist</h4>
                    <div className="space-y-2">
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Borrower loan servicing dashboard implemented</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Digital consent for data usage collected from all borrowers</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Key Fact Statement (KFS) provided to all borrowers</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Loan sanction letters issued digitally with all required details</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Cooling-off period implemented in loan agreements</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Disbursements only to bank accounts (no prepaid instruments)</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-3">Data & Privacy Requirements</h4>
                    <div className="space-y-2">
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">All loan data stored on servers in India</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Data encryption at rest and in transit implemented</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Credit information reporting to all authorized CICs</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">Audit logs maintained for all lending decisions</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-yellow-600 mr-2 text-sm">warning</span>
                        <span className="text-sm">Grievance redressal mechanism integration pending</span>
                      </div>
                      <div className="flex items-start">
                        <span className="material-icons text-green-600 mr-2 text-sm">check_circle</span>
                        <span className="text-sm">No unauthorized data access by third parties</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                  <h4 className="text-sm font-semibold mb-2">Next Reporting Deadlines</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span>RBI Monthly Returns (NBS-1, NBS-2)</span>
                      <span className="font-medium">{format(new Date().setDate(10), 'MMMM d, yyyy')}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Credit Information Company (CIC) Reporting</span>
                      <span className="font-medium">{format(new Date().setDate(15), 'MMMM d, yyyy')}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>CRILC Reporting (Loans {'>'} ₹5 Crore)</span>
                      <span className="font-medium">{format(new Date().setDate(20), 'MMMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Reports;
