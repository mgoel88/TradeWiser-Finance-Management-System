import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { WebhookEventType } from "@shared/webhook-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Loader2, PlusCircle, Trash2, RefreshCw, Zap, CheckCircle, XCircle, Clock } from "lucide-react";

/**
 * WebhookManagement component for managing webhook endpoints and testing webhook events
 */
export default function WebhookManagement() {
  const { toast } = useToast();
  const [webhookEndpoints, setWebhookEndpoints] = useState<any[]>([]);
  const [webhookEvents, setWebhookEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [eventsLoading, setEventsLoading] = useState<boolean>(false);
  const [showCreateDialog, setShowCreateDialog] = useState<boolean>(false);
  const [showTestDialog, setShowTestDialog] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("endpoints");
  const [selectedEndpoint, setSelectedEndpoint] = useState<any>(null);
  const [selectedEventTypes, setSelectedEventTypes] = useState<WebhookEventType[]>([]);

  // Form state for creating a new webhook endpoint
  const [newEndpoint, setNewEndpoint] = useState({
    name: "",
    url: "",
    secret: "",
    description: "",
    events: [] as WebhookEventType[]
  });

  // Form state for testing a webhook event
  const [testEvent, setTestEvent] = useState({
    eventType: WebhookEventType.LOAN_CREATED,
    entityType: "loan",
    entityId: 1,
    data: JSON.stringify({
      loan: {
        id: 1,
        loanNumber: "LN-TEST-001",
        amount: 10000,
        interestRate: 12.5,
        status: "pending"
      }
    }, null, 2)
  });

  // Fetch webhook endpoints on component mount
  useEffect(() => {
    fetchWebhookEndpoints();
  }, []);

  // Fetch webhook events when the active tab is changed to "events"
  useEffect(() => {
    if (activeTab === "events") {
      fetchWebhookEvents();
    }
  }, [activeTab]);

  // Fetch webhook endpoints from the API
  const fetchWebhookEndpoints = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("GET", "/api/v1/webhooks");
      const data = await response.json();
      
      if (data.success) {
        setWebhookEndpoints(data.data);
      } else {
        toast({
          title: "Error fetching webhooks",
          description: data.error?.message || "Failed to fetch webhook endpoints",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred while fetching webhook endpoints",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch webhook events from the API
  const fetchWebhookEvents = async () => {
    setEventsLoading(true);
    try {
      const response = await apiRequest("GET", "/api/v1/webhook-events");
      const data = await response.json();
      
      if (data.success) {
        setWebhookEvents(data.data);
      } else {
        toast({
          title: "Error fetching webhook events",
          description: data.error?.message || "Failed to fetch webhook events",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred while fetching webhook events",
        variant: "destructive"
      });
    } finally {
      setEventsLoading(false);
    }
  };

  // Create a new webhook endpoint
  const createWebhookEndpoint = async () => {
    if (!newEndpoint.name || !newEndpoint.url || !newEndpoint.secret || newEndpoint.events.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields and select at least one event type",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await apiRequest("POST", "/api/v1/webhooks", newEndpoint);
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Webhook Created",
          description: "Webhook endpoint created successfully",
        });
        setShowCreateDialog(false);
        setNewEndpoint({
          name: "",
          url: "",
          secret: "",
          description: "",
          events: []
        });
        fetchWebhookEndpoints();
      } else {
        toast({
          title: "Error creating webhook",
          description: data.error?.message || "Failed to create webhook endpoint",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred while creating webhook endpoint",
        variant: "destructive"
      });
    }
  };

  // Delete a webhook endpoint
  const deleteWebhookEndpoint = async (id: number) => {
    if (!confirm("Are you sure you want to delete this webhook endpoint?")) {
      return;
    }

    try {
      const response = await apiRequest("DELETE", `/api/v1/webhooks/${id}`);
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Webhook Deleted",
          description: "Webhook endpoint deleted successfully",
        });
        fetchWebhookEndpoints();
      } else {
        toast({
          title: "Error deleting webhook",
          description: data.error?.message || "Failed to delete webhook endpoint",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred while deleting webhook endpoint",
        variant: "destructive"
      });
    }
  };

  // Test a webhook event
  const testWebhookEvent = async () => {
    try {
      let data;
      try {
        data = JSON.parse(testEvent.data);
      } catch (error) {
        toast({
          title: "Invalid JSON",
          description: "The event data must be valid JSON",
          variant: "destructive"
        });
        return;
      }

      const response = await apiRequest("POST", "/api/v1/webhooks/test", {
        eventType: testEvent.eventType,
        entityType: testEvent.entityType,
        entityId: parseInt(testEvent.entityId.toString()),
        data
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Test Event Sent",
          description: `Event created with ID: ${result.data.eventId}. Deliveries: ${result.data.deliveryCount}`,
        });
        setShowTestDialog(false);
        
        // Switch to events tab to show the new event
        setActiveTab("events");
        fetchWebhookEvents();
      } else {
        toast({
          title: "Error sending test event",
          description: result.error?.message || "Failed to send test webhook event",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred while sending test webhook event",
        variant: "destructive"
      });
    }
  };

  // Handle toggle of event type selection
  const handleEventTypeToggle = (eventType: WebhookEventType) => {
    setSelectedEventTypes(prev => {
      if (prev.includes(eventType)) {
        return prev.filter(type => type !== eventType);
      } else {
        return [...prev, eventType];
      }
    });
  };

  // Handle toggle of event type for new endpoint
  const handleNewEndpointEventToggle = (eventType: WebhookEventType) => {
    setNewEndpoint(prev => {
      if (prev.events.includes(eventType)) {
        return {
          ...prev,
          events: prev.events.filter(type => type !== eventType)
        };
      } else {
        return {
          ...prev,
          events: [...prev.events, eventType]
        };
      }
    });
  };

  // Format date for display
  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  // Get the status badge for a webhook delivery
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Delivered</Badge>;
      case "failed":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      case "pending":
        return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case "retrying":
        return <Badge variant="secondary"><RefreshCw className="h-3 w-3 mr-1" />Retrying</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Group webhook event types for better display
  const eventTypeGroups = {
    "Loan Events": [
      WebhookEventType.LOAN_CREATED,
      WebhookEventType.LOAN_UPDATED,
      WebhookEventType.LOAN_APPROVED,
      WebhookEventType.LOAN_REJECTED,
      WebhookEventType.LOAN_DISBURSED,
      WebhookEventType.LOAN_REPAID,
      WebhookEventType.LOAN_DEFAULTED
    ],
    "Warehouse Receipt Events": [
      WebhookEventType.WAREHOUSE_RECEIPT_CREATED,
      WebhookEventType.WAREHOUSE_RECEIPT_UPDATED,
      WebhookEventType.WAREHOUSE_RECEIPT_VERIFIED,
      WebhookEventType.WAREHOUSE_RECEIPT_EXPIRED
    ],
    "Borrower Events": [
      WebhookEventType.BORROWER_CREATED,
      WebhookEventType.BORROWER_UPDATED
    ],
    "Transaction Events": [
      WebhookEventType.TRANSACTION_CREATED,
      WebhookEventType.TRANSACTION_UPDATED
    ],
    "Collateral Events": [
      WebhookEventType.COLLATERAL_ASSIGNED,
      WebhookEventType.COLLATERAL_RELEASED
    ],
    "MTM Events": [
      WebhookEventType.MTM_PRICE_CHANGE,
      WebhookEventType.MTM_MARGIN_CALL
    ],
    "Co-Lending Events": [
      WebhookEventType.COLENDING_ARRANGEMENT_CREATED,
      WebhookEventType.COLENDING_PARTICIPATION_CREATED,
      WebhookEventType.COLENDING_DISBURSEMENT_COMPLETED
    ],
    "Other Events": [
      WebhookEventType.REGULATORY_REPORT_GENERATED,
      WebhookEventType.SYSTEM_ALERT
    ]
  };

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Webhook Management</h1>
          <p className="text-muted-foreground">Manage and test webhook integrations</p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => activeTab === "endpoints" ? fetchWebhookEndpoints() : fetchWebhookEvents()}
            disabled={loading || eventsLoading}
          >
            {(loading || eventsLoading) ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
          
          <Button onClick={() => setShowCreateDialog(true)}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Create Webhook
          </Button>
          
          <Button onClick={() => setShowTestDialog(true)} variant="secondary">
            <Zap className="h-4 w-4 mr-2" />
            Test Event
          </Button>
        </div>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="endpoints">Webhook Endpoints</TabsTrigger>
          <TabsTrigger value="events">Webhook Events</TabsTrigger>
        </TabsList>
        
        <TabsContent value="endpoints">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : webhookEndpoints.length === 0 ? (
            <Card>
              <CardContent className="py-12 flex flex-col items-center justify-center text-center">
                <h3 className="text-lg font-semibold mb-2">No webhook endpoints found</h3>
                <p className="text-muted-foreground mb-4">Create your first webhook endpoint to receive real-time notifications</p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Webhook
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {webhookEndpoints.map((endpoint) => (
                <Card key={endpoint.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{endpoint.name}</CardTitle>
                        <CardDescription>{endpoint.description || "No description provided"}</CardDescription>
                      </div>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        onClick={() => deleteWebhookEndpoint(endpoint.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold mb-1">Endpoint URL</h4>
                        <p className="text-sm text-muted-foreground break-all">{endpoint.url}</p>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-semibold mb-1">Secret</h4>
                        <p className="text-sm text-muted-foreground">••••••••••••{endpoint.secret.slice(-4)}</p>
                      </div>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Subscribed Events</h4>
                      <div className="flex flex-wrap gap-2">
                        {endpoint.events.map((event: string) => (
                          <Badge key={event} variant="secondary">{event}</Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="bg-muted/50 flex justify-between text-xs text-muted-foreground">
                    <div>Created: {formatDate(endpoint.createdAt)}</div>
                    {endpoint.updatedAt && <div>Updated: {formatDate(endpoint.updatedAt)}</div>}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="events">
          {eventsLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : webhookEvents.length === 0 ? (
            <Card>
              <CardContent className="py-12 flex flex-col items-center justify-center text-center">
                <h3 className="text-lg font-semibold mb-2">No webhook events found</h3>
                <p className="text-muted-foreground mb-4">Generate test events to see them here</p>
                <Button onClick={() => setShowTestDialog(true)} variant="secondary">
                  <Zap className="h-4 w-4 mr-2" />
                  Test Event
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Table>
              <TableCaption>List of webhook events</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead className="text-right">Deliveries</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {webhookEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-mono text-xs">{event.id.substring(0, 8)}...</TableCell>
                    <TableCell>
                      <Badge variant="outline">{event.type}</Badge>
                    </TableCell>
                    <TableCell>
                      {event.entityType} #{event.entityId}
                    </TableCell>
                    <TableCell>{formatDate(event.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => {
                          setSelectedEndpoint(event);
                          // TODO: Implement viewing deliveries for an event
                          toast({
                            title: "Coming Soon",
                            description: "Viewing event deliveries will be available in a future update",
                          });
                        }}
                      >
                        View Deliveries
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>
      </Tabs>
      
      {/* Create Webhook Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create Webhook Endpoint</DialogTitle>
            <DialogDescription>
              Create a new webhook endpoint to receive real-time notifications about events in the system.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name <span className="text-red-500">*</span></Label>
                <Input 
                  id="name" 
                  value={newEndpoint.name} 
                  onChange={(e) => setNewEndpoint({...newEndpoint, name: e.target.value})}
                  placeholder="My Webhook"
                />
              </div>
              
              <div>
                <Label htmlFor="url">URL <span className="text-red-500">*</span></Label>
                <Input 
                  id="url" 
                  value={newEndpoint.url} 
                  onChange={(e) => setNewEndpoint({...newEndpoint, url: e.target.value})}
                  placeholder="https://example.com/webhook"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  The URL where webhook events will be sent as HTTP POST requests
                </p>
              </div>
              
              <div>
                <Label htmlFor="secret">Secret <span className="text-red-500">*</span></Label>
                <Input 
                  id="secret" 
                  value={newEndpoint.secret} 
                  onChange={(e) => setNewEndpoint({...newEndpoint, secret: e.target.value})}
                  placeholder="webhook_secret_key"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Used to sign webhook payloads for verification
                </p>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Input 
                  id="description" 
                  value={newEndpoint.description} 
                  onChange={(e) => setNewEndpoint({...newEndpoint, description: e.target.value})}
                  placeholder="Optional description"
                />
              </div>
            </div>
            
            <div>
              <Label>Events <span className="text-red-500">*</span></Label>
              <p className="text-xs text-muted-foreground mb-2">
                Select the events you want to subscribe to
              </p>
              
              <div className="h-[300px] overflow-y-auto pr-2 space-y-4">
                {Object.entries(eventTypeGroups).map(([group, events]) => (
                  <div key={group}>
                    <h4 className="text-sm font-semibold mb-2">{group}</h4>
                    <div className="space-y-2">
                      {events.map((eventType) => (
                        <div key={eventType} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`event-${eventType}`} 
                            checked={newEndpoint.events.includes(eventType)}
                            onCheckedChange={() => handleNewEndpointEventToggle(eventType)}
                          />
                          <Label 
                            htmlFor={`event-${eventType}`}
                            className="text-sm cursor-pointer"
                          >
                            {eventType}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
            <Button onClick={createWebhookEndpoint}>Create Webhook</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Test Event Dialog */}
      <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Test Webhook Event</DialogTitle>
            <DialogDescription>
              Send a test webhook event to all active endpoints that are subscribed to the selected event type.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="eventType">Event Type</Label>
                <select 
                  id="eventType"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  value={testEvent.eventType}
                  onChange={(e) => setTestEvent({...testEvent, eventType: e.target.value as WebhookEventType})}
                >
                  {Object.entries(eventTypeGroups).map(([group, events]) => (
                    <optgroup key={group} label={group}>
                      {events.map((eventType) => (
                        <option key={eventType} value={eventType}>
                          {eventType}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              
              <div>
                <Label htmlFor="entityType">Entity Type</Label>
                <Input 
                  id="entityType" 
                  value={testEvent.entityType} 
                  onChange={(e) => setTestEvent({...testEvent, entityType: e.target.value})}
                  placeholder="loan, warehouse_receipt, etc."
                />
              </div>
              
              <div>
                <Label htmlFor="entityId">Entity ID</Label>
                <Input 
                  id="entityId" 
                  type="number"
                  value={testEvent.entityId}
                  onChange={(e) => setTestEvent({...testEvent, entityId: parseInt(e.target.value) || 0})}
                  placeholder="1"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="eventData">Event Data (JSON)</Label>
              <textarea 
                id="eventData"
                className="flex min-h-[200px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                value={testEvent.data}
                onChange={(e) => setTestEvent({...testEvent, data: e.target.value})}
                placeholder='{"key": "value"}'
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTestDialog(false)}>Cancel</Button>
            <Button onClick={testWebhookEvent}>Send Test Event</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}