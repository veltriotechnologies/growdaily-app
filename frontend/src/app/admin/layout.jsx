'use client';

import {
  LayoutDashboard,
  Users,
  Sliders,
  QrCode,
  ArrowDownToLine,
  ArrowUpFromLine,
  Receipt,
  UserCircle,
} from 'lucide-react';
import DashboardShell from '@/components/common/DashboardShell';
import ProtectedRoute from '@/components/common/ProtectedRoute';

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/investment-plans', label: 'Investment Plans', icon: Sliders },
  { href: '/admin/deposits', label: 'Deposits', icon: ArrowDownToLine },
  { href: '/admin/withdrawals', label: 'Withdrawals', icon: ArrowUpFromLine },
  { href: '/admin/transactions', label: 'Transactions', icon: Receipt },
  { href: '/admin/payment-settings', label: 'Payment QR Settings', icon: QrCode },
  { href: '/admin/profile', label: 'Profile', icon: UserCircle },
];

export default function AdminLayout({ children }) {
  return (
    <ProtectedRoute allowedRole="ADMIN">
      <DashboardShell navItems={ADMIN_NAV} title="Admin Console" badgeText="Administrator">
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
