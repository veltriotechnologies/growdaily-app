'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Calendar, CalendarDays, CalendarRange, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { getPlans, fetchPlansFromDb, savePlansToDb } from '@/utils/plansStore';

const THEME_STYLES = {
  purple: {
    icon: Calendar,
    headerBg: 'bg-gradient-to-r from-[#2e1065] to-[#5f259f]',
  },
  emerald: {
    icon: CalendarDays,
    headerBg: 'bg-gradient-to-r from-emerald-700 to-emerald-500',
  },
  indigo: {
    icon: CalendarRange,
    headerBg: 'bg-gradient-to-r from-indigo-800 to-indigo-600',
  },
};

export default function AdminPlansPage() {
  const [plans, setPlans] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [theme, setTheme] = useState('purple');
  const [rows, setRows] = useState([]);
  const toast = useToast();

  useEffect(() => {
    setPlans(getPlans());
    fetchPlansFromDb().then((dbPlans) => setPlans(dbPlans));
  }, []);

  const openNewModal = () => {
    setEditingKey(null);
    setTitle('');
    setSubtitle('Minimum ₹10,000');
    setTheme('purple');
    setRows([
      { deposit: 10000, interest: '₹0', charges: '₹0', inHand: '₹0' },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (plan) => {
    setEditingKey(plan.key);
    setTitle(plan.title);
    setSubtitle(plan.subtitle);
    setTheme(plan.theme || 'purple');
    setRows(plan.rows.map((r) => ({ ...r })));
    setModalOpen(true);
  };

  const handleRowChange = (index, field, value) => {
    setRows((prev) =>
      prev.map((r, i) =>
        i === index ? { ...r, [field]: field === 'deposit' ? Number(value) || 0 : value } : r
      )
    );
  };

  const addRow = () => {
    setRows((prev) => [...prev, { deposit: 10000, interest: '₹0', charges: '₹0', inHand: '₹0' }]);
  };

  const removeRow = (index) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Plan title is required');
      return;
    }

    let updated;
    if (editingKey) {
      updated = plans.map((p) =>
        p.key === editingKey ? { ...p, title: title.trim(), subtitle: subtitle.trim(), theme, rows } : p
      );
    } else {
      const newKey = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
      updated = [...plans, { key: newKey, title: title.trim(), subtitle: subtitle.trim(), theme, rows }];
    }

    setPlans(updated);
    try {
      await savePlansToDb(updated);
      toast.success(editingKey ? 'Plan updated in database for all users' : 'New plan saved to database');
    } catch {
      toast.error('Failed to save plan to database');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Investment Plans</h2>
          <p className="text-sm text-slate-500">
            Edit existing plans or add new plans. Changes reflect immediately for all users.
          </p>
        </div>
        <button
          onClick={openNewModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#071124] text-white text-sm font-semibold hover:bg-[#0f2547]"
        >
          <Plus className="w-4 h-4" /> New Plan
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const style = THEME_STYLES[plan.theme] || THEME_STYLES.purple;
          const Icon = style.icon;
          return (
            <div key={plan.key} className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden flex flex-col">
              <div className={`${style.headerBg} text-white p-4 flex items-center justify-between gap-2`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm leading-tight truncate">{plan.title}</h3>
                    <p className="text-[11px] text-white/80 truncate">{plan.subtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal(plan)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold shrink-0"
                >
                  <Pencil className="w-3 h-3" /> Edit
                </button>
              </div>
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                      <th className="py-2 text-left font-semibold">Deposit</th>
                      <th className="py-2 text-right font-semibold">Int.</th>
                      <th className="py-2 text-right font-semibold">Chg</th>
                      <th className="py-2 text-right font-semibold">In Hand</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {plan.rows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2 font-semibold text-slate-800">₹{Number(row.deposit).toLocaleString('en-IN')}</td>
                        <td className="py-2 text-right text-slate-600">{row.interest}</td>
                        <td className="py-2 text-right text-rose-500">-{row.charges}</td>
                        <td className="py-2 text-right font-bold text-emerald-600">{row.inHand}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingKey ? 'Edit Investment Plan' : 'Create New Plan'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Daily Withdrawal Plan"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Color Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="purple">Purple</option>
                <option value="emerald">Emerald</option>
                <option value="indigo">Indigo</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Daily Interest Payouts • Minimum ₹10,000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Plan Tiers</label>
              <button
                type="button"
                onClick={addRow}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs font-semibold transition-colors"
              >
                + Add Row
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2 text-[10px] font-semibold uppercase text-slate-500 px-0.5">
              <span>Deposit (₹)</span>
              <span>Interest</span>
              <span>GST &amp; Chg</span>
              <span>In Hand</span>
              <span className="text-center">Remove</span>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {rows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-5 gap-2 items-center">
                  <input
                    type="number"
                    value={row.deposit}
                    onChange={(e) => handleRowChange(idx, 'deposit', e.target.value)}
                    placeholder="Deposit"
                    className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={row.interest}
                    onChange={(e) => handleRowChange(idx, 'interest', e.target.value)}
                    placeholder="Interest"
                    className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={row.charges}
                    onChange={(e) => handleRowChange(idx, 'charges', e.target.value)}
                    placeholder="Charges"
                    className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={row.inHand}
                    onChange={(e) => handleRowChange(idx, 'inHand', e.target.value)}
                    placeholder="In Hand"
                    className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="p-1.5 text-slate-400 hover:text-red-600 justify-self-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#071124] text-white font-semibold text-sm hover:bg-[#0f2547]"
          >
            {editingKey ? 'Save Changes' : 'Create Plan'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
