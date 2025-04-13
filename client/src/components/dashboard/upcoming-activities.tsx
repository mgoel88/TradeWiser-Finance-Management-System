import { Card } from '@/components/ui/card';

export type UpcomingActivity = {
  id: number;
  title: string;
  description: string;
  date: string;
  icon: string;
  iconColor: string;
};

interface UpcomingActivitiesProps {
  activities?: UpcomingActivity[];
  isLoading?: boolean;
}

const UpcomingActivities = ({ activities, isLoading = false }: UpcomingActivitiesProps) => {
  // Default sample data if none provided
  const defaultActivities: UpcomingActivity[] = [
    {
      id: 1,
      title: 'Interest Calculation',
      description: 'Monthly interest calculation for all active OD accounts',
      date: 'Tomorrow, 12:00 AM',
      icon: 'event',
      iconColor: 'primary'
    },
    {
      id: 2,
      title: 'MTM Price Refresh',
      description: 'Daily price update from commodity exchanges',
      date: 'Daily at 5:00 PM',
      icon: 'sync',
      iconColor: 'accent'
    },
    {
      id: 3,
      title: 'RBI Monthly Report',
      description: 'Regulatory reporting due for previous month',
      date: 'May 5, 2023',
      icon: 'description',
      iconColor: 'secondary'
    }
  ];

  const displayActivities = activities || defaultActivities;

  return (
    <Card className="shadow-sm border border-neutral-200">
      <div className="p-4 border-b border-neutral-200">
        <h3 className="font-medium text-neutral-800">Upcoming Activities</h3>
      </div>
      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-4 text-neutral-500">Loading upcoming activities...</div>
        ) : displayActivities.length === 0 ? (
          <div className="text-center py-4 text-neutral-500">No upcoming activities</div>
        ) : (
          <div className="space-y-4">
            {displayActivities.map((activity, index) => (
              <div key={activity.id} className="flex">
                <div className="w-12 text-center">
                  <div className={`w-10 h-10 rounded-full bg-${activity.iconColor}-100 text-${activity.iconColor}-700 flex items-center justify-center mx-auto`}>
                    <span className="material-icons text-sm">{activity.icon}</span>
                  </div>
                  {index < displayActivities.length - 1 && (
                    <div className="h-full w-px bg-neutral-200 mx-auto my-2"></div>
                  )}
                </div>
                <div className="ml-2">
                  <h4 className="text-sm font-medium">{activity.title}</h4>
                  <p className="text-xs text-neutral-500">{activity.description}</p>
                  <p className="text-xs text-primary-600 mt-1">{activity.date}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

export default UpcomingActivities;
