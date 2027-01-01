'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Wallet,
  TrendingUp,
  Coins,
  ArrowUpRight,
  Layers,
  Clock,
  QrCode,
  ShoppingBag,
  Calendar,
  Star,
  Crown,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { CardSkeleton, TableSkeleton } from '@/components/ui/Skeleton';
import { investmentService } from '@/services/investment.service';
import { formatCurrency, formatDateTime } from '@/utils/format';
import InvestmentPlansInfo from '@/components/auth/InvestmentPlansInfo';

export default function CustomerDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    investmentService
      .getDashboard()
      .then((res) => setData(res.data || res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
        <TableSkeleton />
      </div>
    );
  }

  const stats = data || {};
  const recentTransactions = stats.recentTransactions || [];
  const activeInvestments = stats.activeInvestmentsList || [];

  return (
    <div className="space-y-6">
      {/* Scrolling Terms & Conditions Ticker */}
      <div className="overflow-hidden rounded-xl bg-red-50 border border-red-200 py-2 px-4">
        <div className="whitespace-nowrap animate-[marquee_22s_linear_infinite] text-xs sm:text-sm font-semibold text-red-600">
          ⚠️ IMPORTANT TERMS &amp; CONDITIONS: Your original deposited amount is locked for a minimum of 30 days. Only earned interest can be withdrawn according to your selected plan (Daily, Weekly, or Monthly). Interest withdrawal and principal withdrawal are two separate transactions. Please review all terms before depositing.
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 fintech-gradient text-white shadow-lg shadow-purple-900/15">
        <div>
          <h2 className="text-lg font-bold">Portfolio Overview</h2>
          <p className="text-xs text-purple-100 mt-0.5">Manage your wallet, investment plans, and daily interest payouts.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/deposits"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-semibold text-sm hover:bg-emerald-300"
          >
            <QrCode className="w-4 h-4" /> Deposit
          </Link>
          <Link
            href="/withdrawals"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20"
          >
            <ArrowUpRight className="w-4 h-4" /> Withdraw
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Wallet Balance"
          value={formatCurrency(Math.max(0, Number(stats.walletBalance || 0) - Number(stats.withdrawableInterest ?? 0)))}
          subtitle="Available for investing in plans"
          icon={Wallet}
          accent="emerald"
        />
        <StatCard
          title="Total Invested"
          value={formatCurrency(stats.totalInvestedAmount)}
          subtitle={`${stats.activeInvestmentsCount || 0} Active Investments`}
          icon={TrendingUp}
          accent="navy"
        />
        <StatCard
          title="Total Interest Earned"
          value={formatCurrency(stats.totalInterestEarned)}
          subtitle="Available to withdraw"
          icon={Coins}
          accent="emerald"
        />
        <StatCard
          title="Pending Requests"
          value={`${stats.pendingDepositsCount || 0} Dep / ${stats.pendingWithdrawalsCount || 0} Wdr`}
          subtitle="Awaiting admin review"
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Available Plans */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Available Plans</h3>
          <Link href="/all-plans" className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-700 hover:underline">
            View All <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {/* Daily Plan */}
          <div className="relative rounded-2xl p-5 bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 shadow-sm flex flex-col justify-between">
            <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-600 text-white">
              Popular
            </span>
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">Daily Plan</h4>
                <p className="text-xs text-slate-600 mt-0.5">Earn ₹200 – ₹3,000 daily</p>
                <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/80 text-slate-700 border border-purple-100">
                  Minimum: ₹10,000
                </span>
              </div>
            </div>
            <Link
              href="/plans?plan=daily"
              className="mt-4 inline-flex items-center justify-center gap-1.5 w-fit py-2 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-colors"
            >
              Invest Now <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Weekly Plan */}
          <div className="relative rounded-2xl p-5 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 shadow-sm flex flex-col justify-between">
            <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
              <Star className="w-3.5 h-3.5 fill-current" />
            </span>
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">Weekly Plan</h4>
                <p className="text-xs text-slate-600 mt-0.5">Earn ₹2,100 – ₹22,000 weekly</p>
                <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/80 text-slate-700 border border-emerald-100">
                  Minimum: ₹10,000
                </span>
              </div>
            </div>
            <Link
              href="/plans?plan=weekly"
              className="mt-4 inline-flex items-center justify-center gap-1.5 w-fit py-2 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              Invest Now <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Monthly Plan */}
          <div className="relative rounded-2xl p-5 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 shadow-sm flex flex-col justify-between">
            <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
              <Crown className="w-3.5 h-3.5 fill-current" />
            </span>
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">Monthly Plan</h4>
                <p className="text-xs text-slate-600 mt-0.5">Earn ₹10,500 – ₹1,04,500 monthly</p>
                <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/80 text-slate-700 border border-amber-100">
                  Minimum: ₹10,000
                </span>
              </div>
            </div>
            <Link
              href="/plans?plan=monthly"
              className="mt-4 inline-flex items-center justify-center gap-1.5 w-fit py-2 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold transition-colors"
            >
              Invest Now <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Active Investments & Recent Transactions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="fintech-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" /> Active Investments
            </h3>
          </div>
          {activeInvestments.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No active investments yet. Choose a plan above to start earning!</p>
          ) : (
            <div className="space-y-3">
              {activeInvestments.slice(0, 5).map((inv) => {
                let lockText = '30-Day Lock-In • Active';
                if (inv.startDate || inv.maturityDate) {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const releaseDate = inv.startDate ? new Date(inv.startDate) : new Date(inv.maturityDate);
                  if (inv.startDate) releaseDate.setDate(releaseDate.getDate() + 30);
                  releaseDate.setHours(0, 0, 0, 0);
                  const daysLeft = Math.max(0, Math.ceil((releaseDate - today) / (1000 * 60 * 60 * 24)));
                  lockText = daysLeft === 0 ? 'Unlocked & Ready' : `Releases in ${daysLeft}d`;
                }
                return (
                <div key={inv.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">{inv.planName}</p>
                    <p className="text-xs text-slate-500">{lockText}</p>
                  </div>
                  <div className="text-right shrink-0 whitespace-nowrap">
                    <p className="font-bold text-sm text-slate-900">Invested: {formatCurrency(inv.amount)}</p>
                    <p className="text-xs font-semibold text-emerald-600">Interest Earned: +{formatCurrency(inv.interestEarned)}</p>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="fintech-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">Recent Transactions</h3>
            <Link href="/transactions" className="text-xs font-semibold text-emerald-600 hover:underline">
              Full Ledger
            </Link>
          </div>
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No transactions recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {recentTransactions.slice(0, 5).map((tx) => (
                <div key={tx.transactionId || tx.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">{tx.type}</p>
                    <p className="text-xs text-slate-500 truncate">{formatDateTime(tx.createdAt)}</p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="font-bold text-sm text-slate-900">{formatCurrency(tx.amount)}</p>
                    <StatusBadge status={tx.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <InvestmentPlansInfo />
    </div>
  );
}
