import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { CheckCircle, XCircle, Clock, AlertCircle, User, Calendar, FileText, DollarSign } from "lucide-react";

// Status badge color mapping
const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  cancelled: "bg-gray-100 text-gray-800 border-gray-200",
  expired: "bg-purple-100 text-purple-800 border-purple-200",
};

// Format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

// Format date
const formatDate = (dateString: string) => {
  return format(new Date(dateString), "dd MMM yyyy, hh:mm a");
};

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  return (
    <Badge variant="outline" className={statusColors[status as keyof typeof statusColors]}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};

// Format workflow type to readable text
const formatWorkflowType = (type: string) => {
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Workflow step status icon
const StepStatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "approved":
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case "rejected":
      return <XCircle className="h-5 w-5 text-red-500" />;
    case "pending":
      return <Clock className="h-5 w-5 text-yellow-500" />;
    case "skipped":
      return <AlertCircle className="h-5 w-5 text-gray-500" />;
    default:
      return null;
  }
};

export default function ApprovalWorkflowsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("pending");
  const [approvalComments, setApprovalComments] = useState("");
  const [selectedStep, setSelectedStep] = useState<any>(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState<any>(null);

  // Fetch pending approvals for current user
  const { data: pendingApprovals, isLoading: isPendingLoading } = useQuery({
    queryKey: ["/api/approval-workflows/pending"],
    enabled: !!user,
  });

  // Fetch all approval workflows
  const { data: allWorkflows, isLoading: isAllWorkflowsLoading } = useQuery({
    queryKey: ["/api/approval-workflows"],
    enabled: !!user,
  });

  // Workflow update mutation
  const updateWorkflowMutation = useMutation({
    mutationFn: async ({ 
      stepId, 
      workflowId, 
      status, 
      comments 
    }: { 
      stepId: number, 
      workflowId: number, 
      status: string, 
      comments?: string 
    }) => {
      const response = await fetch(`/api/approval-workflows/steps/${stepId}/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workflowId,
          status,
          comments,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update approval step");
      }

      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Approval action processed",
        description: "The workflow has been updated successfully.",
      });

      queryClient.invalidateQueries({ queryKey: ["/api/approval-workflows/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/approval-workflows"] });
      
      setSelectedStep(null);
      setSelectedWorkflow(null);
      setApprovalComments("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle approval action
  const handleApprovalAction = (action: "approved" | "rejected") => {
    if (!selectedStep || !selectedWorkflow) return;

    updateWorkflowMutation.mutate({
      stepId: selectedStep.id,
      workflowId: selectedWorkflow.id,
      status: action,
      comments: approvalComments,
    });
  };

  // Handle view workflow details
  const handleViewWorkflow = (workflow: any) => {
    setSelectedWorkflow(workflow);
  };

  // Handle action on a specific step
  const handleStepAction = (workflow: any, step: any) => {
    setSelectedWorkflow(workflow);
    setSelectedStep(step);
  };

  if (isPendingLoading || isAllWorkflowsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Approval Workflows</h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">Pending My Approval</TabsTrigger>
          <TabsTrigger value="allWorkflows">All Workflows</TabsTrigger>
          <TabsTrigger value="history">My History</TabsTrigger>
        </TabsList>

        {/* Pending Approvals Tab */}
        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>
                Workflows requiring your action
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingApprovals?.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  No pending approvals requiring your action
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingApprovals?.map((approval: any) => (
                    <Card key={approval.id} className="overflow-hidden">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">
                              {formatWorkflowType(approval.workflow.workflowType)}
                            </CardTitle>
                            <CardDescription>
                              {approval.workflow.entityType.charAt(0).toUpperCase() + 
                                approval.workflow.entityType.slice(1)} #{approval.workflow.entityId}
                            </CardDescription>
                          </div>
                          <StatusBadge status={approval.workflow.status} />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground mr-2">Initiated by:</span>
                            <span>{approval.workflow.initiator?.fullName || "Unknown"}</span>
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground mr-2">Date:</span>
                            <span>{formatDate(approval.workflow.initiatedAt)}</span>
                          </div>
                          {approval.workflow.requestAmount && (
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                              <span className="text-muted-foreground mr-2">Amount:</span>
                              <span>{formatCurrency(approval.workflow.requestAmount)}</span>
                            </div>
                          )}
                          {approval.workflow.comments && (
                            <div className="flex items-center">
                              <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                              <span className="text-muted-foreground mr-2">Comments:</span>
                              <span>{approval.workflow.comments}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                      <CardFooter className="flex justify-end gap-2 bg-muted/10 py-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => handleViewWorkflow(approval.workflow)}>
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl">
                            <DialogHeader>
                              <DialogTitle>Workflow Details</DialogTitle>
                              <DialogDescription>
                                {formatWorkflowType(approval.workflow.workflowType)}
                              </DialogDescription>
                            </DialogHeader>
                            {selectedWorkflow && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h3 className="text-sm font-medium text-muted-foreground">Entity</h3>
                                    <p>{selectedWorkflow.entityType} #{selectedWorkflow.entityId}</p>
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
                                    <StatusBadge status={selectedWorkflow.status} />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-medium text-muted-foreground">Initiated By</h3>
                                    <p>{selectedWorkflow.initiator?.fullName || "Unknown"}</p>
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-medium text-muted-foreground">Initiated Date</h3>
                                    <p>{formatDate(selectedWorkflow.initiatedAt)}</p>
                                  </div>
                                  {selectedWorkflow.requestAmount && (
                                    <div>
                                      <h3 className="text-sm font-medium text-muted-foreground">Amount</h3>
                                      <p>{formatCurrency(selectedWorkflow.requestAmount)}</p>
                                    </div>
                                  )}
                                  {selectedWorkflow.expiresAt && (
                                    <div>
                                      <h3 className="text-sm font-medium text-muted-foreground">Expires At</h3>
                                      <p>{formatDate(selectedWorkflow.expiresAt)}</p>
                                    </div>
                                  )}
                                </div>

                                {selectedWorkflow.comments && (
                                  <div>
                                    <h3 className="text-sm font-medium text-muted-foreground">Comments</h3>
                                    <p className="mt-1">{selectedWorkflow.comments}</p>
                                  </div>
                                )}

                                <Separator />

                                <div>
                                  <h3 className="text-sm font-medium mb-2">Approval Steps</h3>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead className="w-12">Step</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Approver</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Action Date</TableHead>
                                        <TableHead>Comments</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {selectedWorkflow.steps?.map((step: any, index: number) => (
                                        <TableRow key={step.id}>
                                          <TableCell>{index + 1}</TableCell>
                                          <TableCell>
                                            {step.approverRole.split("_").map((w: string) => 
                                              w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                                          </TableCell>
                                          <TableCell>
                                            {step.approver?.fullName || "Unassigned"}
                                          </TableCell>
                                          <TableCell>
                                            <div className="flex items-center">
                                              <StepStatusIcon status={step.status} />
                                              <span className="ml-2">{step.status.charAt(0).toUpperCase() + step.status.slice(1)}</span>
                                            </div>
                                          </TableCell>
                                          <TableCell>
                                            {step.actionAt ? formatDate(step.actionAt) : "-"}
                                          </TableCell>
                                          <TableCell>
                                            {step.comments || "-"}
                                          </TableCell>
                                          <TableCell className="text-right">
                                            {step.status === "pending" && 
                                             step.approverRole === user?.role &&
                                             selectedWorkflow.status === "pending" && (
                                              <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                  <Button 
                                                    size="sm" 
                                                    variant="outline"
                                                    onClick={() => handleStepAction(selectedWorkflow, step)}
                                                  >
                                                    Take Action
                                                  </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                  <AlertDialogHeader>
                                                    <AlertDialogTitle>Approval Action</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                      Do you want to approve or reject this {formatWorkflowType(selectedWorkflow.workflowType)}?
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  
                                                  <div className="py-4">
                                                    <label className="text-sm font-medium">
                                                      Add comments (optional)
                                                    </label>
                                                    <Textarea
                                                      value={approvalComments}
                                                      onChange={(e) => setApprovalComments(e.target.value)}
                                                      placeholder="Enter your comments here"
                                                      className="mt-2"
                                                    />
                                                  </div>
                                                  
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction 
                                                      className="bg-green-600 hover:bg-green-700"
                                                      onClick={() => handleApprovalAction("approved")}
                                                    >
                                                      Approve
                                                    </AlertDialogAction>
                                                    <AlertDialogAction 
                                                      className="bg-red-600 hover:bg-red-700"
                                                      onClick={() => handleApprovalAction("rejected")}
                                                    >
                                                      Reject
                                                    </AlertDialogAction>
                                                  </AlertDialogFooter>
                                                </AlertDialogContent>
                                              </AlertDialog>
                                            )}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              size="sm"
                              onClick={() => handleStepAction(approval.workflow, approval)}
                            >
                              Take Action
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Approval Action</AlertDialogTitle>
                              <AlertDialogDescription>
                                Do you want to approve or reject this {formatWorkflowType(approval.workflow.workflowType)}?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            
                            <div className="py-4">
                              <label className="text-sm font-medium">
                                Add comments (optional)
                              </label>
                              <Textarea
                                value={approvalComments}
                                onChange={(e) => setApprovalComments(e.target.value)}
                                placeholder="Enter your comments here"
                                className="mt-2"
                              />
                            </div>
                            
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => handleApprovalAction("approved")}
                              >
                                Approve
                              </AlertDialogAction>
                              <AlertDialogAction 
                                className="bg-red-600 hover:bg-red-700"
                                onClick={() => handleApprovalAction("rejected")}
                              >
                                Reject
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* All Workflows Tab */}
        <TabsContent value="allWorkflows">
          <Card>
            <CardHeader>
              <CardTitle>All Approval Workflows</CardTitle>
              <CardDescription>
                Recent and historical approval workflows
              </CardDescription>
            </CardHeader>
            <CardContent>
              {allWorkflows?.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  No approval workflows found
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Entity</TableHead>
                      <TableHead>Initiated By</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allWorkflows?.map((workflow: any) => (
                      <TableRow key={workflow.id}>
                        <TableCell>{workflow.id}</TableCell>
                        <TableCell>{formatWorkflowType(workflow.workflowType)}</TableCell>
                        <TableCell>
                          {workflow.entityType.charAt(0).toUpperCase() + workflow.entityType.slice(1)} #{workflow.entityId}
                        </TableCell>
                        <TableCell>{workflow.initiator?.fullName || "Unknown"}</TableCell>
                        <TableCell>{formatDate(workflow.initiatedAt)}</TableCell>
                        <TableCell>
                          <StatusBadge status={workflow.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" onClick={() => handleViewWorkflow(workflow)}>
                                View Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl">
                              <DialogHeader>
                                <DialogTitle>Workflow Details</DialogTitle>
                                <DialogDescription>
                                  {formatWorkflowType(workflow.workflowType)}
                                </DialogDescription>
                              </DialogHeader>
                              {selectedWorkflow && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h3 className="text-sm font-medium text-muted-foreground">Entity</h3>
                                      <p>{selectedWorkflow.entityType} #{selectedWorkflow.entityId}</p>
                                    </div>
                                    <div>
                                      <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
                                      <StatusBadge status={selectedWorkflow.status} />
                                    </div>
                                    <div>
                                      <h3 className="text-sm font-medium text-muted-foreground">Initiated By</h3>
                                      <p>{selectedWorkflow.initiator?.fullName || "Unknown"}</p>
                                    </div>
                                    <div>
                                      <h3 className="text-sm font-medium text-muted-foreground">Initiated Date</h3>
                                      <p>{formatDate(selectedWorkflow.initiatedAt)}</p>
                                    </div>
                                    {selectedWorkflow.requestAmount && (
                                      <div>
                                        <h3 className="text-sm font-medium text-muted-foreground">Amount</h3>
                                        <p>{formatCurrency(selectedWorkflow.requestAmount)}</p>
                                      </div>
                                    )}
                                    {selectedWorkflow.expiresAt && (
                                      <div>
                                        <h3 className="text-sm font-medium text-muted-foreground">Expires At</h3>
                                        <p>{formatDate(selectedWorkflow.expiresAt)}</p>
                                      </div>
                                    )}
                                  </div>

                                  {selectedWorkflow.comments && (
                                    <div>
                                      <h3 className="text-sm font-medium text-muted-foreground">Comments</h3>
                                      <p className="mt-1">{selectedWorkflow.comments}</p>
                                    </div>
                                  )}

                                  <Separator />

                                  <div>
                                    <h3 className="text-sm font-medium mb-2">Approval Steps</h3>
                                    <Table>
                                      <TableHeader>
                                        <TableRow>
                                          <TableHead className="w-12">Step</TableHead>
                                          <TableHead>Role</TableHead>
                                          <TableHead>Approver</TableHead>
                                          <TableHead>Status</TableHead>
                                          <TableHead>Action Date</TableHead>
                                          <TableHead>Comments</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {selectedWorkflow.steps?.map((step: any, index: number) => (
                                          <TableRow key={step.id}>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell>
                                              {step.approverRole.split("_").map((w: string) => 
                                                w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                                            </TableCell>
                                            <TableCell>
                                              {step.approver?.fullName || "Unassigned"}
                                            </TableCell>
                                            <TableCell>
                                              <div className="flex items-center">
                                                <StepStatusIcon status={step.status} />
                                                <span className="ml-2">{step.status.charAt(0).toUpperCase() + step.status.slice(1)}</span>
                                              </div>
                                            </TableCell>
                                            <TableCell>
                                              {step.actionAt ? formatDate(step.actionAt) : "-"}
                                            </TableCell>
                                            <TableCell>
                                              {step.comments || "-"}
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* My History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>My Approval History</CardTitle>
              <CardDescription>
                Workflows you have acted upon
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-6 text-muted-foreground">
                History view will be implemented in the future
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}