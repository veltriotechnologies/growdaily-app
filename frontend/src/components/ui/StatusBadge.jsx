'use client';

import { getStatusColor } from '@/utils/format';

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(
        status
      )}`}
    >
      {status || 'UNKNOWN'}
    </span>
  );
}
