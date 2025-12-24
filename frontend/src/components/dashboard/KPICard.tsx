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
    red: 'bg-red-50 text-red-700 border-red-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    yellow: 'bg-amber-50 text-amber-700 border-amber-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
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
        <div className={`p-2 rounded-lg bg-white/50`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

