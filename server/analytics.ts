// Server-side analytics functions for commodity price prediction and risk calculations
import { subDays, format } from 'date-fns';

// Types for our analytics data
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

// Mock commodities data
const COMMODITIES_DATA: Record<string, CommodityData> = {
  wheat: {
    name: "Wheat",
    id: "wheat",
    currentPrice: 2450,
    volatility: 4.2,
    priceHistory: generatePriceHistory(2530, 4.2),
    predictions: generatePricePredictions(2450, 4.2),
    scenarios: [
      { name: "Portfolio Value", good: 6500000, base: 6125000, bad: 5500000 },
      { name: "LTV Ratio", good: 62, base: 68, bad: 76 },
      { name: "Margin Call Risk", good: 2, base: 8, bad: 25 }
    ],
    correlations: [
      { name: "Rainfall", value: -0.72 },
      { name: "Crude Oil", value: 0.45 },
      { name: "USD/INR", value: 0.38 },
      { name: "MSP", value: 0.92 }
    ]
  },
  rice: {
    name: "Rice",
    id: "rice",
    currentPrice: 3750,
    volatility: 2.8,
    priceHistory: generatePriceHistory(3710, 2.8),
    predictions: generatePricePredictions(3750, 2.8),
    scenarios: [
      { name: "Portfolio Value", good: 8000000, base: 7875000, bad: 7500000 },
      { name: "LTV Ratio", good: 59, base: 64, bad: 72 },
      { name: "Margin Call Risk", good: 1, base: 4, bad: 18 }
    ],
    correlations: [
      { name: "Rainfall", value: -0.65 },
      { name: "Crude Oil", value: 0.31 },
      { name: "USD/INR", value: 0.42 },
      { name: "MSP", value: 0.88 }
    ]
  },
  soybean: {
    name: "Soybean",
    id: "soybean",
    currentPrice: 4320,
    volatility: 6.5,
    priceHistory: generatePriceHistory(4520, 6.5),
    predictions: generatePricePredictions(4320, 6.5),
    scenarios: [
      { name: "Portfolio Value", good: 14500000, base: 13824000, bad: 12000000 },
      { name: "LTV Ratio", good: 65, base: 71, bad: 82 },
      { name: "Margin Call Risk", good: 5, base: 12, bad: 35 }
    ],
    correlations: [
      { name: "Rainfall", value: -0.68 },
      { name: "Crude Oil", value: 0.52 },
      { name: "USD/INR", value: 0.48 },
      { name: "MSP", value: 0.85 }
    ]
  },
  cotton: {
    name: "Cotton",
    id: "cotton",
    currentPrice: 7850,
    volatility: 5.4,
    priceHistory: generatePriceHistory(7950, 5.4),
    predictions: generatePricePredictions(7850, 5.4),
    scenarios: [
      { name: "Portfolio Value", good: 12500000, base: 11812500, bad: 10500000 },
      { name: "LTV Ratio", good: 60, base: 67, bad: 78 },
      { name: "Margin Call Risk", good: 3, base: 9, bad: 28 }
    ],
    correlations: [
      { name: "Rainfall", value: -0.59 },
      { name: "Crude Oil", value: 0.41 },
      { name: "USD/INR", value: 0.36 },
      { name: "MSP", value: 0.78 }
    ]
  },
  maize: {
    name: "Maize",
    id: "maize",
    currentPrice: 1920,
    volatility: 3.8,
    priceHistory: generatePriceHistory(1960, 3.8),
    predictions: generatePricePredictions(1920, 3.8),
    scenarios: [
      { name: "Portfolio Value", good: 5800000, base: 5376000, bad: 4700000 },
      { name: "LTV Ratio", good: 63, base: 69, bad: 77 },
      { name: "Margin Call Risk", good: 2, base: 7, bad: 22 }
    ],
    correlations: [
      { name: "Rainfall", value: -0.66 },
      { name: "Crude Oil", value: 0.39 },
      { name: "USD/INR", value: 0.35 },
      { name: "MSP", value: 0.82 }
    ]
  }
};

// Generate realistic price history for the last 7 days
function generatePriceHistory(startPrice: number, volatility: number): { date: string; price: number }[] {
  const history = [];
  let currentPrice = startPrice;
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = subDays(today, i + 1);
    const formattedDate = format(date, 'MMM d');
    const priceChange = (Math.random() - 0.5) * 2 * (volatility / 100) * currentPrice;
    currentPrice = Math.round(currentPrice + priceChange);
    history.push({ date: formattedDate, price: currentPrice });
  }

  return history;
}

// Generate price predictions for the next 7 days
function generatePricePredictions(currentPrice: number, volatility: number): PricePrediction[] {
  const predictions = [];
  let predictedPrice = currentPrice;
  const today = new Date();
  
  // Generate simple trend for prediction (slightly declining or rising)
  const trendFactor = Math.random() < 0.5 ? -0.5 : 0.5;
  
  for (let i = 0; i < 7; i++) {
    const date = subDays(today, -i - 1); // Future dates
    const formattedDate = format(date, 'MMM d');
    
    const dailyChange = (trendFactor * volatility / 100) * predictedPrice;
    predictedPrice = Math.round(predictedPrice + dailyChange);
    
    // Calculate confidence intervals based on volatility
    const interval = (volatility / 100) * predictedPrice * (i + 1) / 2; // Widens with time
    
    predictions.push({
      date: formattedDate,
      actual: 0, // Actual price is unknown for future dates
      predicted: predictedPrice,
      lower: Math.round(predictedPrice - interval),
      upper: Math.round(predictedPrice + interval)
    });
  }
  
  return predictions;
}

// Get commodity data by ID
export function getCommodityData(id: string): CommodityData | undefined {
  return COMMODITIES_DATA[id];
}

// Get all commodities data
export function getAllCommoditiesData(): CommodityData[] {
  return Object.values(COMMODITIES_DATA);
}

// Refresh price prediction for a specific commodity
export function refreshPricePrediction(id: string): CommodityData | undefined {
  const commodity = COMMODITIES_DATA[id];
  if (!commodity) return undefined;
  
  // Update with new predictions
  commodity.predictions = generatePricePredictions(commodity.currentPrice, commodity.volatility);
  
  return commodity;
}

// Calculate risk metrics for a portfolio of commodities
export function calculatePortfolioRisk(commodities: string[], quantities: number[]): {
  totalValue: number;
  highRiskValue: number;
  mediumRiskValue: number;
  lowRiskValue: number;
  avgVolatility: number;
} {
  let totalValue = 0;
  let highRiskValue = 0;
  let mediumRiskValue = 0;
  let lowRiskValue = 0;
  let volatilitySum = 0;
  
  commodities.forEach((id, index) => {
    const commodity = COMMODITIES_DATA[id];
    if (!commodity) return;
    
    const quantity = quantities[index];
    const value = commodity.currentPrice * quantity;
    
    totalValue += value;
    volatilitySum += commodity.volatility;
    
    // Categorize risk based on volatility
    if (commodity.volatility > 5) {
      highRiskValue += value;
    } else if (commodity.volatility > 3) {
      mediumRiskValue += value;
    } else {
      lowRiskValue += value;
    }
  });
  
  const avgVolatility = volatilitySum / commodities.length;
  
  return {
    totalValue,
    highRiskValue,
    mediumRiskValue,
    lowRiskValue,
    avgVolatility
  };
}