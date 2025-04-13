import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import MainLayout from '@/components/layout/main-layout';
import StatCard from '@/components/dashboard/stat-card';
import AlertSection from '@/components/dashboard/alert-section';
import LoanActivityTable from '@/components/dashboard/loan-activity-table';
import CommodityPriceCard from '@/components/dashboard/commodity-price-card';
import LtvRiskMonitor from '@/components/dashboard/ltv-risk-monitor';
import PendingApprovals from '@/components/dashboard/pending-approvals';
import UpcomingActivities from '@/components/dashboard/upcoming-activities';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { format } from 'date-fns';
import { useLocation } from 'wouter';

const Dashboard = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, navigate] = useLocation();

  // Fetch dashboard data
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/dashboard'],
    retry: 1,
  });

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data. Please try again.',
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  // Mock data for LTV Risk Monitor (would come from backend in production)
  const ltvRiskCategories = [
    { name: 'Safe', range: '<70%', count: 94, percentage: 68, color: 'success' },
    { name: 'Watch', range: '70-75%', count: 23, percentage: 17, color: 'warning' },
    { name: 'Alert', range: '75-80%', count: 8, percentage: 6, color: 'danger' },
    { name: 'Critical', range: '>80%', count: 2, percentage: 1, color: 'danger' },
  ];

  // Sample loan activities (in production this would come from the API)
  const loanActivities = data?.recentTransactions?.map((transaction: any) => ({
    id: transaction.id,
    borrowerName: 'Sample Borrower', // Would be populated from a join in the API
    borrowerInitials: 'SB',
    borrowerColor: 'primary',
    loanNumber: transaction.loanId.toString(), // Would be populated from a join in the API
    activityType: transaction.transactionType,
    amount: parseFloat(transaction.amount),
    date: new Date(transaction.transactionDate),
    status: transaction.status === 'pending' ? 'Pending' : 
            transaction.status === 'completed' ? 'Completed' : 
            transaction.status === 'failed' ? 'Failed' : 'Processed',
  })) || [];

  // Format commodity prices data
  const commodityPrices = data?.commodityPrices?.map((price: any) => ({
    id: price.id,
    commodityName: price.commodityName,
    commodityGrade: price.commodityGrade,
    price: parseFloat(price.price),
    priceChange: parseFloat(price.priceChange) || 0,
    priceChangePercentage: parseFloat(price.priceChangePercentage) || 0,
    unitOfMeasure: price.unitOfMeasure || 'Quintal'
  })) || [];

  const handleViewAllActivities = () => {
    navigate('/loan-management');
  };

  const handleViewAllCommodities = () => {
    navigate('/pricing');
  };

  const handleGenerateRiskReport = () => {
    navigate('/reports');
  };

  const handleViewAlertDetails = () => {
    // This would navigate to a specific alert details page or filter
    // For now we'll just navigate to the loan management page
    navigate('/loan-management');
  };

  return (
    <MainLayout title="Dashboard">
      {/* Alert Section */}
      <AlertSection
        title="Margin Call Alerts"
        message="3 borrowers have LTV above threshold due to price changes in commodities. Review required."
        type="warning"
        actionLabel="View Details"
        onAction={handleViewAlertDetails}
      />
      
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Active Loans"
          value={127}
          icon="account_balance_wallet"
          trend={{ value: "+4.2%", direction: "up", description: "from last month" }}
        />
        
        <StatCard
          title="Total Disbursement"
          value="₹24.7 Cr"
          icon="payments"
          trend={{ value: "+12.1%", direction: "up", description: "from last month" }}
          iconColor="text-secondary-500"
        />
        
        <StatCard
          title="Collateral Value"
          value="₹32.9 Cr"
          icon="inventory_2"
          trend={{ value: "-2.4%", direction: "down", description: "from yesterday" }}
          iconColor="text-accent-500"
        />
        
        <StatCard
          title="Average LTV"
          value="65.3%"
          icon="percent"
          trend={{ value: "", direction: "neutral", description: "Within safe limits" }}
        />
      </div>
      
      {/* Main Dashboard Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Loan Activities & Pending Approvals */}
        <div className="lg:col-span-2">
          <LoanActivityTable
            activities={loanActivities}
            isLoading={isLoading}
            onViewAll={handleViewAllActivities}
          />
          
          <PendingApprovals isLoading={isLoading} />
        </div>
        
        {/* Right Column - Market Updates & LTV Status */}
        <div>
          <CommodityPriceCard
            commodities={commodityPrices}
            lastUpdated={format(new Date(), "MMMM d, yyyy 'at' h:mm a")}
            isLoading={isLoading}
            onViewAll={handleViewAllCommodities}
          />
          
          <LtvRiskMonitor
            categories={ltvRiskCategories}
            isLoading={isLoading}
            onGenerateReport={handleGenerateRiskReport}
          />
          
          <UpcomingActivities isLoading={isLoading} />
        </div>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
