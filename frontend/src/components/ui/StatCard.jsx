'use client';

export default function StatCard({ title, value, subtitle, icon: Icon, trend, accent = 'purple' }) {
  const accentStyles = {
    purple: 'bg-purple-50 text-[#5f259f]',
    navy: 'bg-purple-50 text-[#5f259f]',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
  };

  return (
    <div className="fintech-card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 truncate">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl shrink-0 ${accentStyles[accent] || accentStyles.purple}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-100 text-xs font-medium text-emerald-600">
          {trend}
        </div>
      )}
    </div>
  );
}
