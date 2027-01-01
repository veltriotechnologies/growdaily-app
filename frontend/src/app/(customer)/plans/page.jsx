'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar, ArrowLeft, ArrowUpRight, Wallet, AlertCircle } from 'lucide-react';
import { investmentService } from '@/services/investment.service';
import api from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatCurrency } from '@/utils/format';
import { getPlans, fetchPlansFromDb } from '@/utils/plansStore';

const PLAN_DETAILS = {
  daily: {
    name: 'Daily Withdrawal Plan',
    subtitle: 'Daily Interest Payouts • Minimum ₹10,000',
    badgeClass: 'bg-purple-600 text-white',
    borderClass: 'border-purple-200 bg-purple-50/40',
    rows: [
      { deposit: 10000, interest: '₹250', charges: '₹50', inHand: '₹200' },
      { deposit: 20000, interest: '₹650', charges: '₹100', inHand: '₹550' },
      { deposit: 40000, interest: '₹1,400', charges: '₹200', inHand: '₹1,200' },
      { deposit: 50000, interest: '₹1,600', charges: '₹200', inHand: '₹1,400' },
      { deposit: 100000, interest: '₹3,400', charges: '₹400', inHand: '₹3,000' },
    ],
  },
  weekly: {
    name: 'Weekly Withdrawal Plan',
    subtitle: 'Weekly Interest Payouts • Minimum ₹10,000',
    badgeClass: 'bg-emerald-600 text-white',
    borderClass: 'border-emerald-200 bg-emerald-50/40',
    rows: [
      { deposit: 10000, interest: '₹2,300', charges: '₹200', inHand: '₹2,100' },
      { deposit: 20000, interest: '₹4,400', charges: '₹200', inHand: '₹4,200' },
      { deposit: 40000, interest: '₹9,400', charges: '₹400', inHand: '₹9,000' },
      { deposit: 50000, interest: '₹11,000', charges: '₹500', inHand: '₹10,500' },
      { deposit: 100000, interest: '₹23,000', charges: '₹1,000', inHand: '₹22,000' },
    ],
  },
  monthly: {
    name: 'Monthly Withdrawal Plan',
    subtitle: 'Monthly Interest Payouts • Minimum ₹10,000',
    badgeClass: 'bg-amber-500 text-white',
    borderClass: 'border-amber-200 bg-amber-50/40',
    rows: [
      { deposit: 10000, interest: '₹11,000', charges: '₹500', inHand: '₹10,500' },
      { deposit: 20000, interest: '₹23,000', charges: '₹1,500', inHand: '₹21,500' },
      { deposit: 40000, interest: '₹44,000', charges: '₹2,000', inHand: '₹42,000' },
      { deposit: 50000, interest: '₹55,000', charges: '₹2,500', inHand: '₹52,500' },
      { deposit: 100000, interest: '₹1,08,000', charges: '₹3,500', inHand: '₹1,04,500' },
    ],
  },
};

export default function PlanDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planKey = searchParams.get('plan')?.toLowerCase();
  const [plans, setPlans] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [balanceWarning, setBalanceWarning] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    setPlans(getPlans());
    fetchPlansFromDb().then((dbPlans) => setPlans(dbPlans));
    investmentService
      .getDashboard()
      .then((res) => {
        const d = res.data || res;
        const pureWallet = Math.max(0, Number(d?.walletBalance || 0) - Number(d?.withdrawableInterest ?? 0));
        setWalletBalance(pureWallet);
      })
      .catch(() => {});
  }, []);

  const selectedKey = planKey || 'daily';
  const foundPlan = plans.find((p) => p.key === selectedKey) || plans[0];
  const fallback = PLAN_DETAILS[selectedKey] || PLAN_DETAILS.daily;
  const plan = foundPlan
    ? {
        ...fallback,
        name: foundPlan.title,
        subtitle: foundPlan.subtitle,
        rows: foundPlan.rows,
      }
    : fallback;

  const handleInvestClick = async (depositAmount) => {
    if (walletBalance < depositAmount) {
      const msg = `Insufficient balance (${formatCurrency(walletBalance)}). Please deposit at least ${formatCurrency(depositAmount)} to invest in this plan.`;
      setBalanceWarning(msg);
      toast.error(msg);
      return;
    }
    setBalanceWarning('');
    setSubmitting(true);
    try {
      const planRes = await api.get('/investment-plans');
      const dbPlans = planRes.data?.data || planRes.data || [];
      const matchedPlan =
        dbPlans.find((p) => (p.planType || p.name || '').toLowerCase().includes(selectedKey)) ||
        dbPlans[0];

      if (!matchedPlan) {
        toast.error('No active plan configured in backend');
        return;
      }

      await investmentService.createInvestment({
        planId: matchedPlan.id,
        amount: depositAmount,
      });
      toast.success('Investment activated successfully!');
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create investment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-sm">
          <Wallet className="w-4 h-4 text-emerald-600" />
          <span className="text-slate-500">Available Balance:</span>
          <span className="font-bold text-slate-900">{formatCurrency(walletBalance)}</span>
        </div>
      </div>

      {balanceWarning && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{balanceWarning}</span>
          </div>
          <Link
            href="/deposits"
            className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
          >
            Deposit Now
          </Link>
        </div>
      )}

      <div className={`fintech-card p-6 border ${plan.borderClass}`}>
        <div className="flex items-center gap-3 mb-5">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${plan.badgeClass}`}>
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">{plan.name}</h1>
            <p className="text-xs text-slate-600">{plan.subtitle}</p>
          </div>
        </div>

        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-slate-500 bg-slate-50">
                <th className="px-4 py-3 text-left font-semibold">Deposit</th>
                <th className="px-4 py-3 text-right font-semibold">Interest</th>
                <th className="px-4 py-3 text-right font-semibold">GST &amp; Chg</th>
                <th className="px-4 py-3 text-right font-semibold">In Hand</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plan.rows.map((row) => (
                <tr key={row.deposit} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">₹{row.deposit.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{row.interest}</td>
                  <td className="px-4 py-3 text-right text-rose-500">-{row.charges}</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-600">{row.inHand}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleInvestClick(row.deposit)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#071124] text-white text-xs font-semibold hover:bg-[#0f2547] disabled:opacity-60 transition-colors"
                    >
                      {submitting ? 'Investing...' : 'Invest'} <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
