import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export type LtvRiskCategory = {
  name: string;
  range: string;
  count: number;
  percentage: number;
  color: string;
};

interface LtvRiskMonitorProps {
  categories: LtvRiskCategory[];
  isLoading?: boolean;
  onGenerateReport?: () => void;
}

const LtvRiskMonitor = ({ 
  categories, 
  isLoading = false,
  onGenerateReport 
}: LtvRiskMonitorProps) => {
  return (
    <Card className="shadow-sm border border-neutral-200 mb-6">
      <div className="p-4 border-b border-neutral-200">
        <h3 className="font-medium text-neutral-800">LTV Risk Monitor</h3>
      </div>
      
      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-4 text-neutral-500">Loading LTV data...</div>
        ) : categories.length === 0 ? (
          <div className="text-center py-4 text-neutral-500">No LTV data available</div>
        ) : (
          categories.map((category, index) => (
            <div key={index} className="mb-4 last:mb-0">
              <div className="flex justify-between mb-2">
                <span className="text-xs text-neutral-600">{category.name} ({category.range})</span>
                <span className="text-xs font-medium">{category.count} loans</span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-2">
                <div 
                  className={`bg-${category.color} h-2 rounded-full`} 
                  style={{ width: `${category.percentage}%` }}
                ></div>
              </div>
            </div>
          ))
        )}
      </div>
      
      {onGenerateReport && (
        <div className="p-4 border-t border-neutral-200">
          <Button 
            className="w-full py-2 px-4 bg-primary-600 text-white text-sm font-medium rounded hover:bg-primary-700"
            onClick={onGenerateReport}
          >
            Generate Risk Report
          </Button>
        </div>
      )}
    </Card>
  );
};

export default LtvRiskMonitor;
