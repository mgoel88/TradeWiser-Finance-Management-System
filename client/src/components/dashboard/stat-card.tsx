import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: {
    value: string;
    direction: 'up' | 'down' | 'neutral';
    description?: string;
  };
  iconColor?: string;
}

const StatCard = ({ title, value, icon, trend, iconColor = "text-primary-500" }: StatCardProps) => {
  const getTrendColor = (direction: 'up' | 'down' | 'neutral') => {
    switch (direction) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-danger';
      default:
        return 'text-neutral-500';
    }
  };

  const getTrendIcon = (direction: 'up' | 'down' | 'neutral') => {
    switch (direction) {
      case 'up':
        return 'trending_up';
      case 'down':
        return 'trending_down';
      default:
        return 'horizontal_rule';
    }
  };

  return (
    <Card className="shadow-sm border border-neutral-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-neutral-500 text-sm font-medium">{title}</h3>
          <span className={`material-icons ${iconColor}`}>{icon}</span>
        </div>
        <div className="mt-2">
          <p className="text-2xl font-semibold">{value}</p>
          {trend && (
            <p className={`text-xs ${getTrendColor(trend.direction)} flex items-center mt-1`}>
              <span className="material-icons text-sm mr-1">{getTrendIcon(trend.direction)}</span>
              <span>{trend.value}{trend.description ? ` ${trend.description}` : ''}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
