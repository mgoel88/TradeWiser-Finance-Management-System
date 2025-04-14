import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

// Types for analytics data
export interface PricePrediction {
  date: string;
  actual: number;
  predicted: number;
  lower: number;
  upper: number;
}

export interface ScenarioAnalysis {
  name: string;
  good: number;
  base: number;
  bad: number;
}

export interface CommodityData {
  name: string;
  id: string;
  currentPrice: number;
  priceHistory: { date: string; price: number }[];
  predictions: PricePrediction[];
  volatility: number;
  scenarios: ScenarioAnalysis[];
  correlations: { name: string; value: number }[];
}

export interface RiskPreference {
  ltvLow: number;
  ltvMedium: number;
  ltvHigh: number;
  volatilityThreshold: number;
  marginFrequency: string;
}

export interface PortfolioRisk {
  totalValue: number;
  highRiskValue: number;
  mediumRiskValue: number;
  lowRiskValue: number;
  avgVolatility: number;
}

/**
 * Custom hook for working with commodity price analytics data
 */
export function useAnalytics() {
  const { toast } = useToast();
  const [riskPreferences, setRiskPreferences] = useState<RiskPreference>({
    ltvLow: 70,
    ltvMedium: 80,
    ltvHigh: 85,
    volatilityThreshold: 5,
    marginFrequency: "weekly"
  });

  // Get all commodities data
  const {
    data: commodities = [],
    isLoading: isLoadingCommodities,
    error: commoditiesError,
  } = useQuery<CommodityData[]>({
    queryKey: ['/api/analytics/commodities'],
  });

  // Get a specific commodity by ID
  const getCommodity = (id: string) => {
    return useQuery<CommodityData>({
      queryKey: ['/api/analytics/commodities', id],
      enabled: !!id,
    });
  };

  // Mutation to refresh price prediction for a commodity
  const refreshPredictionMutation = useMutation({
    mutationFn: async (commodityId: string) => {
      const res = await apiRequest('POST', `/api/analytics/commodities/${commodityId}/refresh-prediction`);
      return await res.json();
    },
    onSuccess: (data, variables) => {
      // Update the cache with the new prediction data
      queryClient.setQueryData(['/api/analytics/commodities', variables], data);
      
      // Also update the commodities list to reflect the changes
      queryClient.setQueryData<CommodityData[]>(['/api/analytics/commodities'], 
        (oldData) => {
          if (!oldData) return [data];
          return oldData.map(commodity => 
            commodity.id === variables ? data : commodity
          );
        }
      );

      toast({
        title: "Prediction Refreshed",
        description: `Updated price forecast for ${data.name}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Refresh Failed",
        description: `Unable to refresh prediction: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Mutation to calculate portfolio risk
  const calculateRiskMutation = useMutation({
    mutationFn: async ({ commodities, quantities }: { commodities: string[], quantities: number[] }) => {
      const res = await apiRequest('POST', '/api/analytics/portfolio-risk', { commodities, quantities });
      return await res.json() as PortfolioRisk;
    },
    onError: (error: Error) => {
      toast({
        title: "Risk Calculation Failed",
        description: `Unable to calculate portfolio risk: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Update risk preferences
  const updateRiskPreference = (key: keyof RiskPreference, value: any) => {
    setRiskPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return {
    // Data
    commodities,
    riskPreferences,
    
    // Status
    isLoadingCommodities,
    commoditiesError,
    
    // Actions
    getCommodity,
    refreshPrediction: refreshPredictionMutation.mutate,
    isRefreshingPrediction: refreshPredictionMutation.isPending,
    calculateRisk: calculateRiskMutation.mutate,
    isCalculatingRisk: calculateRiskMutation.isPending,
    riskResults: calculateRiskMutation.data,
    updateRiskPreference,
  };
}