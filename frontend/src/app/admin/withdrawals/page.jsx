'use client';

import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { adminService } from '@/services/admin.service';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, formatDateTime } from '@/utils/format';

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const toast = useToast();

  const loadWithdrawals = () => {
    adminService
      .getWithdrawals()
      .then((res) => setWithdrawals(res.data || res || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWithdrawals();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'approve') await adminService.approveWithdrawal(id);
      if (action === 'reject') await adminService.rejectWithdrawal(id, 'Rejected by admin');
      if (action === 'complete') await adminService.completeWithdrawal(id, `PAY-${Date.now()}`);
      toast.success(`Withdrawal ${action}d`);
      loadWithdrawals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Withdrawal Management</h2>
        <p className="text-sm text-slate-500">Approve, reject, and mark manual payouts as completed.</p>
      </div>

      <div className="fintech-card overflow-hidden">
        {/* Mobile Card View */}
        <div className="sm:hidden divide-y divide-slate-100">
          {withdrawals.map((w) => (
            <div key={w.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{w.customerName}</p>
                  <p className="text-xs text-slate-500">ID #{w.customerId} • {formatDateTime(w.createdAt)}</p>
                </div>
                <StatusBadge status={w.status} />
              </div>
              <div className="flex items-center justify-between text-sm bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="font-bold text-slate-900">{formatCurrency(w.amount)}</span>
                <span className="text-xs font-medium text-slate-600">
                  {(w.payoutDetails || '').split('|')[0].replace(/^Method:\s*/i, '').trim() || '—'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedWithdrawal(w)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" /> View Details
                </button>
                {w.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleAction(w.id, 'approve')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction(w.id, 'reject')}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </>
                )}
                {(w.status === 'APPROVED' || w.status === 'PROCESSING') && (
                  <button
                    onClick={() => handleAction(w.id, 'complete')}
                    className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 text-xs font-semibold"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Payout Method</th>
                <th className="px-5 py-3.5">Bank / UPI Details</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {withdrawals.map((w) => (
                <tr key={w.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{w.customerName}</p>
                    <p className="text-xs text-slate-500">ID #{w.customerId}</p>
                  </td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{formatCurrency(w.amount)}</td>
                  <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                    {(w.payoutDetails || '').split('|')[0].replace(/^Method:\s*/i, '').trim() || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => setSelectedWithdrawal(w)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Details
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(w.createdAt)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={w.status} /></td>
                  <td className="px-5 py-3.5 flex flex-wrap gap-1.5">
                    {w.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleAction(w.id, 'approve')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleAction(w.id, 'reject')}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {(w.status === 'APPROVED' || w.status === 'PROCESSING') && (
                      <button
                        onClick={() => handleAction(w.id, 'complete')}
                        className="px-2.5 py-1 rounded-lg bg-[#071124] text-white text-xs font-semibold"
                      >
                        Mark Completed
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={!!selectedWithdrawal}
        onClose={() => setSelectedWithdrawal(null)}
        title="Customer Payout / Bank Details"
      >
        {selectedWithdrawal && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Customer</p>
                <p className="font-bold text-sm text-slate-900">{selectedWithdrawal.customerName}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Withdrawal Amount</p>
                <p className="font-bold text-base text-emerald-600">
                  {formatCurrency(selectedWithdrawal.amount)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {(selectedWithdrawal.payoutDetails || '')
                .split('|')
                .map((part) => part.trim())
                .filter(Boolean)
                .map((part, idx) => {
                  const [label, ...rest] = part.split(':');
                  const value = rest.join(':').trim();
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 text-sm"
                    >
                      <span className="text-slate-500 font-medium">{value ? label : 'Details'}</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {value || label}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
