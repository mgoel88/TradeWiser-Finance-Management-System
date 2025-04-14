import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BarChart4, 
  TrendingUp, 
  LineChart, 
  AlertTriangle,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  ReferenceLine
} from 'recharts';

// Types for our analytics data
interface PricePrediction {
  date: string;
  actual: number;
  predicted: number;
  lower: number;
  upper: number;
}

interface ScenarioAnalysis {
  name: string;
  good: number;
  base: number;
  bad: number;
}

interface CommodityData {
  name: string;
  id: string;
  currentPrice: number;
  priceHistory: { date: string; price: number }[];
  predictions: PricePrediction[];
  volatility: number;
  scenarios: ScenarioAnalysis[];
  correlations: { name: string; value: number }[];
}

interface RiskPreference {
  ltvLow: number;
  ltvMedium: number;
  ltvHigh: number;
  volatilityThreshold: number;
  marginFrequency: string;
}

const AdvancedAnalytics = () => {
  // State for the selected commodity
  const [selectedCommodity, setSelectedCommodity] = useState<string>("wheat");
  const [activeTab, setActiveTab] = useState<string>("price-prediction");
  
  // Default risk preferences
  const [riskPreferences, setRiskPreferences] = useState<RiskPreference>({
    ltvLow: 70,
    ltvMedium: 80,
    ltvHigh: 85,
    volatilityThreshold: 5,
    marginFrequency: "weekly"
  });

  // Sample data for commodities 
  const commodities: { [key: string]: CommodityData } = {
    wheat: {
      name: "Wheat",
      id: "wheat",
      currentPrice: 2450,
      volatility: 4.2,
      priceHistory: [
        { date: "Apr 1", price: 2530 },
        { date: "Apr 2", price: 2515 },
        { date: "Apr 3", price: 2490 },
        { date: "Apr 4", price: 2505 },
        { date: "Apr 5", price: 2480 },
        { date: "Apr 6", price: 2460 },
        { date: "Apr 7", price: 2450 }
      ],
      predictions: [
        { date: "Apr 8", actual: 0, predicted: 2445, lower: 2420, upper: 2470 },
        { date: "Apr 9", actual: 0, predicted: 2435, lower: 2405, upper: 2465 },
        { date: "Apr 10", actual: 0, predicted: 2430, lower: 2390, upper: 2470 },
        { date: "Apr 11", actual: 0, predicted: 2425, lower: 2380, upper: 2470 },
        { date: "Apr 12", actual: 0, predicted: 2420, lower: 2370, upper: 2470 },
        { date: "Apr 13", actual: 0, predicted: 2415, lower: 2360, upper: 2470 },
        { date: "Apr 14", actual: 0, predicted: 2410, lower: 2350, upper: 2470 }
      ],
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
      priceHistory: [
        { date: "Apr 1", price: 3710 },
        { date: "Apr 2", price: 3720 },
        { date: "Apr 3", price: 3730 },
        { date: "Apr 4", price: 3740 },
        { date: "Apr 5", price: 3745 },
        { date: "Apr 6", price: 3750 },
        { date: "Apr 7", price: 3750 }
      ],
      predictions: [
        { date: "Apr 8", actual: 0, predicted: 3755, lower: 3740, upper: 3770 },
        { date: "Apr 9", actual: 0, predicted: 3760, lower: 3735, upper: 3785 },
        { date: "Apr 10", actual: 0, predicted: 3765, lower: 3730, upper: 3800 },
        { date: "Apr 11", actual: 0, predicted: 3770, lower: 3725, upper: 3815 },
        { date: "Apr 12", actual: 0, predicted: 3775, lower: 3720, upper: 3830 },
        { date: "Apr 13", actual: 0, predicted: 3780, lower: 3715, upper: 3845 },
        { date: "Apr 14", actual: 0, predicted: 3785, lower: 3710, upper: 3860 }
      ],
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
      priceHistory: [
        { date: "Apr 1", price: 4520 },
        { date: "Apr 2", price: 4480 },
        { date: "Apr 3", price: 4450 },
        { date: "Apr 4", price: 4400 },
        { date: "Apr 5", price: 4380 },
        { date: "Apr 6", price: 4340 },
        { date: "Apr 7", price: 4320 }
      ],
      predictions: [
        { date: "Apr 8", actual: 0, predicted: 4300, lower: 4250, upper: 4350 },
        { date: "Apr 9", actual: 0, predicted: 4280, lower: 4210, upper: 4350 },
        { date: "Apr 10", actual: 0, predicted: 4260, lower: 4170, upper: 4350 },
        { date: "Apr 11", actual: 0, predicted: 4240, lower: 4130, upper: 4350 },
        { date: "Apr 12", actual: 0, predicted: 4220, lower: 4090, upper: 4350 },
        { date: "Apr 13", actual: 0, predicted: 4200, lower: 4050, upper: 4350 },
        { date: "Apr 14", actual: 0, predicted: 4180, lower: 4010, upper: 4350 }
      ],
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
    }
  };

  const handleRiskPreferenceChange = (key: keyof RiskPreference, value: any) => {
    setRiskPreferences({
      ...riskPreferences,
      [key]: value
    });
  };

  // Get the selected commodity data
  const selectedCommodityData = commodities[selectedCommodity];

  // Prepare price history + prediction data
  const combinedPriceData = [
    ...selectedCommodityData.priceHistory.map(item => ({
      date: item.date,
      actual: item.price,
      predicted: null,
      lower: null,
      upper: null
    })),
    ...selectedCommodityData.predictions
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Advanced Analytics and Predictive Modeling</h2>
        <Select
          value={selectedCommodity}
          onValueChange={setSelectedCommodity}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select commodity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="wheat">Wheat</SelectItem>
            <SelectItem value="rice">Rice</SelectItem>
            <SelectItem value="soybean">Soybean</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500">Current Price</p>
                <h3 className="text-2xl font-bold">₹{selectedCommodityData.currentPrice}/quintal</h3>
              </div>
              <TrendingUp className={`h-8 w-8 ${
                selectedCommodityData.priceHistory[0].price > selectedCommodityData.priceHistory[6].price
                  ? 'text-red-500'
                  : 'text-green-500'
              }`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500">7-Day Forecast</p>
                <h3 className="text-2xl font-bold">₹{selectedCommodityData.predictions[6].predicted}/quintal</h3>
              </div>
              <LineChart className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500">Price Volatility</p>
                <h3 className="text-2xl font-bold">{selectedCommodityData.volatility}%</h3>
              </div>
              <AlertTriangle className={`h-8 w-8 ${
                selectedCommodityData.volatility > 5 
                  ? 'text-red-500' 
                  : selectedCommodityData.volatility > 3 
                    ? 'text-yellow-500' 
                    : 'text-green-500'
              }`} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3">
          <TabsTrigger value="price-prediction">Price Prediction</TabsTrigger>
          <TabsTrigger value="scenario-analysis">Scenario Analysis</TabsTrigger>
          <TabsTrigger value="risk-thresholds">Risk Thresholds</TabsTrigger>
        </TabsList>

        <TabsContent value="price-prediction" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>ML-Based Price Prediction</CardTitle>
              <CardDescription>
                7-day price forecast with confidence intervals using machine learning
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={combinedPriceData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={['dataMin - 100', 'dataMax + 100']} />
                    <Tooltip />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      fillOpacity={0.3}
                      name="Actual Price"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="#82ca9d" 
                      fill="#82ca9d"
                      fillOpacity={0.3}
                      name="Predicted Price"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="upper" 
                      stroke="transparent" 
                      fill="#82ca9d"
                      fillOpacity={0.1}
                      name="Upper Bound"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="lower" 
                      stroke="transparent" 
                      fill="#82ca9d"
                      fillOpacity={0.1}
                      name="Lower Bound"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-neutral-500 mb-2">Price Drivers</h3>
                  <div className="space-y-2">
                    {selectedCommodityData.correlations.map(correlation => (
                      <div key={correlation.name} className="flex justify-between">
                        <span>{correlation.name}</span>
                        <span className={`font-medium ${
                          correlation.value > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {correlation.value > 0 ? '+' : ''}{correlation.value.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-neutral-500 mb-2">Prediction Insights</h3>
                  <div className="space-y-1 text-sm">
                    <p>• Price trend is {
                      selectedCommodityData.predictions[0].predicted > selectedCommodityData.predictions[6].predicted
                        ? <span className="text-red-600">declining</span>
                        : <span className="text-green-600">rising</span>
                    } over the next 7 days</p>
                    <p>• Volatility is {
                      selectedCommodityData.volatility > 5 
                        ? <span className="text-red-600">high</span> 
                        : selectedCommodityData.volatility > 3 
                          ? <span className="text-yellow-600">moderate</span> 
                          : <span className="text-green-600">low</span>
                    } compared to historical levels</p>
                    <p>• MSP has the strongest influence on price movements</p>
                    <p>• Recommended: {
                      selectedCommodityData.volatility > 5 
                        ? <span className="font-medium">Daily price monitoring</span>
                        : <span className="font-medium">Weekly price monitoring</span>
                    }</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button variant="outline" className="flex items-center">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Prediction
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scenario-analysis" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Scenario Analysis</CardTitle>
              <CardDescription>
                Impact of price movements on portfolio value and risk metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={selectedCommodityData.scenarios}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="good" name="Best Case" fill="#82ca9d" />
                    <Bar dataKey="base" name="Base Case" fill="#8884d8" />
                    <Bar dataKey="bad" name="Worst Case" fill="#ff7f7f" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-green-200 bg-green-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-green-800">Best Case</CardTitle>
                    <CardDescription className="text-green-700">
                      Price increase of 5%
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-sm">Portfolio Value</span>
                        <span className="font-medium">₹{(selectedCommodityData.scenarios[0].good/100000).toFixed(2)} L</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">LTV Ratio</span>
                        <span className="font-medium">{selectedCommodityData.scenarios[1].good}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Margin Call Risk</span>
                        <span className="font-medium">{selectedCommodityData.scenarios[2].good}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 bg-blue-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-blue-800">Base Case</CardTitle>
                    <CardDescription className="text-blue-700">
                      Current price levels
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-sm">Portfolio Value</span>
                        <span className="font-medium">₹{(selectedCommodityData.scenarios[0].base/100000).toFixed(2)} L</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">LTV Ratio</span>
                        <span className="font-medium">{selectedCommodityData.scenarios[1].base}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Margin Call Risk</span>
                        <span className="font-medium">{selectedCommodityData.scenarios[2].base}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-red-200 bg-red-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-red-800">Worst Case</CardTitle>
                    <CardDescription className="text-red-700">
                      Price decrease of 10%
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-sm">Portfolio Value</span>
                        <span className="font-medium">₹{(selectedCommodityData.scenarios[0].bad/100000).toFixed(2)} L</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">LTV Ratio</span>
                        <span className="font-medium">{selectedCommodityData.scenarios[1].bad}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Margin Call Risk</span>
                        <span className="font-medium">{selectedCommodityData.scenarios[2].bad}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6">
                <h3 className="text-sm font-medium text-neutral-500 mb-2">Recommended Actions</h3>
                <div className="space-y-2">
                  <div className="flex items-start">
                    <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 mr-2"></div>
                    <p className="text-sm">
                      {selectedCommodityData.volatility > 5 
                        ? "Consider hedging exposure through derivatives for highly volatile commodity"
                        : "Monitor price movements closely as volatility is moderate"}
                    </p>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5 mr-2"></div>
                    <p className="text-sm">
                      {selectedCommodityData.scenarios[1].bad > 75
                        ? "Review collateral requirements for high-LTV loans in worst-case scenario"
                        : "Current LTV levels are within acceptable range even in worst-case scenario"}
                    </p>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 mr-2"></div>
                    <p className="text-sm">
                      Stress test the portfolio regularly with updated price predictions
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk-thresholds" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Customizable Risk Thresholds</CardTitle>
              <CardDescription>
                Configure risk parameters and monitoring preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <h3 className="text-sm font-medium">LTV Risk Thresholds</h3>
                      <span className="text-sm text-neutral-500">
                        Low: &lt;{riskPreferences.ltvLow}% | Medium: {riskPreferences.ltvLow}-{riskPreferences.ltvMedium}% | High: &gt;{riskPreferences.ltvMedium}%
                      </span>
                    </div>
                    
                    <div className="mb-6">
                      <label className="text-sm text-neutral-500 mb-1 block">Low-Medium Threshold</label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[riskPreferences.ltvLow]}
                          min={50}
                          max={85}
                          step={1}
                          onValueChange={(value) => handleRiskPreferenceChange('ltvLow', value[0])}
                          className="flex-grow"
                        />
                        <span className="w-10 text-right">{riskPreferences.ltvLow}%</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm text-neutral-500 mb-1 block">Medium-High Threshold</label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[riskPreferences.ltvMedium]}
                          min={riskPreferences.ltvLow}
                          max={90}
                          step={1}
                          onValueChange={(value) => handleRiskPreferenceChange('ltvMedium', value[0])}
                          className="flex-grow"
                        />
                        <span className="w-10 text-right">{riskPreferences.ltvMedium}%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium mb-2">Volatility Alert Threshold</h3>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[riskPreferences.volatilityThreshold]}
                        min={1}
                        max={10}
                        step={0.5}
                        onValueChange={(value) => handleRiskPreferenceChange('volatilityThreshold', value[0])}
                        className="flex-grow"
                      />
                      <span className="w-10 text-right">{riskPreferences.volatilityThreshold}%</span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">
                      Receive alerts when price volatility exceeds this threshold
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium mb-2">Margin Call Frequency</h3>
                    <Select
                      value={riskPreferences.marginFrequency}
                      onValueChange={(value) => handleRiskPreferenceChange('marginFrequency', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="biweekly">Bi-weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-2">Risk Visualization</h3>
                    <div className="h-52 border rounded-md p-4 bg-neutral-50">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={[
                          { ltv: 50, risk: 0 },
                          { ltv: riskPreferences.ltvLow, risk: 0 },
                          { ltv: riskPreferences.ltvMedium, risk: 50 },
                          { ltv: riskPreferences.ltvHigh, risk: 75 },
                          { ltv: 100, risk: 100 }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            dataKey="ltv" 
                            label={{ value: 'LTV Ratio (%)', position: 'insideBottom', offset: -5 }} 
                          />
                          <YAxis 
                            label={{ value: 'Risk Level', angle: -90, position: 'insideLeft' }} 
                          />
                          <Tooltip />
                          <Area 
                            type="monotone" 
                            dataKey="risk" 
                            stroke="#ff7f7f" 
                            fill="#ff7f7f" 
                            fillOpacity={0.5} 
                          />
                          <ReferenceLine x={riskPreferences.ltvLow} stroke="green" label="Low" />
                          <ReferenceLine x={riskPreferences.ltvMedium} stroke="orange" label="Medium" />
                          <ReferenceLine x={riskPreferences.ltvHigh} stroke="red" label="High" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium mb-2">Current Portfolio Distribution</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between mb-1 text-sm">
                          <span>High Risk (&gt;{riskPreferences.ltvMedium}% LTV)</span>
                          <span className="font-medium">13.4%</span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2">
                          <div className="bg-red-500 h-2 rounded-full" style={{ width: '13.4%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1 text-sm">
                          <span>Medium Risk ({riskPreferences.ltvLow}-{riskPreferences.ltvMedium}% LTV)</span>
                          <span className="font-medium">25.3%</span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2">
                          <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '25.3%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1 text-sm">
                          <span>Low Risk (&lt;{riskPreferences.ltvLow}% LTV)</span>
                          <span className="font-medium">61.3%</span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: '61.3%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <Button variant="outline">Reset to Defaults</Button>
                <Button>Save Preferences</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedAnalytics;