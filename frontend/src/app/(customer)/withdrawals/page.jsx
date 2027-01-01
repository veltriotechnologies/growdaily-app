'use client';

import { useEffect, useState } from 'react';
import { Building2, Plus, Trash2, CheckCircle2, Smartphone, Wallet, Coins, Lock } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { withdrawalService } from '@/services/withdrawal.service';
import { investmentService } from '@/services/investment.service';
import api from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, formatDateTime } from '@/utils/format';

const BANK_OPTIONS = [
  'State Bank of India (SBI)',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank (PNB)',
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'IndusInd Bank',
  'Yes Bank',
  'IDFC First Bank',
  'Federal Bank',
  'Other',
];

const STORAGE_KEY = 'intrest_saved_bank_accounts';

export default function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [activeInvestments, setActiveInvestments] = useState([]);
  const [unlockedPrincipal, setUnlockedPrincipal] = useState(0);
  const [daysRemaining, setDaysRemaining] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  // Saved bank accounts
  const [savedBanks, setSavedBanks] = useState([]);
  const [selectedBankId, setSelectedBankId] = useState('new');

  // Form fields
  const [withdrawalType, setWithdrawalType] = useState('INTEREST'); // 'INTEREST' | 'PRINCIPAL'
  const [amount, setAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('BANK'); // 'BANK' | 'UPI'
  const [bankName, setBankName] = useState(BANK_OPTIONS[0]);
  const [customBankName, setCustomBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountType, setAccountType] = useState('Savings');
  const [branchName, setBranchName] = useState('');
  const [saveBank, setSaveBank] = useState(true);

  // UPI fields
  const [upiId, setUpiId] = useState('');
  const [upiHolderName, setUpiHolderName] = useState('');
  const [errors, setErrors] = useState({});

  const loadData = () => {
    Promise.all([
      withdrawalService.getWithdrawals().catch(() => []),
      investmentService.getDashboard().catch(() => null),
      investmentService.getInvestments().catch(() => []),
    ])
      .then(([wRes, dRes, invRes]) => {
        setWithdrawals(wRes.data || wRes || []);
        setDashboard(dRes.data || dRes || null);
        const invList = invRes?.data || invRes || [];
        const activeInvs = Array.isArray(invList)
          ? invList.filter((i) => i.status === 'ACTIVE' && (i.startDate || i.maturityDate))
          : [];
        setActiveInvestments(activeInvs);
        if (activeInvs.length > 0) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          let unlockedSum = 0;
          const minDays = activeInvs.reduce((min, inv) => {
            const releaseDate = inv.startDate ? new Date(inv.startDate) : new Date(inv.maturityDate);
            if (inv.startDate) {
              releaseDate.setDate(releaseDate.getDate() + 30);
            }
            releaseDate.setHours(0, 0, 0, 0);
            const diff = Math.max(0, Math.ceil((releaseDate - today) / (1000 * 60 * 60 * 24)));
            if (diff === 0) unlockedSum += Number(inv.amount || 0);
            return Math.min(min, diff);
          }, 30);
          setUnlockedPrincipal(unlockedSum);
          setDaysRemaining(minDays);
        } else {
          setUnlockedPrincipal(0);
          setDaysRemaining(null);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const loadBanks = () => {
    api
      .get('/customer/bank-accounts')
      .then((res) => {
        const list = res.data?.data || res.data || [];
        setSavedBanks(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
    loadBanks();
  }, []);

  const handleSelectSavedBank = (bank) => {
    setSelectedBankId(bank.id);
    setPayoutMethod('BANK');
    if (BANK_OPTIONS.includes(bank.bankName)) {
      setBankName(bank.bankName);
      setCustomBankName('');
    } else {
      setBankName('Other');
      setCustomBankName(bank.bankName);
    }
    setAccountHolderName(bank.accountHolderName);
    setAccountNumber(bank.accountNumber);
    setConfirmAccountNumber(bank.accountNumber);
    setIfscCode(bank.ifscCode);
    setAccountType(bank.accountType || 'Savings');
    setBranchName(bank.branchName || '');
    setErrors({});
  };

  const handleUseNewBank = () => {
    setSelectedBankId('new');
    setPayoutMethod('BANK');
    setBankName(BANK_OPTIONS[0]);
    setCustomBankName('');
    setAccountHolderName('');
    setAccountNumber('');
    setConfirmAccountNumber('');
    setIfscCode('');
    setAccountType('Savings');
    setBranchName('');
    setSaveBank(true);
    setErrors({});
    toast.success('Enter new bank account details in the form');
  };

  const handleDeleteBank = async (id, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/customer/bank-accounts/${id}`);
      if (selectedBankId === id) {
        handleUseNewBank();
      }
      toast.success('Bank account removed');
      loadBanks();
    } catch {
      toast.error('Failed to remove bank account');
    }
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

    if (!amount || Number.isNaN(numAmount) || numAmount < 200) {
      newErrors.amount = 'Please enter a valid amount (minimum ₹200).';
    }

    if (payoutMethod === 'BANK') {
      if (bankName === 'Other' && customBankName.trim().length < 2) {
        newErrors.customBankName = 'Please enter a valid bank name.';
      }
      if (!accountHolderName.trim() || accountHolderName.trim().length < 3) {
        newErrors.accountHolderName = 'Account holder name must be at least 3 characters.';
      } else if (!/^[a-zA-Z\s.]+$/.test(accountHolderName.trim())) {
        newErrors.accountHolderName = 'Account holder name can only contain letters and spaces.';
      }
      if (!/^\d{9,18}$/.test(accountNumber.trim())) {
        newErrors.accountNumber = 'Account number must be 9 to 18 digits.';
      }
      if (confirmAccountNumber.trim() !== accountNumber.trim()) {
        newErrors.confirmAccountNumber = 'Account numbers do not match.';
      }
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode.trim().toUpperCase())) {
        newErrors.ifscCode = 'Enter a valid 11-character IFSC code (e.g. SBIN0001234).';
      }
    } else {
      if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        newErrors.upiId = 'Enter a valid UPI ID (e.g. name@okicici).';
      }
      if (!upiHolderName.trim() || upiHolderName.trim().length < 3) {
        newErrors.upiHolderName = 'Account holder name must be at least 3 characters.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (withdrawalType === 'PRINCIPAL' && (daysRemaining === null || daysRemaining > 0)) {
      toast.error(
        daysRemaining > 0
          ? `Original principal is locked for ${daysRemaining} more day(s).`
          : 'No unlocked principal available to withdraw.'
      );
      return;
    }
    if (!validateForm()) {
      toast.error('Please fix the highlighted errors');
      return;
    }

    let formattedDetails = '';

    if (payoutMethod === 'BANK') {
      const resolvedBankName = bankName === 'Other' ? customBankName.trim() : bankName;

      formattedDetails = [
        `Type: ${withdrawalType === 'PRINCIPAL' ? 'Original Principal' : 'Earned Interest'}`,
        `Method: Bank Transfer (${accountType})`,
        `Bank: ${resolvedBankName}`,
        `Holder: ${accountHolderName.trim()}`,
        `A/C: ${accountNumber.trim()}`,
        `IFSC: ${ifscCode.trim().toUpperCase()}`,
        branchName.trim() ? `Branch: ${branchName.trim()}` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      if (saveBank && selectedBankId === 'new') {
        try {
          await api.post('/customer/bank-accounts', {
            bankName: resolvedBankName,
            accountHolderName: accountHolderName.trim(),
            accountNumber: accountNumber.trim(),
            ifscCode: ifscCode.trim().toUpperCase(),
            accountType,
            branchName: branchName.trim(),
          });
          loadBanks();
        } catch {
          // ignore if saving bank fails
        }
      }
    } else {
      formattedDetails = `Type: ${withdrawalType === 'PRINCIPAL' ? 'Original Principal' : 'Earned Interest'} | Method: UPI | UPI ID: ${upiId.trim()} | Name: ${upiHolderName.trim()}`;
    }

    setSubmitting(true);
    try {
      await withdrawalService.requestWithdrawal({
        amount: Number(amount),
        payoutDetails: formattedDetails,
      });
      toast.success('Withdrawal request submitted');
      setAmount('');
      if (payoutMethod === 'UPI') {
        setUpiId('');
        setUpiHolderName('');
      }
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Withdrawal request failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      {/* Balance & Lock-In Summary */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="fintech-card p-5 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Withdrawable Interest</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {formatCurrency(dashboard?.withdrawableInterest ?? 0)}
          </p>
          <p className="text-xs text-emerald-600 mt-1">Available to withdraw now</p>
        </div>

        <div className="fintech-card p-5 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Interest Earned</span>
            <Coins className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {formatCurrency(dashboard?.totalInterestEarned ?? 0)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Total interest credited</p>
        </div>

        <div className="fintech-card p-5 border-l-4 border-l-amber-500 bg-amber-50/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Invested Amount (Locked)</span>
            <Lock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {formatCurrency(dashboard?.totalInvestedAmount || 0)}
          </p>
          <p className="text-xs text-amber-700 mt-1">
            {daysRemaining !== null
              ? daysRemaining === 0
                ? 'Principal unlocked & ready for release'
                : `${daysRemaining} day${daysRemaining === 1 ? '' : 's'} remaining until principal release`
              : 'Original amount is locked for the first 30 days'}
          </p>
        </div>

        <div className="fintech-card p-5 border-l-4 border-l-sky-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Unlocked Principal (Ready)</span>
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {formatCurrency(unlockedPrincipal)}
          </p>
          <p className="text-xs text-sky-700 mt-1">30+ days completed, ready to withdraw</p>
        </div>
      </div>

      {/* Per-Investment 30-Day Lock-In Breakdown */}
      {activeInvestments.length > 0 && (
        <div className="fintech-card p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Your Locked Investments &amp; Release Dates</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeInvestments.map((inv) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const releaseDate = inv.startDate ? new Date(inv.startDate) : new Date(inv.maturityDate);
              if (inv.startDate) releaseDate.setDate(releaseDate.getDate() + 30);
              releaseDate.setHours(0, 0, 0, 0);
              const daysLeft = Math.max(0, Math.ceil((releaseDate - today) / (1000 * 60 * 60 * 24)));
              return (
                <div key={inv.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{inv.planName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Release: {releaseDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-slate-900">{formatCurrency(inv.amount)}</p>
                    <p className={`text-xs font-semibold ${daysLeft === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {daysLeft === 0 ? 'Unlocked & Ready' : `${daysLeft}d left`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Withdrawal Form */}
        <div className="lg:col-span-2 fintech-card p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Request Withdrawal</h2>
          <p className="text-xs text-slate-500 mb-4">
            Choose whether to withdraw your earned interest or unlocked original principal.
          </p>

          {/* Withdrawal Type Toggle */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
              type="button"
              onClick={() => setWithdrawalType('INTEREST')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                withdrawalType === 'INTEREST'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Earned Interest ({formatCurrency(dashboard?.withdrawableInterest ?? 0)})
            </button>
            <button
              type="button"
              onClick={() => setWithdrawalType('PRINCIPAL')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                withdrawalType === 'PRINCIPAL'
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Original Principal ({formatCurrency(unlockedPrincipal)})
            </button>
          </div>

          {withdrawalType === 'PRINCIPAL' && daysRemaining !== null && daysRemaining > 0 && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              Your original principal is locked for <strong>{daysRemaining} more day(s)</strong>. You can only withdraw earned interest right now.
            </div>
          )}

          {/* Payout Method Tabs */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => setPayoutMethod('BANK')}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold border transition-colors ${
                payoutMethod === 'BANK'
                  ? 'bg-[#071124] text-white border-[#071124]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Building2 className="w-4 h-4" /> Bank Transfer
            </button>
            <button
              type="button"
              onClick={() => setPayoutMethod('UPI')}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold border transition-colors ${
                payoutMethod === 'UPI'
                  ? 'bg-[#071124] text-white border-[#071124]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Smartphone className="w-4 h-4" /> UPI Transfer
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Withdrawal Amount (INR)
              </label>
              <input
                type="number"
                min="200"
                step="any"
                value={amount}
                onChange={(e) => {
                  const val = e.target.value;
                  setAmount(val);
                  if (val && Number(val) < 200) {
                    setErrors((prev) => ({
                      ...prev,
                      amount: 'Minimum withdrawal amount is ₹200.',
                    }));
                  } else {
                    clearError('amount');
                  }
                }}
                placeholder="Enter amount (min ₹200)"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                  errors.amount ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                }`}
              />
              {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount}</p>}
            </div>

            {payoutMethod === 'BANK' ? (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Select Bank
                    </label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {BANK_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Account Type
                    </label>
                    <select
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Savings">Savings Account</option>
                      <option value="Current">Current Account</option>
                    </select>
                  </div>
                </div>

                {bankName === 'Other' && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Enter Bank Name
                    </label>
                    <input
                      type="text"
                      value={customBankName}
                      onChange={(e) => {
                        setCustomBankName(e.target.value);
                        clearError('customBankName');
                      }}
                      placeholder="e.g. Saraswat Co-operative Bank"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                        errors.customBankName ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                      }`}
                    />
                    {errors.customBankName && <p className="text-xs text-red-600 mt-1">{errors.customBankName}</p>}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    value={accountHolderName}
                    onChange={(e) => {
                      setAccountHolderName(e.target.value);
                      clearError('accountHolderName');
                    }}
                    placeholder="Full name as per bank passbook"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                      errors.accountHolderName ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.accountHolderName && <p className="text-xs text-red-600 mt-1">{errors.accountHolderName}</p>}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Account Number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={accountNumber}
                      onChange={(e) => {
                        setAccountNumber(e.target.value.replace(/\D/g, ''));
                        clearError('accountNumber');
                      }}
                      placeholder="9 to 18 digit account number"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                        errors.accountNumber ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                      }`}
                    />
                    {errors.accountNumber && <p className="text-xs text-red-600 mt-1">{errors.accountNumber}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Confirm Account Number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={confirmAccountNumber}
                      onChange={(e) => {
                        setConfirmAccountNumber(e.target.value.replace(/\D/g, ''));
                        clearError('confirmAccountNumber');
                      }}
                      placeholder="Re-enter account number"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                        errors.confirmAccountNumber ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                      }`}
                    />
                    {errors.confirmAccountNumber && <p className="text-xs text-red-600 mt-1">{errors.confirmAccountNumber}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      maxLength={11}
                      value={ifscCode}
                      onChange={(e) => {
                        setIfscCode(e.target.value.toUpperCase());
                        clearError('ifscCode');
                      }}
                      placeholder="e.g. SBIN0001234"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm uppercase focus:outline-none focus:ring-2 ${
                        errors.ifscCode ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                      }`}
                    />
                    {errors.ifscCode && <p className="text-xs text-red-600 mt-1">{errors.ifscCode}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Branch Name <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                      placeholder="e.g. MG Road Branch"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {selectedBankId === 'new' && (
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={saveBank}
                      onChange={(e) => setSaveBank(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Save this bank account for future withdrawals</span>
                  </label>
                )}
              </>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      clearError('upiId');
                    }}
                    placeholder="e.g. yourname@okicici"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                      errors.upiId ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.upiId && <p className="text-xs text-red-600 mt-1">{errors.upiId}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    value={upiHolderName}
                    onChange={(e) => {
                      setUpiHolderName(e.target.value);
                      clearError('upiHolderName');
                    }}
                    placeholder="Name registered with UPI"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                      errors.upiHolderName ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.upiHolderName && <p className="text-xs text-red-600 mt-1">{errors.upiHolderName}</p>}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#071124] text-white font-semibold text-sm hover:bg-[#0f2547] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Withdrawal Request'}
            </button>
          </form>
        </div>

        {/* Saved Bank Accounts */}
        <div className="fintech-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Saved Bank Accounts</h3>
          </div>

          {savedBanks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
              <Building2 className="w-8 h-8 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-700">No saved bank accounts</p>
              <p className="text-xs text-slate-500 mt-1">
                Fill in your bank details and check &quot;Save this bank account&quot; to reuse it later.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedBanks.map((bank) => {
                const isSelected = selectedBankId === bank.id && payoutMethod === 'BANK';
                return (
                  <div
                    key={bank.id}
                    onClick={() => handleSelectSavedBank(bank)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-sm text-slate-900 truncate">{bank.bankName}</p>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 truncate">{bank.accountHolderName}</p>
                        <p className="text-xs font-mono text-slate-500 mt-1">
                          A/C: ••••{bank.accountNumber.slice(-4)} • {bank.ifscCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteBank(bank.id, e)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Remove bank account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Withdrawal History */}
      <div className="fintech-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-900">Withdrawal History</div>
        {/* Mobile Card View */}
        <div className="sm:hidden divide-y divide-slate-100">
          {withdrawals.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No withdrawals yet.</p>
          ) : (
            withdrawals.map((w) => (
              <div key={w.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{formatCurrency(w.amount)}</span>
                  <StatusBadge status={w.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {(w.payoutDetails || '')
                    .split('|')
                    .slice(0, 2)
                    .map((s) => s.replace(/^(Type|Method):\s*/i, '').trim())
                    .join(' • ') || '—'}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{formatDateTime(w.createdAt)}</span>
                  {w.payoutReference && <span className="font-mono">{w.payoutReference}</span>}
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
                <th className="px-5 py-3">Payout Details</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">No withdrawals yet.</td>
                </tr>
              ) : (
                withdrawals.map((w) => (
                  <tr key={w.id}>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatDateTime(w.createdAt)}</td>
                    <td className="px-5 py-3 font-bold text-slate-900">{formatCurrency(w.amount)}</td>
                    <td className="px-5 py-3 text-xs text-slate-600">
                      {(w.payoutDetails || '')
                        .split('|')
                        .slice(0, 2)
                        .map((s) => s.replace(/^(Type|Method):\s*/i, '').trim())
                        .join(' • ') || '—'}
                    </td>
                    <td className="px-5 py-3"><StatusBadge status={w.status} /></td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{w.payoutReference || '—'}</td>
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
