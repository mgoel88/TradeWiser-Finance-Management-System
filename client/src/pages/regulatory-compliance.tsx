import React, { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronRight,
  Download,
  FileText,
  Filter,
  Loader2,
  Search,
  UploadCloud,
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
  FileCheck,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Define PSL (Priority Sector Lending) categories
const PSL_CATEGORIES = [
  { value: "agriculture", label: "Agriculture" },
  { value: "msme", label: "Micro, Small and Medium Enterprises" },
  { value: "export", label: "Export Credit" },
  { value: "education", label: "Education" },
  { value: "housing", label: "Housing" },
  { value: "social", label: "Social Infrastructure" },
  { value: "renewable", label: "Renewable Energy" },
  { value: "others", label: "Others" },
  { value: "not_applicable", label: "Not Applicable" },
];

// Define PSL sub-categories based on main category
const PSL_SUB_CATEGORIES = {
  agriculture: [
    { value: "crop_loan", label: "Crop Loan" },
    { value: "farm_machinery", label: "Farm Machinery" },
    { value: "land_development", label: "Land Development" },
    { value: "irrigation", label: "Irrigation" },
    { value: "warehousing", label: "Agricultural Warehousing" },
    { value: "processing", label: "Agricultural Processing" },
    { value: "allied_activities", label: "Allied Activities" },
  ],
  msme: [
    { value: "micro_manufacturing", label: "Micro Manufacturing" },
    { value: "micro_service", label: "Micro Service" },
    { value: "small_manufacturing", label: "Small Manufacturing" },
    { value: "small_service", label: "Small Service" },
    { value: "medium_manufacturing", label: "Medium Manufacturing" },
    { value: "medium_service", label: "Medium Service" },
  ],
  export: [
    { value: "pre_shipment", label: "Pre-shipment Credit" },
    { value: "post_shipment", label: "Post-shipment Credit" },
  ],
  education: [
    { value: "vocational", label: "Vocational Courses" },
    { value: "higher_education", label: "Higher Education" },
  ],
  housing: [
    { value: "affordable", label: "Affordable Housing" },
    { value: "rural_housing", label: "Rural Housing" },
  ],
  social: [
    { value: "healthcare", label: "Healthcare" },
    { value: "drinking_water", label: "Drinking Water" },
    { value: "sanitation", label: "Sanitation" },
  ],
  renewable: [
    { value: "solar", label: "Solar Energy" },
    { value: "wind", label: "Wind Energy" },
    { value: "biomass", label: "Biomass Energy" },
  ],
  others: [
    { value: "weaker_sections", label: "Weaker Sections" },
    { value: "other_psl", label: "Other Priority Sectors" },
  ],
  not_applicable: [
    { value: "not_applicable", label: "Not Applicable" },
  ],
};

// Define sample regulatory report types
const REGULATORY_REPORT_TYPES = [
  { value: "psl_quarterly", label: "PSL Quarterly Return" },
  { value: "rbi_statutory", label: "RBI Statutory Returns" },
  { value: "npa_classification", label: "NPA Classification Report" },
  { value: "exposure_limits", label: "Exposure Limits Report" },
  { value: "aml_cft", label: "AML/CFT Report" },
  { value: "risk_management", label: "Risk Management Report" },
  { value: "capital_adequacy", label: "Capital Adequacy Report" },
];

// Define the schema for PSL classification form
const pslFormSchema = z.object({
  loanId: z.number({
    required_error: "Loan ID is required",
  }),
  isPSL: z.boolean().default(false),
  pslCategory: z.string().optional().nullable(),
  pslSubCategory: z.string().optional().nullable(),
  certificationNotes: z.string().optional(),
});

// Define the schema for regulatory reporting form
const regulatoryReportFormSchema = z.object({
  reportType: z.string({
    required_error: "Report type is required",
  }),
  reportPeriod: z.string({
    required_error: "Report period is required",
  }),
  description: z.string().min(10, "Description must be at least 10 characters"),
  includeClosedLoans: z.boolean().default(false),
  includeDefaultedLoans: z.boolean().default(false),
  cutoffDate: z.string({
    required_error: "Cutoff date is required",
  }),
});

export default function RegulatoryCompliancePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State for the currently selected loan
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  
  // State for PSL classification dialog
  const [pslDialogOpen, setPslDialogOpen] = useState(false);
  
  // State for regulatory report dialog
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  
  // State for report generation status
  const [generatingReport, setGeneratingReport] = useState(false);
  const [generatedReportId, setGeneratedReportId] = useState<string | null>(null);
  
  // Fetch loans for PSL classification
  const { data: loans, isLoading: loansLoading } = useQuery({
    queryKey: ["/api/loans"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/loans");
      const data = await response.json();
      return data;
    },
  });
  
  // Fetch generated reports
  const { data: reports, isLoading: reportsLoading, refetch: refetchReports } = useQuery({
    queryKey: ["/api/regulatory-reports"],
    queryFn: async () => {
      // In a real application, this would fetch from the server
      // For now, just return some sample data
      return [
        {
          id: "REP-2023-001",
          reportType: "PSL Quarterly Return",
          reportPeriod: "Q2 2023",
          generatedAt: "2023-07-05T10:30:00Z",
          generatedBy: "Admin User",
          status: "completed",
          downloadUrl: "#",
          submissionStatus: "submitted",
          submittedAt: "2023-07-06T14:15:00Z",
        },
        {
          id: "REP-2023-002",
          reportType: "Risk Management Report",
          reportPeriod: "June 2023",
          generatedAt: "2023-07-10T09:45:00Z",
          generatedBy: "Admin User",
          status: "completed",
          downloadUrl: "#",
          submissionStatus: "pending",
          submittedAt: null,
        },
        {
          id: "REP-2023-003",
          reportType: "NPA Classification Report",
          reportPeriod: "Q2 2023",
          generatedAt: "2023-07-15T11:20:00Z",
          generatedBy: "Admin User",
          status: "completed",
          downloadUrl: "#",
          submissionStatus: "submitted",
          submittedAt: "2023-07-16T16:30:00Z",
        },
      ];
    },
  });
  
  // PSL classification mutation
  const pslMutation = useMutation({
    mutationFn: async (values: z.infer<typeof pslFormSchema>) => {
      // In a real application, this would send data to the server
      // For now, just simulate a success response
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "PSL Classification Updated",
        description: `Loan ${selectedLoan?.loanNumber} has been ${selectedLoan?.isPSL ? 'classified as PSL' : 'marked as non-PSL'}.`,
      });
      setPslDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
    },
    onError: (error: any) => {
      toast({
        title: "Classification Failed",
        description: error.message || "An error occurred while updating PSL classification.",
        variant: "destructive",
      });
    },
  });
  
  // Report generation mutation
  const reportMutation = useMutation({
    mutationFn: async (values: z.infer<typeof regulatoryReportFormSchema>) => {
      // In a real application, this would send data to the server
      // For now, just simulate a success response
      setGeneratingReport(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      setGeneratingReport(false);
      
      const reportId = `REP-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      setGeneratedReportId(reportId);
      
      return { 
        success: true,
        reportId,
        reportType: values.reportType,
        reportPeriod: values.reportPeriod,
      };
    },
    onSuccess: (data) => {
      toast({
        title: "Report Generated Successfully",
        description: `Report ${data.reportId} (${data.reportType} - ${data.reportPeriod}) has been generated.`,
      });
      refetchReports();
    },
    onError: (error: any) => {
      toast({
        title: "Report Generation Failed",
        description: error.message || "An error occurred while generating the report.",
        variant: "destructive",
      });
    },
  });
  
  // Setup PSL form
  const pslForm = useForm<z.infer<typeof pslFormSchema>>({
    resolver: zodResolver(pslFormSchema),
    defaultValues: {
      loanId: 0,
      isPSL: false,
      pslCategory: null,
      pslSubCategory: null,
      certificationNotes: "",
    },
  });
  
  // Setup regulatory report form
  const reportForm = useForm<z.infer<typeof regulatoryReportFormSchema>>({
    resolver: zodResolver(regulatoryReportFormSchema),
    defaultValues: {
      reportType: "",
      reportPeriod: "",
      description: "",
      includeClosedLoans: false,
      includeDefaultedLoans: false,
      cutoffDate: new Date().toISOString().split('T')[0],
    },
  });
  
  // Handle PSL form submission
  const onPslSubmit = (values: z.infer<typeof pslFormSchema>) => {
    pslMutation.mutate(values);
  };
  
  // Handle regulatory report form submission
  const onReportSubmit = (values: z.infer<typeof regulatoryReportFormSchema>) => {
    reportMutation.mutate(values);
  };
  
  // Function to open PSL classification dialog for a loan
  const openPslDialog = (loan: any) => {
    setSelectedLoan(loan);
    pslForm.reset({
      loanId: loan.id,
      isPSL: loan.isPSL || false,
      pslCategory: loan.pslCategory || null,
      pslSubCategory: loan.pslSubCategory || null,
      certificationNotes: loan.pslCertificationNotes || "",
    });
    setPslDialogOpen(true);
  };
  
  // Function to handle PSL category change
  const handlePslCategoryChange = (value: string | null) => {
    pslForm.setValue("pslCategory", value);
    // Reset sub-category when main category changes
    pslForm.setValue("pslSubCategory", null);
  };
  
  // Function to submit report to regulator
  const submitReportToRegulator = (reportId: string) => {
    // In a real application, this would send data to the server
    toast({
      title: "Report Submitted",
      description: `Report ${reportId} has been successfully submitted to the regulator.`,
    });
    refetchReports();
  };
  
  // Sample loan data for development purposes
  const sampleLoans = [
    {
      id: 1,
      loanNumber: "LN-2023-0456",
      borrowerName: "GreenAgro Farms",
      loanType: "od",
      sanctionedAmount: 500000,
      disbursedAmount: 500000,
      outstandingAmount: 450000,
      interestRate: 12.5,
      status: "active",
      sanctionDate: "2023-05-15",
      isPSL: true,
      pslCategory: "agriculture",
      pslSubCategory: "crop_loan",
      pslCertificationDate: "2023-05-20",
      commodityName: "Wheat",
      warehouseReceiptNumbers: ["WR-3456", "WR-3457"]
    },
    {
      id: 2,
      loanNumber: "LN-2023-0457",
      borrowerName: "TechServe MSME",
      loanType: "term_loan",
      sanctionedAmount: 1000000,
      disbursedAmount: 1000000,
      outstandingAmount: 850000,
      interestRate: 13.0,
      status: "active",
      sanctionDate: "2023-04-10",
      isPSL: true,
      pslCategory: "msme",
      pslSubCategory: "small_service",
      pslCertificationDate: "2023-04-15",
      commodityName: "Not Applicable",
      warehouseReceiptNumbers: []
    },
    {
      id: 3,
      loanNumber: "LN-2023-0458",
      borrowerName: "Luxury Imports Ltd",
      loanType: "term_loan",
      sanctionedAmount: 2000000,
      disbursedAmount: 2000000,
      outstandingAmount: 1800000,
      interestRate: 14.0,
      status: "active",
      sanctionDate: "2023-06-05",
      isPSL: false,
      pslCategory: null,
      pslSubCategory: null,
      pslCertificationDate: null,
      commodityName: "Not Applicable",
      warehouseReceiptNumbers: []
    },
    {
      id: 4,
      loanNumber: "LN-2023-0459",
      borrowerName: "EduTrust Foundation",
      loanType: "term_loan",
      sanctionedAmount: 750000,
      disbursedAmount: 750000,
      outstandingAmount: 700000,
      interestRate: 11.5,
      status: "active",
      sanctionDate: "2023-03-20",
      isPSL: true,
      pslCategory: "education",
      pslSubCategory: "vocational",
      pslCertificationDate: "2023-03-25",
      commodityName: "Not Applicable",
      warehouseReceiptNumbers: []
    },
    {
      id: 5,
      loanNumber: "LN-2023-0460",
      borrowerName: "SolarWatt Energy",
      loanType: "term_loan",
      sanctionedAmount: 1500000,
      disbursedAmount: 1500000,
      outstandingAmount: 1450000,
      interestRate: 12.0,
      status: "active",
      sanctionDate: "2023-02-15",
      isPSL: true,
      pslCategory: "renewable",
      pslSubCategory: "solar",
      pslCertificationDate: "2023-02-20",
      commodityName: "Not Applicable",
      warehouseReceiptNumbers: []
    }
  ];
  
  // Helper function to format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  // Helper function to format date
  const formatDateStr = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, 'dd MMM yyyy');
    } catch (error) {
      return dateStr;
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Regulatory Compliance</h1>
          <p className="text-muted-foreground mt-1">
            Manage RBI Priority Sector Lending classifications and generate regulatory reports
          </p>
        </div>
        <Button onClick={() => setReportDialogOpen(true)}>
          <FileText className="h-4 w-4 mr-2" />
          Generate Regulatory Report
        </Button>
      </div>
      
      <Tabs defaultValue="psl" className="mb-6">
        <TabsList className="mb-4">
          <TabsTrigger value="psl">PSL Classification</TabsTrigger>
          <TabsTrigger value="reports">Regulatory Reports</TabsTrigger>
        </TabsList>
        
        <TabsContent value="psl">
          <Card>
            <CardHeader>
              <CardTitle>Priority Sector Lending (PSL) Classifications</CardTitle>
              <CardDescription>
                View and manage PSL classifications for all loans. Properly classifying loans helps meet RBI's PSL targets.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by loan number or borrower name..."
                    className="pl-9"
                  />
                </div>
                <div className="flex items-center">
                  <Button variant="outline" size="sm" className="gap-1">
                    <Filter className="h-4 w-4" />
                    Filter
                  </Button>
                </div>
              </div>
              
              {loansLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Loading loans...</span>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Loan Number</TableHead>
                      <TableHead>Borrower</TableHead>
                      <TableHead>Loan Type</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>PSL Status</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Sub-Category</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sampleLoans.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell className="font-medium">{loan.loanNumber}</TableCell>
                        <TableCell>{loan.borrowerName}</TableCell>
                        <TableCell className="capitalize">
                          {loan.loanType === 'od' ? 'Overdraft' : 'Term Loan'}
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(loan.sanctionedAmount)}</TableCell>
                        <TableCell>
                          {loan.isPSL ? (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              PSL
                            </Badge>
                          ) : (
                            <Badge variant="outline">
                              <XCircle className="h-3 w-3 mr-1" />
                              Non-PSL
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {loan.pslCategory ? (
                            PSL_CATEGORIES.find(c => c.value === loan.pslCategory)?.label || loan.pslCategory
                          ) : (
                            <span className="text-muted-foreground text-sm">Not classified</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {loan.pslSubCategory && loan.pslCategory ? (
                            PSL_SUB_CATEGORIES[loan.pslCategory as keyof typeof PSL_SUB_CATEGORIES]?.find(
                              sc => sc.value === loan.pslSubCategory
                            )?.label || loan.pslSubCategory
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openPslDialog(loan)}
                          >
                            Update Classification
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Regulatory Reports</CardTitle>
              <CardDescription>
                Generate and submit regulatory reports to RBI and other regulatory bodies. Track submission status and history.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search reports..."
                      className="pl-9 w-64"
                    />
                  </div>
                </div>
                <Button onClick={() => setReportDialogOpen(true)}>
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>
              
              {reportsLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Loading reports...</span>
                </div>
              ) : reports && reports.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Report ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Generated On</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{report.id}</TableCell>
                        <TableCell>{report.reportType}</TableCell>
                        <TableCell>{report.reportPeriod}</TableCell>
                        <TableCell>{formatDateStr(report.generatedAt)}</TableCell>
                        <TableCell>
                          {report.submissionStatus === 'submitted' ? (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Submitted
                            </Badge>
                          ) : (
                            <Badge variant="outline">
                              <Clock className="h-3 w-3 mr-1" />
                              Pending Submission
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" className="gap-1">
                              <Download className="h-3 w-3" />
                              Download
                            </Button>
                            {report.submissionStatus !== 'submitted' && (
                              <Button 
                                size="sm" 
                                className="gap-1"
                                onClick={() => submitReportToRegulator(report.id)}
                              >
                                <UploadCloud className="h-3 w-3" />
                                Submit
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No reports generated yet</h3>
                  <p className="text-muted-foreground mb-4 max-w-md">
                    Generate your first regulatory report to track and manage your compliance requirements.
                  </p>
                  <Button onClick={() => setReportDialogOpen(true)}>
                    Generate Report
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* PSL Classification Dialog */}
      <Dialog open={pslDialogOpen} onOpenChange={setPslDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Update PSL Classification</DialogTitle>
            <DialogDescription>
              {selectedLoan && (
                <div>
                  <p>Loan: <span className="font-medium">{selectedLoan.loanNumber}</span></p>
                  <p>Borrower: <span className="font-medium">{selectedLoan.borrowerName}</span></p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...pslForm}>
            <form onSubmit={pslForm.handleSubmit(onPslSubmit)} className="space-y-4">
              <FormField
                control={pslForm.control}
                name="isPSL"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Qualify as Priority Sector Lending (PSL)
                      </FormLabel>
                      <FormDescription>
                        Mark this loan as eligible for Priority Sector Lending as per RBI guidelines
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              
              {pslForm.watch("isPSL") && (
                <>
                  <FormField
                    control={pslForm.control}
                    name="pslCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PSL Category</FormLabel>
                        <Select
                          value={field.value || ""}
                          onValueChange={(value) => handlePslCategoryChange(value)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {PSL_CATEGORIES.map((category) => (
                              <SelectItem key={category.value} value={category.value}>
                                {category.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Select the main category under which this loan qualifies for PSL
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {pslForm.watch("pslCategory") && pslForm.watch("pslCategory") !== "not_applicable" && (
                    <FormField
                      control={pslForm.control}
                      name="pslSubCategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>PSL Sub-Category</FormLabel>
                          <Select
                            value={field.value || ""}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a sub-category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {PSL_SUB_CATEGORIES[pslForm.watch("pslCategory") as keyof typeof PSL_SUB_CATEGORIES]?.map((subCategory) => (
                                <SelectItem key={subCategory.value} value={subCategory.value}>
                                  {subCategory.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Select the specific sub-category for more granular classification
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  
                  <FormField
                    control={pslForm.control}
                    name="certificationNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Certification Notes</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter notes about PSL eligibility verification..."
                            className="resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Add notes documenting the verification process and supporting evidence
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setPslDialogOpen(false)} type="button">
                  Cancel
                </Button>
                <Button type="submit" disabled={pslMutation.isPending}>
                  {pslMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Classification
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Regulatory Report Dialog */}
      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Generate Regulatory Report</DialogTitle>
            <DialogDescription>
              Create a regulatory report for submission to RBI or other regulatory bodies.
            </DialogDescription>
          </DialogHeader>
          
          {generatingReport ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
              <h3 className="text-lg font-medium mb-2">Generating Report</h3>
              <p className="text-muted-foreground text-center max-w-md">
                Please wait while we generate your regulatory report. This may take a few moments...
              </p>
            </div>
          ) : generatedReportId ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium mb-2">Report Generated Successfully</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Your report has been generated and is ready for review and submission.
              </p>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => {
                  setReportDialogOpen(false);
                  setGeneratedReportId(null);
                }}>
                  Close
                </Button>
                <Button onClick={() => {
                  submitReportToRegulator(generatedReportId);
                  setReportDialogOpen(false);
                  setGeneratedReportId(null);
                }}>
                  Submit to Regulator
                </Button>
              </div>
            </div>
          ) : (
            <Form {...reportForm}>
              <form onSubmit={reportForm.handleSubmit(onReportSubmit)} className="space-y-4">
                <FormField
                  control={reportForm.control}
                  name="reportType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select report type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {REGULATORY_REPORT_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={reportForm.control}
                  name="reportPeriod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reporting Period</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select period" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="q1_2023">Q1 2023 (Jan-Mar)</SelectItem>
                          <SelectItem value="q2_2023">Q2 2023 (Apr-Jun)</SelectItem>
                          <SelectItem value="q3_2023">Q3 2023 (Jul-Sep)</SelectItem>
                          <SelectItem value="q4_2023">Q4 2023 (Oct-Dec)</SelectItem>
                          <SelectItem value="apr_2023">April 2023</SelectItem>
                          <SelectItem value="may_2023">May 2023</SelectItem>
                          <SelectItem value="jun_2023">June 2023</SelectItem>
                          <SelectItem value="jul_2023">July 2023</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={reportForm.control}
                  name="cutoffDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cutoff Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormDescription>
                        Data will be captured as of end of day on this date
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={reportForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter report description..."
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex flex-col gap-2">
                  <FormField
                    control={reportForm.control}
                    name="includeClosedLoans"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>
                            Include Closed Loans
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={reportForm.control}
                    name="includeDefaultedLoans"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>
                            Include Defaulted Loans
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setReportDialogOpen(false)} type="button">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={reportMutation.isPending}>
                    {reportMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Generate Report
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}