'use client';

export default function BrandLogo({ dark = false, subtitle }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5F259F] to-[#8B5CF6] flex items-center justify-center shadow-md shadow-purple-900/20 shrink-0">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-5 h-5 text-white"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
          <path d="M6 20h12" className="text-emerald-300" stroke="currentColor" />
        </svg>
      </div>
      <div>
        <span className={`font-bold text-lg tracking-tight block leading-none ${dark ? 'text-slate-900' : 'text-white'}`}>
          GrowDaily
        </span>
        {subtitle && (
          <span className={`text-[11px] font-medium ${dark ? 'text-[#5F259F]' : 'text-purple-200'}`}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
