'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  ArrowDownToLine,
  TrendingUp,
  ArrowUpFromLine,
  Coins,
  Clock,
  QrCode,
  Sliders,
  ArrowRight,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { adminService } from '@/services/admin.service';
import api from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatCurrency } from '@/utils/format';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [runningInterest, setRunningInterest] = useState(false);
  const toast = useToast();

  const loadStats = () => {
    adminService
      .getDashboard()
      .then((res) => setStats(res.data || res))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleRunInterest = async () => {
    setRunningInterest(true);
    try {
      await api.post('/admin/trigger-interest');
      toast.success('Daily interest credited!');
      loadStats();
    } catch {
      toast.error('Failed to run daily interest');
    } finally {
      setRunningInterest(false);
    }
  };

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  const s = stats || {};

  return (
    <div className="space-y-6">
      {/* Admin Overview Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 fintech-gradient text-white shadow-lg shadow-purple-900/15">
        <div>
          <h2 className="text-lg font-bold">Admin Control Center</h2>
          <p className="text-xs text-purple-100 mt-0.5">
            Manually verify deposits, process withdrawals, and manage investment plans.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/deposits"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-semibold text-sm hover:bg-emerald-300"
          >
            <ArrowDownToLine className="w-4 h-4" /> Deposits ({s.pendingDepositsCount || 0})
          </Link>
          <Link
            href="/admin/withdrawals"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20"
          >
            <ArrowUpFromLine className="w-4 h-4" /> Withdrawals ({s.pendingWithdrawalsCount || 0})
          </Link>
          <Link
            href="/admin/payment-settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20"
          >
            <QrCode className="w-4 h-4" /> QR Settings
          </Link>
          <button
            type="button"
            onClick={handleRunInterest}
            disabled={runningInterest}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-semibold text-sm hover:bg-amber-300 disabled:opacity-60"
          >
            <Coins className="w-4 h-4" /> {runningInterest ? 'Running...' : 'Run Daily Interest'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={s.totalCustomers || 0} icon={Users} accent="navy" />
        <StatCard title="Total Deposits" value={formatCurrency(s.totalDeposits)} icon={ArrowDownToLine} accent="emerald" />
        <StatCard title="Total Withdrawals" value={formatCurrency(s.totalWithdrawals)} icon={ArrowUpFromLine} accent="sky" />
        <StatCard title="Interest Credited" value={formatCurrency(s.totalInterestCredited)} icon={Coins} accent="emerald" />
        <StatCard title="Active Investments" value={s.activeInvestmentsCount || 0} icon={TrendingUp} accent="navy" />
        <StatCard title="Total Invested" value={formatCurrency(s.totalInvestments)} icon={TrendingUp} accent="navy" />
        <StatCard title="Pending Deposits" value={s.pendingDepositsCount || 0} icon={Clock} accent="amber" />
        <StatCard title="Pending Withdrawals" value={s.pendingWithdrawalsCount || 0} icon={Clock} accent="amber" />
      </div>

      {/* Manual Action Shortcuts */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link href="/admin/deposits" className="fintech-card p-5 hover:shadow-md transition-shadow flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900">Verify Deposits</p>
            <p className="text-xs text-slate-500 mt-1">
              {s.pendingDepositsCount || 0} pending deposit(s) awaiting UTR &amp; screenshot check
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
        </Link>

        <Link href="/admin/withdrawals" className="fintech-card p-5 hover:shadow-md transition-shadow flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900">Process Withdrawals</p>
            <p className="text-xs text-slate-500 mt-1">
              {s.pendingWithdrawalsCount || 0} pending withdrawal(s) awaiting manual payout
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-600 shrink-0" />
        </Link>

        <Link href="/admin/investment-plans" className="fintech-card p-5 hover:shadow-md transition-shadow flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900">Investment Plans</p>
            <p className="text-xs text-slate-500 mt-1">
              Manage Daily, Weekly &amp; Monthly plan configurations
            </p>
          </div>
          <Sliders className="w-4 h-4 text-amber-600 shrink-0" />
        </Link>
      </div>
    </div>
  );
}
