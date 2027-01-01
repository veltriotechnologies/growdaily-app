'use client';

import { useEffect, useState } from 'react';
import StatusBadge from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { investmentService } from '@/services/investment.service';
import { formatCurrency, formatDateTime } from '@/utils/format';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    investmentService
      .getTransactions()
      .then((res) => setTransactions(res.data || res || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Wallet Ledger & Transactions</h2>
        <p className="text-sm text-slate-500">Complete immutable history of deposits, investments, interest credits, and withdrawals.</p>
      </div>

      <div className="fintech-card overflow-hidden">
        {/* Mobile Card View */}
        <div className="sm:hidden divide-y divide-slate-100">
          {transactions.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">No transactions yet.</p>
          ) : (
            transactions.map((tx) => (
              <div key={tx.transactionId || tx.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-900">{tx.type}</span>
                  <span className="font-bold text-slate-900">{formatCurrency(tx.amount)}</span>
                </div>
                <p className="text-xs text-slate-600">{tx.description}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono">{tx.transactionId}</span>
                  <StatusBadge status={tx.status} />
                </div>
                <p className="text-[11px] text-slate-400">{formatDateTime(tx.createdAt)}</p>
              </div>
            ))
          )}
        </div>
        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Transaction ID</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Date & Time</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">No transactions yet.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.transactionId || tx.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{tx.transactionId}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{tx.type}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">{formatCurrency(tx.amount)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{tx.description}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(tx.createdAt)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={tx.status} /></td>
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
