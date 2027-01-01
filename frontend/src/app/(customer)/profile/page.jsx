'use client';

import { useEffect, useState } from 'react';
import { User, Mail, Phone, ShieldCheck, Building2, Plus, Trash2, X } from 'lucide-react';
import { investmentService } from '@/services/investment.service';
import api from '@/services/api';
import { useToast } from '@/context/ToastContext';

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

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [savedBanks, setSavedBanks] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const toast = useToast();

  // Add bank form state
  const [bankName, setBankName] = useState(BANK_OPTIONS[0]);
  const [customBankName, setCustomBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountType, setAccountType] = useState('Savings');
  const [branchName, setBranchName] = useState('');
  const [errors, setErrors] = useState({});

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
    investmentService
      .getProfile()
      .then((res) => setProfile(res.data || res))
      .catch(() => {});
    loadBanks();
  }, []);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateBankForm = () => {
    const newErrors = {};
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
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddBank = async (e) => {
    e.preventDefault();
    if (!validateBankForm()) {
      toast.error('Please fix the highlighted fields');
      return;
    }
    const resolvedBankName = bankName === 'Other' ? customBankName.trim() : bankName;
    try {
      await api.post('/customer/bank-accounts', {
        bankName: resolvedBankName,
        accountHolderName: accountHolderName.trim(),
        accountNumber: accountNumber.trim(),
        ifscCode: ifscCode.trim().toUpperCase(),
        accountType,
        branchName: branchName.trim(),
      });
      toast.success('Bank account saved');
      loadBanks();
      setBankName(BANK_OPTIONS[0]);
      setCustomBankName('');
      setAccountHolderName('');
      setAccountNumber('');
      setConfirmAccountNumber('');
      setIfscCode('');
      setAccountType('Savings');
      setBranchName('');
      setErrors({});
      setShowAddForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save bank account');
    }
  };

  const handleDeleteBank = async (id) => {
    try {
      await api.delete(`/customer/bank-accounts/${id}`);
      toast.success('Bank account removed');
      loadBanks();
    } catch {
      toast.error('Failed to remove bank account');
    }
  };

  const initials = (profile?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="fintech-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl fintech-gradient text-white font-bold text-lg flex items-center justify-center shadow-md">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{profile?.name || 'Customer Account'}</h1>
            <p className="text-sm text-slate-500">{profile?.email || '—'}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5" /> Active Account
        </span>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Account Information */}
        <div className="fintech-card p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-bold text-slate-900">Account Information</h2>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="flex items-center gap-2 text-slate-500">
                <User className="w-4 h-4 text-slate-400" /> Full Name
              </span>
              <span className="font-semibold text-slate-900">{profile?.name || '—'}</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="flex items-center gap-2 text-slate-500">
                <Mail className="w-4 h-4 text-slate-400" /> Email Address
              </span>
              <span className="font-semibold text-slate-900">{profile?.email || '—'}</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="flex items-center gap-2 text-slate-500">
                <Phone className="w-4 h-4 text-slate-400" /> Mobile Number
              </span>
              <span className="font-semibold text-slate-900">{profile?.mobileNumber || '—'}</span>
            </div>
          </div>
        </div>

        {/* Saved Bank Accounts */}
        <div className="fintech-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">Saved Bank Accounts</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#071124] text-white text-xs font-semibold hover:bg-[#0f2547] transition-colors"
            >
              {showAddForm ? (
                <>
                  <X className="w-3.5 h-3.5" /> Cancel
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" /> Add Bank
                </>
              )}
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddBank} noValidate className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Bank</label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {BANK_OPTIONS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Account Type</label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Savings">Savings Account</option>
                    <option value="Current">Current Account</option>
                  </select>
                </div>
              </div>

              {bankName === 'Other' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={customBankName}
                    onChange={(e) => {
                      setCustomBankName(e.target.value);
                      clearError('customBankName');
                    }}
                    placeholder="Enter bank name"
                    className={`w-full px-3 py-2 rounded-lg border text-xs bg-white focus:outline-none focus:ring-2 ${
                      errors.customBankName ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.customBankName && <p className="text-[11px] text-red-600 mt-1">{errors.customBankName}</p>}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name</label>
                <input
                  type="text"
                  value={accountHolderName}
                  onChange={(e) => {
                    setAccountHolderName(e.target.value);
                    clearError('accountHolderName');
                  }}
                  placeholder="Full name as per bank passbook"
                  className={`w-full px-3 py-2 rounded-lg border text-xs bg-white focus:outline-none focus:ring-2 ${
                    errors.accountHolderName ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                  }`}
                />
                {errors.accountHolderName && <p className="text-[11px] text-red-600 mt-1">{errors.accountHolderName}</p>}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Account Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={accountNumber}
                    onChange={(e) => {
                      setAccountNumber(e.target.value.replace(/\D/g, ''));
                      clearError('accountNumber');
                    }}
                    placeholder="9 to 18 digits"
                    className={`w-full px-3 py-2 rounded-lg border text-xs bg-white focus:outline-none focus:ring-2 ${
                      errors.accountNumber ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.accountNumber && <p className="text-[11px] text-red-600 mt-1">{errors.accountNumber}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Account Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={confirmAccountNumber}
                    onChange={(e) => {
                      setConfirmAccountNumber(e.target.value.replace(/\D/g, ''));
                      clearError('confirmAccountNumber');
                    }}
                    placeholder="Re-enter account number"
                    className={`w-full px-3 py-2 rounded-lg border text-xs bg-white focus:outline-none focus:ring-2 ${
                      errors.confirmAccountNumber ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.confirmAccountNumber && <p className="text-[11px] text-red-600 mt-1">{errors.confirmAccountNumber}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">IFSC Code</label>
                  <input
                    type="text"
                    maxLength={11}
                    value={ifscCode}
                    onChange={(e) => {
                      setIfscCode(e.target.value.toUpperCase());
                      clearError('ifscCode');
                    }}
                    placeholder="e.g. SBIN0001234"
                    className={`w-full px-3 py-2 rounded-lg border text-xs uppercase bg-white focus:outline-none focus:ring-2 ${
                      errors.ifscCode ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.ifscCode && <p className="text-[11px] text-red-600 mt-1">{errors.ifscCode}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Branch Name <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    placeholder="e.g. MG Road"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                Save Bank Account
              </button>
            </form>
          )}

          {savedBanks.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
              <p className="text-sm font-medium text-slate-700">No bank accounts saved yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Click <strong>+ Add Bank</strong> above to save your bank account. It will automatically appear on the Withdrawals page.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedBanks.map((bank) => (
                <div
                  key={bank.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{bank.bankName}</p>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      {bank.accountHolderName} • {bank.accountType || 'Savings'}
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-1">
                      A/C: ••••{bank.accountNumber.slice(-4)} • IFSC: {bank.ifscCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteBank(bank.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 shrink-0"
                    title="Remove bank account"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
