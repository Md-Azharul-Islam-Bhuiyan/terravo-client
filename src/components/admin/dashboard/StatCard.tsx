import { TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  changeLabel?: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  sparkData?: number[];
  sparkColor?: string;
}

export default function StatCard({
  title,
  value,
  change,
  changeLabel = 'vs last month',
  icon: Icon,
  iconColor,
  iconBg,
  sparkData = [],
  sparkColor = '#3b82f6',
}: StatCardProps) {
  const isPositive = change >= 0;
  const chartData = sparkData.map((v, i) => ({ v, i }));

  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 hover:border-slate-300 dark:hover:border-slate-700/60 shadow-sm transition-all duration-200 group relative overflow-hidden">
      {/* Subtle gradient glow on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-11 h-11 ${iconBg} rounded-xl flex items-center justify-center shadow-md`}>
            <Icon className={iconColor} size={20} />
          </div>
          {sparkData.length > 1 && (
            <div className="w-20 h-10">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id={`spark-${title.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={sparkColor} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={sparkColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={sparkColor}
                    strokeWidth={1.5}
                    fill={`url(#spark-${title.replace(/\s/g, '')})`}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{title}</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white leading-none mb-2">{value}</p>
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-0.5 text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                isPositive
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
              }`}
            >
              {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {isPositive ? '+' : ''}{change}%
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">{changeLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
