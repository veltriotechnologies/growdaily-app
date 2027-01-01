'use client';

import { useEffect, useState } from 'react';
import StatusBadge from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { investmentService } from '@/services/investment.service';
import { formatCurrency, formatDate } from '@/utils/format';

export default function InvestmentsPage() {
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    investmentService
      .getInvestments()
      .then((res) => setInvestments(res.data || res || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Investments</h2>
        <p className="text-sm text-slate-500">Track active, matured, and completed product investments.</p>
      </div>

      <div className="fintech-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Plan</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Rate</th>
                <th className="px-5 py-3.5">Interest Earned</th>
                <th className="px-5 py-3.5">Start / Maturity</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {investments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-slate-500">
                    No investments found.
                  </td>
                </tr>
              ) : (
                investments.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">#{inv.id}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{inv.productName}</td>
                    <td className="px-5 py-3.5 text-slate-600">{inv.planName}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">{formatCurrency(inv.amount)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{inv.interestRate}%</td>
                    <td className="px-5 py-3.5 font-semibold text-emerald-600">+{formatCurrency(inv.interestEarned)}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(inv.startDate)} → {formatDate(inv.maturityDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
