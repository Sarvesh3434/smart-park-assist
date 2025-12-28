import { Car, Bike } from 'lucide-react';

export const Header = () => {
  return (
    <header className="glass-card-elevated px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center glow-effect">
            <Car className="w-6 h-6 text-primary" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-secondary flex items-center justify-center">
            <Bike className="w-3 h-3 text-primary" />
          </div>
        </div>
        <div>
          <h1 className="text-xl font-bold gradient-text">SmartPark</h1>
          <p className="text-xs text-muted-foreground">Intelligent Parking System</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
        <span className="text-sm text-muted-foreground">System Online</span>
      </div>
    </header>
  );
};
