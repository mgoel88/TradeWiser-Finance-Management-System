import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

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
  
  // Default risk preferences
  const [riskPreferences, setRiskPreferences] = useState<RiskPreference>({
    ltvLow: 70,
    ltvMedium: 80,
    ltvHigh: 85,
    volatilityThreshold: 5,
    marginFrequency: 'weekly'
  });

  // Fetch all commodities
  const { 
    data: commodities = [],
    isLoading: isLoadingCommodities,
    error: commoditiesError 
  } = useQuery<CommodityData[]>({
    queryKey: ['/api/analytics/commodities'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    onError: (error: Error) => {
      toast({
        title: "Failed to load commodities",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Function to get data for a specific commodity
  const getCommodity = (id: string) => {
    return useQuery<CommodityData>({
      queryKey: ['/api/analytics/commodities', id],
      enabled: !!id,
      staleTime: 5 * 60 * 1000, // 5 minutes
      onError: (error: Error) => {
        toast({
          title: "Failed to load commodity data",
          description: error.message,
          variant: "destructive"
        });
      }
    });
  };

  // Mutation to refresh prediction for a commodity
  const { mutate: refreshPrediction, isPending: isRefreshingPrediction } = useMutation({
    mutationFn: async (commodityId: string) => {
      const response = await fetch(`/api/analytics/commodities/${commodityId}/refresh-prediction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to refresh prediction');
      }
      
      return await response.json();
    },
    onSuccess: (data, commodityId) => {
      // Invalidate the commodity query to refetch with the new prediction
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/commodities', commodityId] });
      
      toast({
        title: "Prediction Refreshed",
        description: "The price prediction has been updated with the latest ML model.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Prediction Refresh Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Mutation to calculate portfolio risk
  const { mutate: calculateRisk, isPending: isCalculatingRisk } = useMutation({
    mutationFn: async ({ commodities, quantities }: { commodities: string[], quantities: number[] }) => {
      const response = await fetch('/api/analytics/portfolio-risk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ commodities, quantities })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to calculate portfolio risk');
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Risk Analysis Complete",
        description: "The portfolio risk analysis has been updated.",
      });
      
      return data;
    },
    onError: (error: Error) => {
      toast({
        title: "Risk Analysis Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Function to update risk preferences
  const updateRiskPreference = (key: keyof RiskPreference, value: any) => {
    setRiskPreferences(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Optional: Add debounced saving to server if needed
    toast({
      title: "Preference Updated",
      description: `${key} preference has been updated to ${value}.`
    });
  };

  return {
    // Data
    commodities,
    riskPreferences,
    
    // Loading states
    isLoadingCommodities,
    isRefreshingPrediction,
    isCalculatingRisk,
    
    // Errors
    commoditiesError,
    
    // Functions
    getCommodity,
    refreshPrediction,
    calculateRisk,
    updateRiskPreference
  };
}