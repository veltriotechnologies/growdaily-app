'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { QrCode, Upload, Copy, Check } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { depositService } from '@/services/deposit.service';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { ASSET_BASE_URL } from '@/services/api';

export default function DepositsPage() {
  const searchParams = useSearchParams();
  const initialAmount = searchParams.get('amount') || '';
  const [config, setConfig] = useState(null);
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState(initialAmount);
  const [transactionId, setTransactionId] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const toast = useToast();

  const loadData = () => {
    Promise.all([depositService.getPaymentConfig(), depositService.getDeposits()])
      .then(([cfgRes, depRes]) => {
        setConfig(cfgRes.data || cfgRes);
        const list = depRes?.data?.content || depRes?.data || depRes?.content || depRes;
        setDeposits(Array.isArray(list) ? list : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const copyUpi = () => {
    if (!config?.upiId) return;
    navigator.clipboard.writeText(config.upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const numAmount = Number(amount);
    if (!amount || Number.isNaN(numAmount) || numAmount <= 0) {
      newErrors.amount = 'Please enter a valid deposit amount.';
    }
    if (!transactionId.trim() || transactionId.trim().length < 6) {
      newErrors.transactionId = 'Enter a valid UPI Transaction / UTR ID (min 6 characters).';
    }
    if (!screenshot) {
      newErrors.screenshot = 'Please upload your payment screenshot.';
    }
    if (!acceptedTerms) {
      newErrors.acceptedTerms = 'Please read and accept the 30-day lock-in & withdrawal terms.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fix the highlighted fields');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('amount', amount);
      fd.append('upiTransactionId', transactionId);
      fd.append('screenshot', screenshot);
      await depositService.submitDeposit(fd);
      toast.success('Deposit request submitted for admin verification');
      setAmount('');
      setTransactionId('');
      setScreenshot(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit deposit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* QR Code Instructions */}
        <div className="fintech-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">1. Scan &amp; Pay via UPI</h2>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              Step 1
            </span>
          </div>

          {config && config.depositsEnabled === false ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              Deposits are currently paused by the administrator.
            </div>
          ) : (
            <>
              <div className="flex justify-center p-5 bg-white rounded-2xl border border-purple-100 shadow-inner">
                {config?.qrCodeUrl ? (
                  <img
                    src={
                      config.qrCodeUrl.startsWith('http')
                        ? config.qrCodeUrl
                        : `${ASSET_BASE_URL}${config.qrCodeUrl.startsWith('/') ? '' : '/'}${config.qrCodeUrl}`
                    }
                    alt="Payment QR Code"
                    className="w-full max-w-[280px] h-auto object-contain"
                  />
                ) : (
                  <div className="w-72 h-72 sm:w-80 sm:h-80 flex flex-col items-center justify-center text-slate-400 text-xs text-center">
                    <QrCode className="w-16 h-16 mb-2" />
                    Admin QR not configured yet
                  </div>
                )}
              </div>

              {config?.upiId && (
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Official UPI ID</p>
                    <p className="font-mono font-semibold text-xs sm:text-sm text-slate-900 break-all">{config.upiId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={copyUpi}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold hover:bg-slate-100 shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}

              {config?.instructions && (
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {config.instructions}
                </p>
              )}
            </>
          )}
        </div>

        {/* Deposit Form */}
        <div className="fintech-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">2. Submit Payment Proof</h2>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700">
              Step 2
            </span>
          </div>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Deposit Amount (INR)</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {[10000, 20000, 40000, 50000, 100000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmount(String(preset));
                      clearError('amount');
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      Number(amount) === preset
                        ? 'bg-[#071124] text-white border-[#071124]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    ₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  clearError('amount');
                }}
                placeholder="Enter deposit amount"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                  errors.amount ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                }`}
              />
              {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                UPI Transaction / UTR ID <span className="text-red-500">*</span> <span className="text-xs font-normal text-slate-400">(Required)</span>
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => {
                  setTransactionId(e.target.value);
                  clearError('transactionId');
                }}
                placeholder="e.g. 432198765432"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                  errors.transactionId ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                }`}
              />
              {errors.transactionId && <p className="text-xs text-red-600 mt-1">{errors.transactionId}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Payment Screenshot <span className="text-red-500">*</span> <span className="text-xs font-normal text-slate-400">(Required)</span>
              </label>
              <label
                className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed cursor-pointer text-sm text-slate-600 transition-colors ${
                  errors.screenshot
                    ? 'border-red-400 bg-red-50/40'
                    : 'border-slate-300 hover:border-emerald-500'
                }`}
              >
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>{screenshot ? screenshot.name : 'Click to upload PNG/JPG screenshot'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    setScreenshot(e.target.files?.[0] || null);
                    clearError('screenshot');
                  }}
                />
              </label>
              {errors.screenshot && <p className="text-xs text-red-600 mt-1">{errors.screenshot}</p>}
            </div>

            <div>
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    clearError('acceptedTerms');
                  }}
                  className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>
                  I have read and agree to the <strong>30-day principal lock-in</strong> and withdrawal terms.
                </span>
              </label>
              {errors.acceptedTerms && <p className="text-xs text-red-600 mt-1">{errors.acceptedTerms}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting || config?.depositsEnabled === false}
              className="w-full py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Deposit Request'}
            </button>
          </form>
        </div>
      </div>

      {/* Deposit History */}
      <div className="fintech-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-900">Deposit History</div>
        {/* Mobile Card View */}
        <div className="sm:hidden divide-y divide-slate-100">
          {deposits.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No deposits yet.</p>
          ) : (
            deposits.map((d) => (
              <div key={d.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{formatCurrency(d.amount)}</span>
                  <StatusBadge status={d.status} />
                </div>
                <p className="text-xs font-mono text-slate-600 break-all">UTR: {d.upiTransactionId}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{formatDateTime(d.createdAt)}</span>
                  {d.adminRemarks && <span className="truncate max-w-[140px]">{d.adminRemarks}</span>}
                </div>
              </div>
            ))
          )}
        </div>
        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">UPI Ref ID</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">No deposits yet.</td>
                </tr>
              ) : (
                deposits.map((d) => (
                  <tr key={d.id}>
                    <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">{formatDateTime(d.createdAt)}</td>
                    <td className="px-5 py-3 font-bold text-slate-900 whitespace-nowrap">{formatCurrency(d.amount)}</td>
                    <td className="px-5 py-3 font-mono text-xs">{d.upiTransactionId}</td>
                    <td className="px-5 py-3"><StatusBadge status={d.status} /></td>
                    <td className="px-5 py-3 text-xs text-slate-500">{d.adminRemarks || '—'}</td>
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
