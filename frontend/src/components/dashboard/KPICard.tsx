import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: 'red' | 'green' | 'blue' | 'yellow' | 'purple';
  subtext?: string;
  onClick?: () => void;
}

export default function KPICard({ title, value, icon: Icon, color, subtext, onClick }: KPICardProps) {
  const colorClasses = {
    red: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800',
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
    yellow: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
  };

  return (
    <div 
      className={`p-4 rounded-xl border transition-all ${colorClasses[color]} ${onClick ? 'cursor-pointer hover:shadow-md' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80 mb-1">{title}</p>
          <h3 className="text-2xl font-bold">{value}</h3>
          {subtext && <p className="text-xs mt-1 opacity-70">{subtext}</p>}
        </div>
        <div className={`p-2 rounded-lg bg-white/50 dark:bg-black/20`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

