import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export type CommodityPrice = {
  id: number;
  commodityName: string;
  commodityGrade: string;
  price: number;
  priceChange: number;
  priceChangePercentage: number;
  unitOfMeasure: string;
};

interface CommodityPriceCardProps {
  commodities: CommodityPrice[];
  lastUpdated: string;
  isLoading?: boolean;
  onViewAll?: () => void;
}

const CommodityPriceCard = ({ 
  commodities, 
  lastUpdated, 
  isLoading = false,
  onViewAll 
}: CommodityPriceCardProps) => {

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="shadow-sm border border-neutral-200 mb-6">
      <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
        <h3 className="font-medium text-neutral-800">Commodity Price Updates</h3>
        <span className="text-xs text-neutral-500">Last Updated: {lastUpdated}</span>
      </div>
      
      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-4 text-neutral-500">Loading commodity prices...</div>
        ) : commodities.length === 0 ? (
          <div className="text-center py-4 text-neutral-500">No commodity prices available</div>
        ) : (
          <div className="space-y-4">
            {commodities.map((commodity) => (
              <div key={commodity.id} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center">
                    <span className="material-icons text-accent-600 text-sm">grass</span>
                  </span>
                  <div className="ml-3">
                    <p className="text-sm font-medium">{commodity.commodityName} ({commodity.commodityGrade})</p>
                    <p className="text-xs text-neutral-500">per {commodity.unitOfMeasure}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium font-mono">{formatCurrency(commodity.price)}</p>
                  <p className={`text-xs flex items-center justify-end ${
                    commodity.priceChangePercentage > 0 
                      ? 'text-success' 
                      : commodity.priceChangePercentage < 0 
                        ? 'text-danger' 
                        : 'text-neutral-500'
                  }`}>
                    <span className="material-icons text-xs mr-1">
                      {commodity.priceChangePercentage > 0 
                        ? 'trending_up' 
                        : commodity.priceChangePercentage < 0 
                          ? 'trending_down' 
                          : 'horizontal_rule'}
                    </span>
                    {commodity.priceChangePercentage > 0 ? '+' : ''}
                    {commodity.priceChangePercentage.toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {onViewAll && (
        <div className="p-4 border-t border-neutral-200 text-center">
          <Button 
            variant="link" 
            className="text-sm text-primary-600 font-medium hover:text-primary-800"
            onClick={onViewAll}
          >
            View All Commodities
          </Button>
        </div>
      )}
    </Card>
  );
};

export default CommodityPriceCard;
