import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

export type ApprovalItem = {
  id: number;
  type: string;
  borrowerName: string;
  details: string;
  timeAgo: string;
};

interface PendingApprovalsProps {
  approvals?: ApprovalItem[];
  isLoading?: boolean;
}

const PendingApprovals = ({ approvals, isLoading = false }: PendingApprovalsProps) => {
  const [, navigate] = useLocation();

  // Default sample data if none provided
  const defaultApprovals: ApprovalItem[] = [
    {
      id: 1,
      type: 'New Loan Application',
      borrowerName: 'Bharat Kisan Federation',
      details: '₹12,50,000 against Wheat stored at Raigad Warehouse',
      timeAgo: '2 hours ago'
    },
    {
      id: 2,
      type: 'Drawdown Request',
      borrowerName: 'Krishi Farmers Pvt Ltd',
      details: '₹3,20,000 against available limit of ₹7,50,000',
      timeAgo: '4 hours ago'
    },
    {
      id: 3,
      type: 'Warehouse Receipt Verification',
      borrowerName: 'Suncrop Agri Ltd',
      details: 'New WR added for Rice - 250MT at Nagpur Warehouse',
      timeAgo: 'Yesterday'
    }
  ];

  const displayApprovals = approvals || defaultApprovals;

  const handleReview = (id: number, type: string) => {
    // Would navigate to specific approval page or open a modal
    if (type.includes('Loan Application')) {
      navigate('/loan-origination');
    } else if (type.includes('Drawdown')) {
      navigate('/loan-management');
    } else if (type.includes('Warehouse Receipt')) {
      navigate('/warehouse-receipts');
    }
  };

  const handleDetails = (id: number) => {
    // Would show details of the specific item
    navigate(`/loan-management?id=${id}`);
  };

  return (
    <Card className="shadow-sm border border-neutral-200">
      <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
        <h3 className="font-medium text-neutral-800">Pending Approvals</h3>
        <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">4 New</span>
      </div>
      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-4 text-neutral-500">Loading pending approvals...</div>
        ) : displayApprovals.length === 0 ? (
          <div className="text-center py-4 text-neutral-500">No pending approvals</div>
        ) : (
          <div className="space-y-4">
            {displayApprovals.map((approval) => (
              <div key={approval.id} className="p-3 border border-neutral-200 rounded-md hover:bg-neutral-50">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center">
                      <span className="material-icons text-warning mr-2 text-sm">schedule</span>
                      <h4 className="text-sm font-medium">{approval.type}</h4>
                    </div>
                    <p className="text-neutral-500 text-xs mt-1">{approval.borrowerName}</p>
                    <p className="text-neutral-600 text-sm mt-2">{approval.details}</p>
                  </div>
                  <span className="text-xs text-neutral-500">{approval.timeAgo}</span>
                </div>
                <div className="mt-3 flex space-x-2">
                  <Button 
                    size="sm"
                    className="px-3 py-1 bg-primary-600 text-white text-xs rounded hover:bg-primary-700"
                    onClick={() => handleReview(approval.id, approval.type)}
                  >
                    {approval.type.includes('Drawdown') ? 'Approve' : 
                      approval.type.includes('Verification') ? 'Verify' : 'Review'}
                  </Button>
                  <Button 
                    variant="outline"
                    size="sm"
                    className="px-3 py-1 bg-white border border-neutral-300 text-neutral-700 text-xs rounded hover:bg-neutral-100"
                    onClick={() => handleDetails(approval.id)}
                  >
                    {approval.type.includes('Drawdown') ? 'Reject' : 'Details'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

export default PendingApprovals;
