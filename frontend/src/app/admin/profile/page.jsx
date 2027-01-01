'use client';

import { User, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AdminProfilePage() {
  const { user } = useAuth();

  const initials = (user?.name || 'A')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Profile Header */}
      <div className="fintech-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl fintech-gradient text-white font-bold text-lg flex items-center justify-center shadow-md">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{user?.name || 'Platform Admin'}</h1>
            <p className="text-sm text-slate-500">{user?.email || '—'}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5" /> Administrator
        </span>
      </div>

      {/* Account Information */}
      <div className="fintech-card p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-bold text-slate-900">Admin Account Details</h2>
        </div>

        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="flex items-center gap-2 text-slate-500">
              <User className="w-4 h-4 text-slate-400" /> Full Name
            </span>
            <span className="font-semibold text-slate-900">{user?.name || '—'}</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="flex items-center gap-2 text-slate-500">
              <Mail className="w-4 h-4 text-slate-400" /> Email Address
            </span>
            <span className="font-semibold text-slate-900">{user?.email || '—'}</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="flex items-center gap-2 text-slate-500">
              <ShieldCheck className="w-4 h-4 text-slate-400" /> Role
            </span>
            <span className="font-semibold text-slate-900">{user?.role || 'ADMIN'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
