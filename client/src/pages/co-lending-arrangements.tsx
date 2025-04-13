import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import MainLayout from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Edit2, Search, RefreshCcw, ExternalLink, ArrowLeft } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

// Define the form schema for co-lending arrangements
const coLendingArrangementSchema = z.object({
  partnerId: z.coerce.number().min(1, { message: "Partner is required." }),
  arrangementType: z.string().min(1, { message: "Arrangement type is required." }),
  ourSharePercentage: z.coerce.number().min(1).max(99, { message: "Our share percentage must be between 1 and 99." }),
  partnerSharePercentage: z.coerce.number().min(1).max(99, { message: "Partner share percentage must be between 1 and 99." }),
  interestRateSpread: z.coerce.number().min(0, { message: "Interest rate spread must be a positive number." }),
  feeDistribution: z.string().optional(),
  startDate: z.string().min(1, { message: "Start date is required." }),
  endDate: z.string().optional(),
  maxExposure: z.coerce.number().min(0, { message: "Max exposure must be a positive number." }),
  status: z.string().default("active"),
});

type LendingPartner = {
  id: number;
  name: string;
  partnerType: string;
  code: string;
  status: string;
};

type CoLendingArrangement = {
  id: number;
  partnerId: number;
  partnerName?: string;
  arrangementType: string;
  ourSharePercentage: number;
  partnerSharePercentage: number;
  interestRateSpread: number;
  feeDistribution?: any;
  startDate: string;
  endDate?: string;
  maxExposure: number;
  remainingExposure: number;
  status: string;
  createdAt: string;
  createdBy: number;
};

type CoLendingArrangementFormValues = z.infer<typeof coLendingArrangementSchema>;

