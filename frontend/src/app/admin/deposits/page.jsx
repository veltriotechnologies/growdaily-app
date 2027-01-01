'use client';

import { useEffect, useState } from 'react';
import { Eye, Check, X } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { adminService } from '@/services/admin.service';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { ASSET_BASE_URL } from '@/services/api';

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState(null);
  const toast = useToast();

  const loadDeposits = () => {
    adminService
      .getDeposits()
      .then((res) => setDeposits(res.data || res || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDeposits();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'approve') {
        await adminService.approveDeposit(id);
        toast.success('Deposit approved & wallet credited');
      } else {
        await adminService.rejectDeposit(id, 'Rejected by admin');
        toast.info('Deposit rejected');
      }
      loadDeposits();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Deposit Verification</h2>
        <p className="text-sm text-slate-500">Inspect UPI screenshots and approve or reject manual QR deposits.</p>
      </div>

      <div className="fintech-card overflow-hidden">
        {/* Mobile Card View */}
        <div className="sm:hidden divide-y divide-slate-100">
          {deposits.map((d) => (
            <div key={d.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{d.customerName}</p>
                  <p className="text-xs text-slate-500">ID #{d.customerId} • {formatDateTime(d.createdAt)}</p>
                </div>
                <StatusBadge status={d.status} />
              </div>
              <div className="flex items-center justify-between text-sm bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="font-bold text-slate-900">{formatCurrency(d.amount)}</span>
                <span className="font-mono text-xs text-slate-600 break-all">UTR: {d.upiTransactionId}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {d.screenshotUrl && (
                  <button
                    onClick={() => setPreviewUrl(d.screenshotUrl.startsWith('http') ? d.screenshotUrl : `${ASSET_BASE_URL}${d.screenshotUrl}`)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" /> Proof
                  </button>
                )}
                {d.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleAction(d.id, 'approve')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleAction(d.id, 'reject')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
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
                <th className="px-5 py-3.5">UPI Ref ID</th>
                <th className="px-5 py-3.5">Screenshot</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deposits.map((d) => (
                <tr key={d.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{d.customerName}</p>
                    <p className="text-xs text-slate-500">ID #{d.customerId}</p>
                  </td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{formatCurrency(d.amount)}</td>
                  <td className="px-5 py-3.5 font-mono text-xs">{d.upiTransactionId}</td>
                  <td className="px-5 py-3.5">
                    {d.screenshotUrl ? (
                      <button
                        onClick={() =>
                          setPreviewUrl(
                            d.screenshotUrl.startsWith('http') ? d.screenshotUrl : `${ASSET_BASE_URL}${d.screenshotUrl}`
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{formatDateTime(d.createdAt)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={d.status} /></td>
                  <td className="px-5 py-3.5">
                    {d.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(d.id, 'approve')}
                          className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          title="Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleAction(d.id, 'reject')}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                          title="Reject"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!previewUrl} onClose={() => setPreviewUrl(null)} title="Payment Screenshot">
        {previewUrl && <img src={previewUrl} alt="Payment Proof" className="w-full rounded-xl border border-slate-200" />}
      </Modal>
    </div>
  );
}
