import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FilterIcon, MoreVertical } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';

// Transaction types
export type LoanActivity = {
  id: number;
  borrowerName: string;
  borrowerInitials: string;
  borrowerColor: string;
  loanNumber: string;
  activityType: string;
  amount: number;
  date: Date;
  status: 'Completed' | 'Pending' | 'Failed' | 'Processed' | 'Pending Verification';
};

interface LoanActivityTableProps {
  activities: LoanActivity[];
  isLoading?: boolean;
  onViewAll?: () => void;
}

const LoanActivityTable = ({ activities, isLoading = false, onViewAll }: LoanActivityTableProps) => {
  const [filter, setFilter] = useState<string>('all');

  // Get status badge color
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-success bg-opacity-10 text-success';
      case 'Pending':
      case 'Pending Verification':
        return 'bg-warning bg-opacity-10 text-warning';
      case 'Failed':
        return 'bg-danger bg-opacity-10 text-danger';
      default:
        return 'bg-neutral-200 text-neutral-600';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format date relative to now
  const formatDate = (date: Date) => {
    const distance = formatDistanceToNow(date, { addSuffix: true });
    
    // If it's today, show time
    if (distance.includes('less than a minute') || distance.includes('minute') || 
        distance.includes('hour') || distance.includes('second')) {
      return `Today, ${date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      })}`;
    }
    
    return distance;
  };

  // Filter activities
  const filteredActivities = filter === 'all' 
    ? activities 
    : activities.filter(a => a.activityType.toLowerCase() === filter);

  return (
    <Card className="shadow-sm border border-neutral-200 mb-6">
      <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
        <h3 className="font-medium text-neutral-800">Recent Loan Activities</h3>
        <div className="flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-neutral-500 hover:bg-neutral-100 p-2 rounded">
                <FilterIcon className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFilter('all')}>
                All Activities
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter('drawdown')}>
                Drawdowns
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter('repayment')}>
                Repayments
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter('disbursement')}>
                Disbursements
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter('lien')}>
                Lien Activities
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button variant="ghost" size="sm" className="text-neutral-500 hover:bg-neutral-100 p-2 rounded ml-2">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-neutral-50">
              <th className="py-3 px-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Borrower</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Activity</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Amount</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Date</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-neutral-500">Loading activities...</td>
              </tr>
            ) : filteredActivities.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-neutral-500">No activities found</td>
              </tr>
            ) : (
              filteredActivities.map((activity) => (
                <tr key={activity.id} className="hover:bg-neutral-50">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full bg-${activity.borrowerColor}-100 flex items-center justify-center text-${activity.borrowerColor}-700`}>
                        {activity.borrowerInitials}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium">{activity.borrowerName}</p>
                        <p className="text-xs text-neutral-500">{activity.loanNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="text-sm">{activity.activityType}</span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-sm font-mono">{formatCurrency(activity.amount)}</td>
                  <td className="py-3 px-4 whitespace-nowrap text-sm text-neutral-500">{formatDate(activity.date)}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeClass(activity.status)}`}>
                      {activity.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {onViewAll && (
        <div className="p-4 border-t border-neutral-200 text-right">
          <button 
            className="text-sm text-primary-600 font-medium hover:text-primary-800 flex items-center justify-center ml-auto"
            onClick={onViewAll}
          >
            View All Activities
            <span className="material-icons text-sm ml-1">arrow_forward</span>
          </button>
        </div>
      )}
    </Card>
  );
};

export default LoanActivityTable;