const CoLendingArrangements = () => {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentArrangement, setCurrentArrangement] = useState<CoLendingArrangement | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);

  // Extract partnerId from URL if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const partnerId = params.get("partnerId");
    if (partnerId) {
      setSelectedPartnerId(parseInt(partnerId));
    }
  }, []);

  // Fetch lending partners
  const { data: partners = [] } = useQuery<LendingPartner[]>({
    queryKey: ["/api/lending-partners"],
  });

  // Fetch co-lending arrangements
  const { data: arrangements = [], isLoading, isError, refetch } = useQuery<CoLendingArrangement[]>({
    queryKey: ["/api/co-lending-arrangements"],
  });

  // Create co-lending arrangement mutation
  const createMutation = useMutation({
    mutationFn: async (data: CoLendingArrangementFormValues) => {
      // Format the fee distribution data as JSON
      const formattedData = {
        ...data,
        feeDistribution: data.feeDistribution ? JSON.parse(data.feeDistribution) : undefined,
      };

      const res = await apiRequest("POST", "/api/co-lending-arrangements", formattedData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Co-lending arrangement created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/co-lending-arrangements"] });
      setIsCreateDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update co-lending arrangement mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<CoLendingArrangementFormValues> }) => {
      // Format the fee distribution data as JSON
      const formattedData = {
        ...data,
        feeDistribution: data.feeDistribution ? JSON.parse(data.feeDistribution) : undefined,
      };

      const res = await apiRequest("PATCH", `/api/co-lending-arrangements/${id}`, formattedData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Co-lending arrangement updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/co-lending-arrangements"] });
      setIsEditDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Form for creating arrangements
  const createForm = useForm<CoLendingArrangementFormValues>({
    resolver: zodResolver(coLendingArrangementSchema),
    defaultValues: {
      partnerId: selectedPartnerId || 0,
      arrangementType: "",
      ourSharePercentage: 80,
      partnerSharePercentage: 20,
      interestRateSpread: 0.5,
      feeDistribution: JSON.stringify({
        origination_fee_our_share: 0.8,
        origination_fee_partner_share: 0.2,
        processing_fee_our_share: 0.8,
        processing_fee_partner_share: 0.2,
      }, null, 2),
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split("T")[0],
      maxExposure: 10000000,
      status: "active",
    },
  });

  // Form for editing arrangements
  const editForm = useForm<CoLendingArrangementFormValues>({
    resolver: zodResolver(coLendingArrangementSchema),
    defaultValues: {
      partnerId: 0,
      arrangementType: "",
      ourSharePercentage: 0,
      partnerSharePercentage: 0,
      interestRateSpread: 0,
      feeDistribution: "",
      startDate: "",
      endDate: "",
      maxExposure: 0,
      status: "active",
    },
  });

  // Validate share percentages add up to 100%
  useEffect(() => {
    const subscription = createForm.watch((value, { name }) => {
      if (name === "ourSharePercentage" && value.partnerSharePercentage) {
        const total = Number(value.ourSharePercentage) + Number(value.partnerSharePercentage);
        if (total !== 100) {
          createForm.setValue("partnerSharePercentage", 100 - Number(value.ourSharePercentage));
        }
      } else if (name === "partnerSharePercentage" && value.ourSharePercentage) {
        const total = Number(value.ourSharePercentage) + Number(value.partnerSharePercentage);
        if (total !== 100) {
          createForm.setValue("ourSharePercentage", 100 - Number(value.partnerSharePercentage));
        }
      }
    });

    const editSubscription = editForm.watch((value, { name }) => {
      if (name === "ourSharePercentage" && value.partnerSharePercentage) {
        const total = Number(value.ourSharePercentage) + Number(value.partnerSharePercentage);
        if (total !== 100) {
          editForm.setValue("partnerSharePercentage", 100 - Number(value.ourSharePercentage));
        }
      } else if (name === "partnerSharePercentage" && value.ourSharePercentage) {
        const total = Number(value.ourSharePercentage) + Number(value.partnerSharePercentage);
        if (total !== 100) {
          editForm.setValue("ourSharePercentage", 100 - Number(value.partnerSharePercentage));
        }
      }
    });

    return () => {
      subscription.unsubscribe();
      editSubscription.unsubscribe();
    };
  }, [createForm, editForm]);

  const handleCreateSubmit = (data: CoLendingArrangementFormValues) => {
    createMutation.mutate(data);
  };

  const handleEditSubmit = (data: CoLendingArrangementFormValues) => {
    if (currentArrangement) {
      updateMutation.mutate({ id: currentArrangement.id, data });
    }
  };

  const handleEditArrangement = (arrangement: CoLendingArrangement) => {
    setCurrentArrangement(arrangement);
    
    // Reset form with arrangement values
    editForm.reset({
      partnerId: arrangement.partnerId,
      arrangementType: arrangement.arrangementType,
      ourSharePercentage: arrangement.ourSharePercentage,
      partnerSharePercentage: arrangement.partnerSharePercentage,
      interestRateSpread: arrangement.interestRateSpread,
      feeDistribution: arrangement.feeDistribution ? JSON.stringify(arrangement.feeDistribution, null, 2) : undefined,
      startDate: new Date(arrangement.startDate).toISOString().split("T")[0],
      endDate: arrangement.endDate ? new Date(arrangement.endDate).toISOString().split("T")[0] : undefined,
      maxExposure: arrangement.maxExposure,
      status: arrangement.status,
    });
    
    setIsEditDialogOpen(true);
  };

  // Filter arrangements based on search term and selected partner
  const filteredArrangements = arrangements
    .filter(arrangement => 
      selectedPartnerId ? arrangement.partnerId === selectedPartnerId : true
    )
    .filter(arrangement => {
      const partnerName = partners.find(p => p.id === arrangement.partnerId)?.name || "";
      return (
        partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        arrangement.arrangementType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        arrangement.status.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
    .map(arrangement => ({
      ...arrangement,
      partnerName: partners.find(p => p.id === arrangement.partnerId)?.name
    }));

  return (
    <MainLayout title="Co-Lending Arrangements">
      <div className="px-6 py-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            {selectedPartnerId ? (
              <div className="flex flex-col">
                <div className="flex items-center mb-1">
                  <Button 
                    variant="ghost" 
                    className="p-0 mr-2 hover:bg-transparent" 
                    onClick={() => {
                      setSelectedPartnerId(null);
                      setLocation("/co-lending-arrangements");
                    }}
                  >
                    <ArrowLeft size={16} className="mr-1" />
                  </Button>
                  <h1 className="text-2xl font-bold">
                    Co-Lending Arrangements with {partners.find(p => p.id === selectedPartnerId)?.name}
                  </h1>
                </div>
                <p className="text-muted-foreground ml-8">
                  Manage co-lending arrangements with this partner
                </p>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold">Co-Lending Arrangements</h1>
                <p className="text-muted-foreground">
                  Manage co-lending partnerships and participation ratios
                </p>
              </>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCcw size={16} />
              Refresh
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus size={16} />
                  New Arrangement
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Co-Lending Arrangement</DialogTitle>
                  <DialogDescription>
                    Set up a new co-lending arrangement with a partner.
                  </DialogDescription>
                </DialogHeader>
                <Form {...createForm}>
                  <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="partnerId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Lending Partner</FormLabel>
                            <Select
                              onValueChange={(value) => field.onChange(parseInt(value))}
                              defaultValue={field.value.toString()}
                              value={field.value.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select partner" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {partners
                                  .filter(partner => partner.status === "active")
                                  .map(partner => (
                                    <SelectItem 
                                      key={partner.id} 
                                      value={partner.id.toString()}
                                    >
                                      {partner.name} ({partner.code})
                                    </SelectItem>
                                  ))
                                }
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="arrangementType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Arrangement Type</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="80-20">80-20 Model</SelectItem>
                                <SelectItem value="70-30">70-30 Model</SelectItem>
                                <SelectItem value="50-50">50-50 Model</SelectItem>
                                <SelectItem value="custom">Custom</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="ourSharePercentage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Our Share (%)</FormLabel>
                            <FormControl>
                              <Input type="number" min="1" max="99" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="partnerSharePercentage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Partner Share (%)</FormLabel>
                            <FormControl>
                              <Input type="number" min="1" max="99" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="interestRateSpread"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Interest Rate Spread (%)</FormLabel>
                            <FormControl>
                              <Input type="number" min="0" max="10" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="maxExposure"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Maximum Exposure (₹)</FormLabel>
                            <FormControl>
                              <Input type="number" min="0" step="1000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="startDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Start Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="endDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>End Date (Optional)</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={createForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="feeDistribution"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fee Distribution (JSON)</FormLabel>
                          <FormControl>
                            <textarea
                              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsCreateDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createMutation.isPending}>
                        {createMutation.isPending ? "Saving..." : "Create Arrangement"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by partner or type"
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {!selectedPartnerId && (
            <div className="max-w-xs">
              <Select
                onValueChange={(value) => setSelectedPartnerId(value === "all" ? null : parseInt(value))}
                defaultValue="all"
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Partners" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Partners</SelectItem>
                  {partners.map(partner => (
                    <SelectItem key={partner.id} value={partner.id.toString()}>
                      {partner.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  {!selectedPartnerId && <TableHead>Partner</TableHead>}
                  <TableHead>Type</TableHead>
                  <TableHead>Share Ratio</TableHead>
                  <TableHead>Interest Spread</TableHead>
                  <TableHead>Max Exposure</TableHead>
                  <TableHead>Remaining</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={selectedPartnerId ? 8 : 9} className="text-center py-10">
                      Loading arrangements...
                    </TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={selectedPartnerId ? 8 : 9} className="text-center py-10 text-red-500">
                      Error loading co-lending arrangements
                    </TableCell>
                  </TableRow>
                ) : filteredArrangements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={selectedPartnerId ? 8 : 9} className="text-center py-10">
                      No co-lending arrangements found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredArrangements.map((arrangement) => (
                    <TableRow key={arrangement.id}>
                      {!selectedPartnerId && (
                        <TableCell className="font-medium">
                          {arrangement.partnerName || 
                            partners.find(p => p.id === arrangement.partnerId)?.name || 
                            `Partner #${arrangement.partnerId}`
                          }
                        </TableCell>
                      )}
                      <TableCell>{arrangement.arrangementType}</TableCell>
                      <TableCell>
                        {arrangement.ourSharePercentage}% / {arrangement.partnerSharePercentage}%
                      </TableCell>
                      <TableCell>{arrangement.interestRateSpread}%</TableCell>
                      <TableCell>₹{arrangement.maxExposure.toLocaleString()}</TableCell>
                      <TableCell>₹{arrangement.remainingExposure.toLocaleString()}</TableCell>
                      <TableCell>
                        {new Date(arrangement.startDate).toLocaleDateString()} - 
                        {arrangement.endDate ? 
                          new Date(arrangement.endDate).toLocaleDateString() : 
                          "Ongoing"
                        }
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            arrangement.status === "active"
                              ? "bg-green-100 text-green-800"
                              : arrangement.status === "inactive"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {arrangement.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditArrangement(arrangement)}
                        >
                          <Edit2 size={16} className="mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setLocation(`/loans?arrangementId=${arrangement.id}`)}
                        >
                          <ExternalLink size={16} className="mr-1" />
                          Loans
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Edit Arrangement Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Co-Lending Arrangement</DialogTitle>
            <DialogDescription>
              Update the details of this co-lending arrangement.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="partnerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lending Partner</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        defaultValue={field.value.toString()}
                        value={field.value.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select partner" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {partners
                            .filter(partner => partner.status === "active")
                            .map(partner => (
                              <SelectItem 
                                key={partner.id} 
                                value={partner.id.toString()}
                              >
                                {partner.name} ({partner.code})
                              </SelectItem>
                            ))
                          }
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="arrangementType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Arrangement Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="80-20">80-20 Model</SelectItem>
                          <SelectItem value="70-30">70-30 Model</SelectItem>
                          <SelectItem value="50-50">50-50 Model</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="ourSharePercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Our Share (%)</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="99" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="partnerSharePercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Partner Share (%)</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="99" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="interestRateSpread"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Interest Rate Spread (%)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" max="10" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="maxExposure"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Maximum Exposure (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" step="1000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date (Optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="feeDistribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fee Distribution (JSON)</FormLabel>
                    <FormControl>
                      <textarea
                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Saving..." : "Update Arrangement"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default CoLendingArrangements;