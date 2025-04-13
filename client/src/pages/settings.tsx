import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { 
  Shield, 
  Key, 
  Users, 
  Bell, 
  Database, 
  Server, 
  Percent, 
  Clock,
  ToggleRight,
  Save,
  RotateCw,
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Separator } from '@/components/ui/separator';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

const Settings = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('general');

  // General Settings Form Schema
  const generalFormSchema = z.object({
    platformName: z.string().min(2, { message: "Platform name must be at least 2 characters." }),
    supportEmail: z.string().email({ message: "Please enter a valid email address." }),
    supportPhone: z.string().min(10, { message: "Please enter a valid phone number." }),
    sessionTimeout: z.coerce.number().min(5, { message: "Session timeout must be at least 5 minutes." }),
    timezone: z.string(),
    dateFormat: z.string(),
    enableNotifications: z.boolean().default(true),
    enableAuditLogs: z.boolean().default(true),
  });

  // Risk Parameters Form Schema
  const riskFormSchema = z.object({
    maxLtv: z.coerce.number().min(50).max(90),
    alertLtv: z.coerce.number().min(50).max(90),
    criticalLtv: z.coerce.number().min(50).max(90),
    interestRate: z.coerce.number().min(1).max(30),
    processingFee: z.coerce.number().min(0).max(5),
    penaltyRate: z.coerce.number().min(0).max(10),
    drawdownMinimum: z.coerce.number().min(1000),
    repaymentMinimum: z.coerce.number().min(1000),
    enableAutomaticMarginCalls: z.boolean().default(true),
    enableAutomaticLienRelease: z.boolean().default(true),
  });

  // Integration Settings Form Schema
  const integrationFormSchema = z.object({
    cibil: z.object({
      enabled: z.boolean().default(true),
      apiKey: z.string().min(1, { message: "API key is required" }),
      baseUrl: z.string().url({ message: "Please enter a valid URL" }),
    }),
    warehouse: z.object({
      enabled: z.boolean().default(true),
      apiKey: z.string().min(1, { message: "API key is required" }),
      baseUrl: z.string().url({ message: "Please enter a valid URL" }),
    }),
    pricing: z.object({
      enabled: z.boolean().default(true),
      apiKey: z.string().min(1, { message: "API key is required" }),
      baseUrl: z.string().url({ message: "Please enter a valid URL" }),
      refreshInterval: z.coerce.number().min(15).max(1440),
    }),
    payment: z.object({
      enabled: z.boolean().default(true),
      provider: z.string(),
      apiKey: z.string().min(1, { message: "API key is required" }),
      merchantId: z.string().min(1, { message: "Merchant ID is required" }),
    }),
  });

  // General Settings Form
  const generalForm = useForm<z.infer<typeof generalFormSchema>>({
    resolver: zodResolver(generalFormSchema),
    defaultValues: {
      platformName: "FinLend Pro",
      supportEmail: "support@finlendpro.in",
      supportPhone: "1800-123-4567",
      sessionTimeout: 30,
      timezone: "Asia/Kolkata",
      dateFormat: "dd/MM/yyyy",
      enableNotifications: true,
      enableAuditLogs: true,
    },
  });

  // Risk Parameters Form
  const riskForm = useForm<z.infer<typeof riskFormSchema>>({
    resolver: zodResolver(riskFormSchema),
    defaultValues: {
      maxLtv: 80,
      alertLtv: 75,
      criticalLtv: 80,
      interestRate: 12.5,
      processingFee: 1.5,
      penaltyRate: 3,
      drawdownMinimum: 50000,
      repaymentMinimum: 10000,
      enableAutomaticMarginCalls: true,
      enableAutomaticLienRelease: true,
    },
  });

  // Integration Settings Form
  const integrationForm = useForm<z.infer<typeof integrationFormSchema>>({
    resolver: zodResolver(integrationFormSchema),
    defaultValues: {
      cibil: {
        enabled: true,
        apiKey: process.env.CIBIL_API_KEY || "cibil_api_key_placeholder",
        baseUrl: "https://api.cibil.com/v1",
      },
      warehouse: {
        enabled: true,
        apiKey: process.env.WAREHOUSE_API_KEY || "warehouse_api_key_placeholder",
        baseUrl: "https://api.wdra.gov.in/v1",
      },
      pricing: {
        enabled: true,
        apiKey: process.env.PRICING_API_KEY || "pricing_api_key_placeholder",
        baseUrl: "https://api.commodityprice.com/v1",
        refreshInterval: 60,
      },
      payment: {
        enabled: true,
        provider: "razorpay",
        apiKey: process.env.PAYMENT_API_KEY || "payment_api_key_placeholder",
        merchantId: "MERCHANT123456",
      },
    },
  });

  // API Keys
  const apiKeys = [
    {
      name: "Credit Bureau API Key",
      key: "sk_cibil_*************abc",
      created: "2023-01-15",
      expires: "2024-01-15",
      status: "Active"
    },
    {
      name: "Commodity Pricing API Key",
      key: "sk_pricing_*************xyz",
      created: "2023-02-10",
      expires: "2024-02-10",
      status: "Active"
    },
    {
      name: "Warehouse API Key",
      key: "sk_wdra_*************def",
      created: "2023-03-05",
      expires: "2024-03-05",
      status: "Active"
    },
    {
      name: "Payment Gateway API Key",
      key: "sk_razorpay_*************ghi",
      created: "2023-04-20",
      expires: "2024-04-20",
      status: "Active"
    }
  ];

  const handleSubmitGeneralSettings = (values: z.infer<typeof generalFormSchema>) => {
    toast({
      title: "General Settings Updated",
      description: "Your general settings have been saved successfully.",
    });
    console.log(values);
  };

  const handleSubmitRiskParameters = (values: z.infer<typeof riskFormSchema>) => {
    toast({
      title: "Risk Parameters Updated",
      description: "Your risk parameters have been saved successfully.",
    });
    console.log(values);
  };

  const handleSubmitIntegrationSettings = (values: z.infer<typeof integrationFormSchema>) => {
    toast({
      title: "Integration Settings Updated",
      description: "Your integration settings have been saved successfully.",
    });
    console.log(values);
  };

  const handleGenerateApiKey = () => {
    toast({
      title: "New API Key Generated",
      description: "Your new API key has been generated successfully.",
    });
  };

  return (
    <MainLayout title="Settings">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Settings Navigation */}
        <Card className="lg:w-64">
          <CardHeader>
            <CardTitle>Settings</CardTitle>
            <CardDescription>Configure platform settings</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs
              orientation="vertical"
              value={activeTab}
              onValueChange={setActiveTab}
              className="h-full"
            >
              <TabsList className="flex flex-col items-start h-full bg-transparent border-r-0 w-full rounded-none justify-start">
                <TabsTrigger
                  value="general"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <Database className="h-4 w-4 mr-2" />
                    <span>General</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="risk"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <Percent className="h-4 w-4 mr-2" />
                    <span>Risk Parameters</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="api"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <Key className="h-4 w-4 mr-2" />
                    <span>API Keys</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="integration"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <Server className="h-4 w-4 mr-2" />
                    <span>Integrations</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="users"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    <span>User Management</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="notifications"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <Bell className="h-4 w-4 mr-2" />
                    <span>Notifications</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="security"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <Shield className="h-4 w-4 mr-2" />
                    <span>Security</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="audit"
                  className="w-full justify-start data-[state=active]:bg-neutral-100 rounded-none px-4 py-3"
                >
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 mr-2" />
                    <span>Audit Settings</span>
                  </div>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        {/* Settings Content */}
        <div className="flex-1">
          <TabsContent value="general" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>Configure basic settings for the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...generalForm}>
                  <form onSubmit={generalForm.handleSubmit(handleSubmitGeneralSettings)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={generalForm.control}
                        name="platformName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Platform Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormDescription>
                              Name displayed throughout the application.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generalForm.control}
                        name="supportEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Support Email</FormLabel>
                            <FormControl>
                              <Input {...field} type="email" />
                            </FormControl>
                            <FormDescription>
                              Contact email for customer support.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generalForm.control}
                        name="supportPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Support Phone</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormDescription>
                              Contact phone for customer support.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generalForm.control}
                        name="sessionTimeout"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Session Timeout (minutes)</FormLabel>
                            <FormControl>
                              <Input {...field} type="number" min={5} />
                            </FormControl>
                            <FormDescription>
                              Time until automatic logout due to inactivity.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generalForm.control}
                        name="timezone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Timezone</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select timezone" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                                <SelectItem value="Asia/Dubai">Asia/Dubai (GST)</SelectItem>
                                <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                                <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Timezone for all date/time displays.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generalForm.control}
                        name="dateFormat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date Format</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select date format" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="dd/MM/yyyy">DD/MM/YYYY</SelectItem>
                                <SelectItem value="MM/dd/yyyy">MM/DD/YYYY</SelectItem>
                                <SelectItem value="yyyy-MM-dd">YYYY-MM-DD</SelectItem>
                                <SelectItem value="dd-MMM-yyyy">DD-MMM-YYYY</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Format for date displays throughout the application.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">System Features</h3>
                      
                      <FormField
                        control={generalForm.control}
                        name="enableNotifications"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Enable Notifications
                              </FormLabel>
                              <FormDescription>
                                Send email and SMS notifications for important events.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generalForm.control}
                        name="enableAuditLogs"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Enable Audit Logs
                              </FormLabel>
                              <FormDescription>
                                Track all user and system actions for compliance.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <Button type="submit" className="w-full md:w-auto">
                      <Save className="h-4 w-4 mr-2" />
                      Save General Settings
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="risk" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Risk Parameters</CardTitle>
                <CardDescription>Configure risk and lending parameters</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...riskForm}>
                  <form onSubmit={riskForm.handleSubmit(handleSubmitRiskParameters)} className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">LTV Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                          control={riskForm.control}
                          name="maxLtv"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Maximum LTV (%)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={50} max={90} />
                              </FormControl>
                              <FormDescription>
                                Highest allowable loan-to-value ratio.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={riskForm.control}
                          name="alertLtv"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Alert LTV (%)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={50} max={90} />
                              </FormControl>
                              <FormDescription>
                                LTV at which monitoring alerts are triggered.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={riskForm.control}
                          name="criticalLtv"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Critical LTV (%)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={50} max={90} />
                              </FormControl>
                              <FormDescription>
                                LTV at which margin calls are issued.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Pricing Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                          control={riskForm.control}
                          name="interestRate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Default Interest Rate (%)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={1} max={30} step={0.01} />
                              </FormControl>
                              <FormDescription>
                                Base annual interest rate for loans.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={riskForm.control}
                          name="processingFee"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Processing Fee (%)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={0} max={5} step={0.01} />
                              </FormControl>
                              <FormDescription>
                                Fee charged on loan amounts.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={riskForm.control}
                          name="penaltyRate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Penalty Rate (%)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={0} max={10} step={0.01} />
                              </FormControl>
                              <FormDescription>
                                Additional rate for late payments.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Transaction Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={riskForm.control}
                          name="drawdownMinimum"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Minimum Drawdown (₹)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={1000} />
                              </FormControl>
                              <FormDescription>
                                Minimum amount for loan drawdowns.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={riskForm.control}
                          name="repaymentMinimum"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Minimum Repayment (₹)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={1000} />
                              </FormControl>
                              <FormDescription>
                                Minimum amount for loan repayments.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Automation Settings</h3>
                      
                      <FormField
                        control={riskForm.control}
                        name="enableAutomaticMarginCalls"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Enable Automatic Margin Calls
                              </FormLabel>
                              <FormDescription>
                                Automatically issue margin calls when LTV exceeds critical level.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={riskForm.control}
                        name="enableAutomaticLienRelease"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Enable Automatic Lien Release
                              </FormLabel>
                              <FormDescription>
                                Automatically release liens when loans are fully repaid.
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <Button type="submit" className="w-full md:w-auto">
                      <Save className="h-4 w-4 mr-2" />
                      Save Risk Parameters
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="api" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>Manage your API keys for external integrations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <div>
                    <h3 className="text-lg font-medium">Your API Keys</h3>
                    <p className="text-sm text-neutral-500">
                      Keep your API keys secure. They are displayed in masked form for security.
                    </p>
                  </div>
                  <Button onClick={handleGenerateApiKey}>
                    <Key className="h-4 w-4 mr-2" />
                    Generate New API Key
                  </Button>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>API Key Name</TableHead>
                      <TableHead>Key</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {apiKeys.map((key, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{key.name}</TableCell>
                        <TableCell className="font-mono text-sm">{key.key}</TableCell>
                        <TableCell>{key.created}</TableCell>
                        <TableCell>{key.expires}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800">
                            {key.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm">
                              <RotateCw className="h-4 w-4 mr-2" />
                              Rotate
                            </Button>
                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                              Revoke
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                <div className="mt-6 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                  <h4 className="text-sm font-semibold mb-2">API Usage Guidelines</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start">
                      <span className="material-icons text-primary-600 mr-2 text-sm">info</span>
                      <span>API keys should be kept confidential and never shared publicly.</span>
                    </li>
                    <li className="flex items-start">
                      <span className="material-icons text-primary-600 mr-2 text-sm">info</span>
                      <span>Use different API keys for production and testing environments.</span>
                    </li>
                    <li className="flex items-start">
                      <span className="material-icons text-primary-600 mr-2 text-sm">info</span>
                      <span>Rotate your API keys regularly for enhanced security.</span>
                    </li>
                    <li className="flex items-start">
                      <span className="material-icons text-primary-600 mr-2 text-sm">info</span>
                      <span>API rate limits: 100 requests/minute, 10,000 requests/day.</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="integration" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Integration Settings</CardTitle>
                <CardDescription>Configure third-party service integrations</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...integrationForm}>
                  <form onSubmit={integrationForm.handleSubmit(handleSubmitIntegrationSettings)} className="space-y-8">
                    {/* Credit Bureau Integration */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Credit Bureau Integration</h3>
                        <FormField
                          control={integrationForm.control}
                          name="cibil.enabled"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={integrationForm.control}
                          name="cibil.apiKey"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Key</FormLabel>
                              <FormControl>
                                <Input {...field} type="password" />
                              </FormControl>
                              <FormDescription>
                                CIBIL/CRIF API key for credit information.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={integrationForm.control}
                          name="cibil.baseUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Base URL</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormDescription>
                                Base URL for credit bureau API calls.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <Separator />
                    
                    {/* Warehouse Integration */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Warehouse Integration</h3>
                        <FormField
                          control={integrationForm.control}
                          name="warehouse.enabled"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={integrationForm.control}
                          name="warehouse.apiKey"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Key</FormLabel>
                              <FormControl>
                                <Input {...field} type="password" />
                              </FormControl>
                              <FormDescription>
                                WDRA/warehouse partner API key.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={integrationForm.control}
                          name="warehouse.baseUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Base URL</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormDescription>
                                Base URL for warehouse API calls.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <Separator />
                    
                    {/* Pricing Engine Integration */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Pricing Engine Integration</h3>
                        <FormField
                          control={integrationForm.control}
                          name="pricing.enabled"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                          control={integrationForm.control}
                          name="pricing.apiKey"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Key</FormLabel>
                              <FormControl>
                                <Input {...field} type="password" />
                              </FormControl>
                              <FormDescription>
                                Commodity pricing API key.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={integrationForm.control}
                          name="pricing.baseUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Base URL</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormDescription>
                                Base URL for pricing API calls.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={integrationForm.control}
                          name="pricing.refreshInterval"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Refresh Interval (minutes)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" min={15} max={1440} />
                              </FormControl>
                              <FormDescription>
                                How often to refresh prices.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <Separator />
                    
                    {/* Payment Gateway Integration */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Payment Gateway Integration</h3>
                        <FormField
                          control={integrationForm.control}
                          name="payment.enabled"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={integrationForm.control}
                          name="payment.provider"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Payment Provider</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select payment provider" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="razorpay">Razorpay</SelectItem>
                                  <SelectItem value="cashfree">Cashfree</SelectItem>
                                  <SelectItem value="paytm">Paytm</SelectItem>
                                  <SelectItem value="setu">Setu</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Choose your payment gateway provider.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={integrationForm.control}
                          name="payment.apiKey"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Key</FormLabel>
                              <FormControl>
                                <Input {...field} type="password" />
                              </FormControl>
                              <FormDescription>
                                Payment gateway API key.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={integrationForm.control}
                          name="payment.merchantId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Merchant ID</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormDescription>
                                Your merchant identifier.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <Button type="submit" className="w-full md:w-auto">
                      <Save className="h-4 w-4 mr-2" />
                      Save Integration Settings
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="users" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage system users and permissions</CardDescription>
              </CardHeader>
              <CardContent className="py-8">
                <div className="flex items-center justify-center p-8">
                  <div className="text-center">
                    <Users className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">User Management</h3>
                    <p className="text-sm text-neutral-500 mb-4 max-w-md">
                      This section allows you to manage users, roles, and permissions. 
                      It will be implemented in a future update.
                    </p>
                    <Button variant="outline">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me When Available
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="notifications" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>Configure notification preferences</CardDescription>
              </CardHeader>
              <CardContent className="py-8">
                <div className="flex items-center justify-center p-8">
                  <div className="text-center">
                    <Bell className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Notification Settings</h3>
                    <p className="text-sm text-neutral-500 mb-4 max-w-md">
                      This section allows you to configure notification settings and preferences.
                      It will be implemented in a future update.
                    </p>
                    <Button variant="outline">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me When Available
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="security" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Configure platform security settings</CardDescription>
              </CardHeader>
              <CardContent className="py-8">
                <div className="flex items-center justify-center p-8">
                  <div className="text-center">
                    <Shield className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Security Settings</h3>
                    <p className="text-sm text-neutral-500 mb-4 max-w-md">
                      This section allows you to configure security policies, password requirements,
                      and authentication methods. It will be implemented in a future update.
                    </p>
                    <Button variant="outline">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me When Available
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="audit" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Audit Settings</CardTitle>
                <CardDescription>Configure audit log retention and policies</CardDescription>
              </CardHeader>
              <CardContent className="py-8">
                <div className="flex items-center justify-center p-8">
                  <div className="text-center">
                    <FileText className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Audit Settings</h3>
                    <p className="text-sm text-neutral-500 mb-4 max-w-md">
                      This section allows you to configure audit log retention policies and
                      export schedules. It will be implemented in a future update.
                    </p>
                    <Button variant="outline">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me When Available
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </div>
    </MainLayout>
  );
};

export default Settings;
