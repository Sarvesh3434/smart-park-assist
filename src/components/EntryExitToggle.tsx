import { LogIn, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

type Mode = 'entry' | 'exit';

interface EntryExitToggleProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

export const EntryExitToggle = ({ mode, onModeChange }: EntryExitToggleProps) => {
  return (
    <div className="glass-card p-2 inline-flex">
      <button
        onClick={() => onModeChange('entry')}
        className={cn(
          'flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all',
          mode === 'entry'
            ? 'bg-success text-success-foreground shadow-lg'
            : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
        )}
      >
        <LogIn className="w-5 h-5" />
        Entry
      </button>
      <button
        onClick={() => onModeChange('exit')}
        className={cn(
          'flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all',
          mode === 'exit'
            ? 'bg-warning text-warning-foreground shadow-lg'
            : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
        )}
      >
        <LogOut className="w-5 h-5" />
        Exit
      </button>
    </div>
  );
};
