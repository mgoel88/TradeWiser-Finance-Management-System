import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { 
  Search, 
  Filter, 
  Download, 
  Calendar, 
  User, 
  FileText, 
  Layers, 
  RefreshCw 
} from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const AuditLogs = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [userFilter, setUserFilter] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('week');

  // Fetch audit logs from the API (would be real in production)
  const { data: auditLogs, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/audit-logs'],
    retry: 1,
  });

  // Sample audit logs data (would come from API in production)
  const sampleAuditLogs = [
    {
      id: 1,
      userId: 3,
      username: 'rakesh.sharma',
      userFullName: 'Rakesh Sharma',
      userRole: 'underwriter',
      action: 'LOAN_APPROVED',
      entityType: 'loan',
      entityId: 472,
      entityName: 'LN-2023-0472',
      details: { amount: '₹4,50,000', borrower: 'Krishi Farmers Pvt Ltd' },
      ipAddress: '192.168.1.45',
      timestamp: '2023-05-02T10:24:15'
    },
    {
      id: 2,
      userId: 2,
      username: 'anusha.patel',
      userFullName: 'Anusha Patel',
      userRole: 'loan_officer',
      action: 'WR_VERIFIED',
      entityType: 'warehouse_receipt',
      entityId: 1005,
      entityName: 'WR-2023-1005',
      details: { commodity: 'Rice', quantity: '210 MT' },
      ipAddress: '192.168.1.32',
      timestamp: '2023-05-02T09:15:22'
    },
    {
      id: 3,
      userId: 1,
      username: 'admin',
      userFullName: 'System Administrator',
      userRole: 'admin',
      action: 'USER_CREATED',
      entityType: 'user',
      entityId: 10,
      entityName: 'neha.singh',
      details: { fullName: 'Neha Singh', role: 'borrower' },
      ipAddress: '192.168.1.1',
      timestamp: '2023-05-01T16:42:05'
    },
    {
      id: 4,
      userId: 3,
      username: 'rakesh.sharma',
      userFullName: 'Rakesh Sharma',
      userRole: 'underwriter',
      action: 'MTM_RUN',
      entityType: 'system',
      entityId: null,
      entityName: 'Daily MTM Calculation',
      details: { loansUpdated: 127, valueChange: '-₹84.6 Lakh' },
      ipAddress: '192.168.1.45',
      timestamp: '2023-05-01T17:00:03'
    },
    {
      id: 5,
      userId: 4,
      username: 'vikram.joshi',
      userFullName: 'Vikram Joshi',
      userRole: 'loan_officer',
      action: 'TRANSACTION_CREATED',
      entityType: 'transaction',
      entityId: 62,
      entityName: 'R-2023-0062',
      details: { type: 'repayment', amount: '₹2,75,000', loan: 'LN-2023-0468' },
      ipAddress: '192.168.1.54',
      timestamp: '2023-05-01T14:22:37'
    },
    {
      id: 6,
      userId: 2,
      username: 'anusha.patel',
      userFullName: 'Anusha Patel',
      userRole: 'loan_officer',
      action: 'BORROWER_UPDATED',
      entityType: 'borrower',
      entityId: 8,
      entityName: 'Agro Traders LLP',
      details: { field: 'contact_info', oldValue: '9876543210', newValue: '9876543211' },
      ipAddress: '192.168.1.32',
      timestamp: '2023-04-30T11:15:44'
    },
    {
      id: 7,
      userId: 5,
      username: 'priya.verma',
      userFullName: 'Priya Verma',
      userRole: 'admin',
      action: 'SETTINGS_CHANGED',
      entityType: 'system',
      entityId: null,
      entityName: 'System Settings',
      details: { setting: 'max_ltv', oldValue: '75%', newValue: '80%' },
      ipAddress: '192.168.1.22',
      timestamp: '2023-04-30T09:45:18'
    },
    {
      id: 8,
      userId: 3,
      username: 'rakesh.sharma',
      userFullName: 'Rakesh Sharma',
      userRole: 'underwriter',
      action: 'LOAN_CREATED',
      entityType: 'loan',
      entityId: 471,
      entityName: 'LN-2023-0471',
      details: { amount: '₹9,75,000', borrower: 'GS Agri Cooperative' },
      ipAddress: '192.168.1.45',
      timestamp: '2023-04-29T15:30:55'
    },
    {
      id: 9,
      userId: 1,
      username: 'admin',
      userFullName: 'System Administrator',
      userRole: 'admin',
      action: 'LOGOUT',
      entityType: 'user',
      entityId: 1,
      entityName: 'admin',
      details: {},
      ipAddress: '192.168.1.1',
      timestamp: '2023-04-29T17:45:12'
    },
    {
      id: 10,
      userId: 6,
      username: 'rajesh.kumar',
      userFullName: 'Rajesh Kumar',
      userRole: 'borrower',
      action: 'LOGIN',
      entityType: 'user',
      entityId: 6,
      entityName: 'rajesh.kumar',
      details: { browser: 'Chrome', device: 'Desktop' },
      ipAddress: '203.45.167.89',
      timestamp: '2023-04-29T14:25:34'
    }
  ];

  // Apply filters to audit logs
  const displayLogs = sampleAuditLogs.filter(log => {
    // Search filter
    if (searchQuery && 
        !log.userFullName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !log.action.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !log.entityType.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(log.entityName && log.entityName.toLowerCase().includes(searchQuery.toLowerCase()))) {
      return false;
    }
    
    // Action filter
    if (actionFilter !== 'all' && log.action !== actionFilter) {
      return false;
    }
    
    // Entity filter
    if (entityFilter !== 'all' && log.entityType !== entityFilter) {
      return false;
    }
    
    // User filter
    if (userFilter !== 'all' && log.userId.toString() !== userFilter) {
      return false;
    }
    
    // Time range filter (simplified for demonstration)
    const logDate = new Date(log.timestamp);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (timeRange === 'today' && daysDiff > 0) return false;
    if (timeRange === 'week' && daysDiff > 7) return false;
    if (timeRange === 'month' && daysDiff > 30) return false;
    
    return true;
  });

  // Get unique users, actions, and entity types for filters
  const uniqueUsers = Array.from(new Set(sampleAuditLogs.map(log => log.userId)))
    .map(id => {
      const user = sampleAuditLogs.find(log => log.userId === id);
      return { id, name: user?.userFullName || 'Unknown' };
    });
    
  const uniqueActions = Array.from(new Set(sampleAuditLogs.map(log => log.action)));
  const uniqueEntityTypes = Array.from(new Set(sampleAuditLogs.map(log => log.entityType)));

  // Get action badge color
  const getActionBadgeClass = (action: string) => {
    if (action.includes('CREATED') || action.includes('APPROVED')) {
      return 'bg-green-100 text-green-800';
    } else if (action.includes('UPDATED') || action.includes('VERIFIED')) {
      return 'bg-blue-100 text-blue-800';
    } else if (action.includes('LOGIN') || action.includes('LOGOUT')) {
      return 'bg-purple-100 text-purple-800';
    } else if (action.includes('DELETED') || action.includes('REJECTED')) {
      return 'bg-red-100 text-red-800';
    } else {
      return 'bg-neutral-100 text-neutral-800';
    }
  };

  // Format the timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return format(date, 'MMM d, yyyy h:mm a');
  };

  const handleExportLogs = () => {
    toast({
      title: "Export Started",
      description: "The audit logs are being exported to CSV.",
    });
  };

  const handleRefreshLogs = () => {
    refetch();
    toast({
      title: "Logs Refreshed",
      description: "Audit logs have been refreshed with the latest data.",
    });
  };

  return (
    <MainLayout title="Audit Logs">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Audit Log Overview</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
            <div className="flex items-center">
              <User className="h-5 w-5 text-primary-500 mr-2" />
              <div className="text-sm text-neutral-600">User Activity</div>
            </div>
            <div className="text-xl font-semibold mt-1">574 actions</div>
            <div className="text-xs text-neutral-500 mt-1">Last 30 days</div>
          </div>
          
          <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
            <div className="flex items-center">
              <FileText className="h-5 w-5 text-secondary-500 mr-2" />
              <div className="text-sm text-neutral-600">System Events</div>
            </div>
            <div className="text-xl font-semibold mt-1">128 events</div>
            <div className="text-xs text-neutral-500 mt-1">Last 30 days</div>
          </div>
          
          <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
            <div className="flex items-center">
              <Layers className="h-5 w-5 text-accent-500 mr-2" />
              <div className="text-sm text-neutral-600">Data Changes</div>
            </div>
            <div className="text-xl font-semibold mt-1">342 changes</div>
            <div className="text-xs text-neutral-500 mt-1">Last 30 days</div>
          </div>
          
          <div className="bg-neutral-50 p-4 rounded-lg border border-neutral-200">
            <div className="flex items-center">
              <Calendar className="h-5 w-5 text-red-500 mr-2" />
              <div className="text-sm text-neutral-600">Today's Activity</div>
            </div>
            <div className="text-xl font-semibold mt-1">24 logs</div>
            <div className="text-xs text-green-600 mt-1">+4 from yesterday</div>
          </div>
        </CardContent>
      </Card>

      {/* Filter Section */}
      <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search logs by user, action, entity..." 
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger>
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">Last 7 Days</SelectItem>
              <SelectItem value="month">Last 30 Days</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={userFilter} onValueChange={setUserFilter}>
            <SelectTrigger>
              <SelectValue placeholder="User" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              {uniqueUsers.map(user => (
                <SelectItem key={user.id} value={user.id.toString()}>
                  {user.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              {uniqueActions.map(action => (
                <SelectItem key={action} value={action}>
                  {action.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={entityFilter} onValueChange={setEntityFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Entity Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entities</SelectItem>
              {uniqueEntityTypes.map(entity => (
                <SelectItem key={entity} value={entity}>
                  {entity.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex justify-end mb-4 space-x-2">
        <Button variant="outline" onClick={handleRefreshLogs}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
        <Button variant="outline" onClick={handleExportLogs}>
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>

      {/* Audit Logs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Loading audit logs...
                  </TableCell>
                </TableRow>
              ) : displayLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    No audit logs found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                displayLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap">{formatTimestamp(log.timestamp)}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{log.userFullName}</span>
                        <span className="text-xs text-neutral-500">{log.username} ({log.userRole})</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getActionBadgeClass(log.action)}>
                        {log.action.replace(/_/g, ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="capitalize">{log.entityType.replace(/_/g, ' ')}</span>
                        {log.entityName && <span className="text-xs text-neutral-500">{log.entityName}</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-xs truncate">
                        {Object.entries(log.details).length > 0 ? (
                          <div className="text-xs">
                            {Object.entries(log.details).map(([key, value], idx) => (
                              <div key={idx}>
                                <span className="font-medium capitalize">{key.replace(/_/g, ' ')}</span>: {value}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-500">No additional details</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-mono">{log.ipAddress}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="mt-4 text-xs text-neutral-500 flex items-center">
        <Calendar className="h-3 w-3 mr-1" />
        <span>
          Audit logs are retained for 7 years in compliance with RBI guidelines. 
          All actions are timestamped in IST (UTC+5:30).
        </span>
      </div>
    </MainLayout>
  );
};

export default AuditLogs;
