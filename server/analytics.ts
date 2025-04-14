/**
 * Analytics module for commodity price predictions and risk analysis
 * This module provides data and algorithms for Mark-to-Market analytics
 */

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

export interface PortfolioRisk {
  totalValue: number;
  highRiskValue: number;
  mediumRiskValue: number;
  lowRiskValue: number;
  avgVolatility: number;
}

// Generate price history data for a commodity
function generatePriceHistory(startPrice: number, volatility: number): { date: string; price: number }[] {
  const today = new Date();
  const priceHistory = [];
  
  // Generate 7 days of historical prices
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // First day starts with provided price
    if (i === 6) {
      priceHistory.push({ date: dateString, price: startPrice });
      continue;
    }
    
    // Calculate random price change within volatility range
    const prevPrice = priceHistory[priceHistory.length - 1].price;
    const maxChange = prevPrice * (volatility / 100);
    const randomChange = (Math.random() * 2 - 1) * maxChange;
    const newPrice = Math.round(prevPrice + randomChange);
    
    priceHistory.push({ date: dateString, price: newPrice });
  }
  
  return priceHistory;
}

// Generate price predictions for a commodity
function generatePricePredictions(currentPrice: number, volatility: number): PricePrediction[] {
  const today = new Date();
  const predictions = [];
  
  // Generate 7 days of predictions
  for (let i = 1; i <= 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    
    const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Calculate predicted price with increasing uncertainty over time
    const dayFactor = i / 7; // Increases uncertainty over time
    const maxChange = currentPrice * (volatility / 100) * (1 + dayFactor);
    
    // Slight downward or upward trend (biased random walk)
    const trend = (Math.random() > 0.5 ? 1 : -1) * (volatility / 100) * currentPrice * 0.2;
    const predictedChange = trend * i;
    
    const predicted = Math.round(currentPrice + predictedChange);
    const lower = Math.round(predicted - maxChange);
    const upper = Math.round(predicted + maxChange);
    
    predictions.push({
      date: dateString,
      actual: 0, // No actual price for future dates
      predicted,
      lower,
      upper
    });
  }
  
  return predictions;
}

// Database of commodities with their data
const commoditiesData: { [key: string]: CommodityData } = {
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
    currentPrice: 5850,
    volatility: 5.1,
    priceHistory: generatePriceHistory(5950, 5.1),
    predictions: generatePricePredictions(5850, 5.1),
    scenarios: [
      { name: "Portfolio Value", good: 7200000, base: 6840000, bad: 6120000 },
      { name: "LTV Ratio", good: 64, base: 70, bad: 79 },
      { name: "Margin Call Risk", good: 3, base: 10, bad: 28 }
    ],
    correlations: [
      { name: "Rainfall", value: -0.58 },
      { name: "Crude Oil", value: 0.49 },
      { name: "USD/INR", value: 0.41 },
      { name: "MSP", value: 0.81 }
    ]
  },
  maize: {
    name: "Maize",
    id: "maize",
    currentPrice: 1980,
    volatility: 3.8,
    priceHistory: generatePriceHistory(2010, 3.8),
    predictions: generatePricePredictions(1980, 3.8),
    scenarios: [
      { name: "Portfolio Value", good: 5400000, base: 5130000, bad: 4752000 },
      { name: "LTV Ratio", good: 61, base: 66, bad: 74 },
      { name: "Margin Call Risk", good: 2, base: 7, bad: 22 }
    ],
    correlations: [
      { name: "Rainfall", value: -0.69 },
      { name: "Crude Oil", value: 0.41 },
      { name: "USD/INR", value: 0.33 },
      { name: "MSP", value: 0.89 }
    ]
  }
};

// Get data for a specific commodity
export function getCommodityData(id: string): CommodityData | undefined {
  return commoditiesData[id];
}

// Get data for all commodities
export function getAllCommoditiesData(): CommodityData[] {
  return Object.values(commoditiesData);
}

// Refresh price prediction for a commodity (simulate ML model retraining)
export function refreshPricePrediction(id: string): CommodityData | undefined {
  const commodity = commoditiesData[id];
  if (!commodity) return undefined;
  
  // Regenerate predictions with slightly different values
  commodity.predictions = generatePricePredictions(commodity.currentPrice, commodity.volatility);
  
  // Update scenarios based on new predictions
  const priceChange = (commodity.predictions[6].predicted - commodity.currentPrice) / commodity.currentPrice;
  
  // Update scenarios
  commodity.scenarios[0].good = Math.round(commodity.scenarios[0].base * (1 + Math.abs(priceChange) * 2));
  commodity.scenarios[0].bad = Math.round(commodity.scenarios[0].base * (1 - Math.abs(priceChange) * 2));
  
  // Update margin call risk
  if (priceChange > 0) {
    commodity.scenarios[2].good = Math.max(1, Math.round(commodity.scenarios[2].good * 0.8));
    commodity.scenarios[2].bad = Math.max(5, Math.round(commodity.scenarios[2].bad * 0.9));
  } else {
    commodity.scenarios[2].good = Math.min(10, Math.round(commodity.scenarios[2].good * 1.2));
    commodity.scenarios[2].bad = Math.min(40, Math.round(commodity.scenarios[2].bad * 1.1));
  }
  
  return commodity;
}

// Calculate portfolio risk metrics based on commodities and quantities
export function calculatePortfolioRisk(commodities: string[], quantities: number[]): {
  totalValue: number;
  highRiskValue: number;
  mediumRiskValue: number;
  lowRiskValue: number;
  avgVolatility: number;
} {
  if (commodities.length === 0 || commodities.length !== quantities.length) {
    return {
      totalValue: 0,
      highRiskValue: 0,
      mediumRiskValue: 0,
      lowRiskValue: 0,
      avgVolatility: 0
    };
  }

  let totalValue = 0;
  let highRiskValue = 0;
  let mediumRiskValue = 0;
  let lowRiskValue = 0;
  let volatilitySum = 0;
  
  for (let i = 0; i < commodities.length; i++) {
    const commodity = commoditiesData[commodities[i]];
    if (!commodity) continue;
    
    const value = commodity.currentPrice * quantities[i];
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
  }
  
  const avgVolatility = volatilitySum / commodities.length;
  
  return {
    totalValue,
    highRiskValue,
    mediumRiskValue,
    lowRiskValue,
    avgVolatility
  };
}