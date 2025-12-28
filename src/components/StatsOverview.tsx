import { useParkingStore } from '@/hooks/useParkingStore';
import { FLOOR_CONFIG } from '@/types/parking';
import { Car, Bike, TrendingUp, Clock } from 'lucide-react';

export const StatsOverview = () => {
  const { sessions, getFloorStats } = useParkingStore();
  
  const activeSessions = sessions.filter((s) => !s.exitTime);
  const twoWheelerStats = {
    available: getFloorStats(0).available + getFloorStats(1).available,
    total: getFloorStats(0).total + getFloorStats(1).total,
  };
  const fourWheelerStats = {
    available: getFloorStats(2).available + getFloorStats(3).available,
    total: getFloorStats(2).total + getFloorStats(3).total,
  };

  const stats = [
    {
      label: '2-Wheeler Slots',
      value: twoWheelerStats.available,
      total: twoWheelerStats.total,
      icon: Bike,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: '4-Wheeler Slots',
      value: fourWheelerStats.available,
      total: fourWheelerStats.total,
      icon: Car,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      label: 'Active Sessions',
      value: activeSessions.length,
      icon: Clock,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      label: 'Today\'s Revenue',
      value: `₹${sessions.filter((s) => s.isPaid).reduce((acc, s) => acc + (s.amount || 0), 0)}`,
      icon: TrendingUp,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className="stat-card animate-fade-in"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex items-center justify-between">
            <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            {stat.total && (
              <span className="text-xs text-muted-foreground">
                / {stat.total}
              </span>
            )}
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
