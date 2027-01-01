'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { adminService } from '@/services/admin.service';
import { useToast } from '@/context/ToastContext';
import { formatCurrency } from '@/utils/format';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadCustomers = (q = '') => {
    setLoading(true);
    adminService
      .getCustomers(q)
      .then((res) => setCustomers(res.data || res || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const toggleStatus = async (c) => {
    try {
      await adminService.toggleCustomerStatus(c.id, !c.active);
      toast.success(`Customer ${c.active ? 'suspended' : 'activated'}`);
      loadCustomers(search);
    } catch {
      toast.error('Failed to update customer status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Customer Management</h2>
          <p className="text-sm text-slate-500">Search and activate or suspend customer accounts.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadCustomers(search);
          }}
          className="relative w-full sm:w-72"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          />
        </form>
      </div>

      {loading ? (
        <TableSkeleton />
      ) : (
        <div className="fintech-card overflow-hidden">
          {/* Mobile Card View */}
          <div className="sm:hidden divide-y divide-slate-100">
            {customers.map((c) => (
              <div key={c.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{c.name}</p>
                    <p className="text-xs text-slate-500 truncate">{c.email}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{c.mobileNumber}</p>
                  </div>
                  <StatusBadge status={c.active ? 'ACTIVE' : 'BLOCKED'} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block">Wallet</span>
                    <span className="font-bold text-slate-900">{formatCurrency(c.walletBalance)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Deposited</span>
                    <span className="font-semibold text-slate-700">{formatCurrency(c.totalDeposited || 0)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Invested</span>
                    <span className="font-semibold text-purple-700">{formatCurrency(c.totalInvested || 0)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Withdrawable</span>
                    <span className="font-bold text-emerald-600">{formatCurrency(c.availableWithdrawalBalance || 0)}</span>
                  </div>
                </div>
                <button
                  onClick={() => toggleStatus(c)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    c.active
                      ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {c.active ? 'Block' : 'Unblock'}
                </button>
              </div>
            ))}
          </div>
          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Mobile</th>
                  <th className="px-5 py-3.5">Wallet Balance</th>
                  <th className="px-5 py-3.5">Total Deposited</th>
                  <th className="px-5 py-3.5">Total Invested</th>
                  <th className="px-5 py-3.5">Withdrawable</th>
                  <th className="px-5 py-3.5">Account</th>
                  <th className="px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{c.mobileNumber}</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">{formatCurrency(c.walletBalance)}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-700">{formatCurrency(c.totalDeposited || 0)}</td>
                    <td className="px-5 py-3.5 font-semibold text-purple-700">{formatCurrency(c.totalInvested || 0)}</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-600">{formatCurrency(c.availableWithdrawalBalance || 0)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={c.active ? 'ACTIVE' : 'BLOCKED'} /></td>
                    <td className="px-5 py-3.5 flex flex-wrap gap-2">
                      <button
                        onClick={() => toggleStatus(c)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                          c.active
                            ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {c.active ? 'Block' : 'Unblock'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
