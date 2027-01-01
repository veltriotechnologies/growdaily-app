'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, CalendarDays, CalendarRange, ArrowLeft } from 'lucide-react';
import { getPlans, fetchPlansFromDb } from '@/utils/plansStore';

const THEME_STYLES = {
  purple: { icon: Calendar, headerBg: 'bg-gradient-to-r from-[#2e1065] to-[#5f259f]' },
  emerald: { icon: CalendarDays, headerBg: 'bg-gradient-to-r from-emerald-700 to-emerald-500' },
  indigo: { icon: CalendarRange, headerBg: 'bg-gradient-to-r from-indigo-800 to-indigo-600' },
};

export default function AllPlansPage() {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    setPlans(getPlans());
    fetchPlansFromDb().then((dbPlans) => setPlans(dbPlans));
  }, []);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">All Investment Plans</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare Daily, Weekly, and Monthly withdrawal plans and their net In-Hand returns.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const style = THEME_STYLES[plan.theme] || THEME_STYLES.purple;
          const Icon = style.icon;
          return (
            <div
              key={plan.key}
              className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden flex flex-col"
            >
              <div className={`${style.headerBg} text-white p-4 flex items-center gap-3`}>
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-base leading-tight">{plan.title}</h2>
                  <p className="text-xs text-white/80">{plan.subtitle}</p>
                </div>
              </div>

              <div className="p-4 flex-1 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                      <th className="py-2 text-left font-semibold">Deposit</th>
                      <th className="py-2 text-right font-semibold">Interest</th>
                      <th className="py-2 text-right font-semibold">GST &amp; Chg</th>
                      <th className="py-2 text-right font-semibold">In Hand</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {plan.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-purple-50/40">
                        <td className="py-2.5 font-semibold text-slate-800">₹{Number(row.deposit).toLocaleString('en-IN')}</td>
                        <td className="py-2.5 text-right text-slate-600">{row.interest}</td>
                        <td className="py-2.5 text-right text-rose-500">-{row.charges}</td>
                        <td className="py-2.5 text-right font-bold text-emerald-600">{row.inHand}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
