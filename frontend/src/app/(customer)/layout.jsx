'use client';

import {
  LayoutDashboard,
  QrCode,
  ArrowUpRight,
  Receipt,
  UserCircle,
} from 'lucide-react';
import DashboardShell from '@/components/common/DashboardShell';
import ProtectedRoute from '@/components/common/ProtectedRoute';

const CUSTOMER_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/deposits', label: 'Deposit Money', icon: QrCode },
  { href: '/withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
  { href: '/transactions', label: 'Transactions', icon: Receipt },
  { href: '/profile', label: 'Profile', icon: UserCircle },
];

export default function CustomerLayout({ children }) {
  return (
    <ProtectedRoute allowedRole="CUSTOMER">
      <DashboardShell navItems={CUSTOMER_NAV} title="Customer Portal" badgeText="Investor Account">
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
