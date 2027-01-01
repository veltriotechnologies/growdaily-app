import api from '@/services/api';

export const PLANS_STORAGE_KEY = 'growdaily_investment_plans';

export const DEFAULT_PLANS = [
  {
    key: 'daily',
    title: 'Daily Withdrawal Plan',
    subtitle: 'Daily Interest Payouts • Minimum ₹10,000',
    theme: 'purple',
    rows: [
      { deposit: 10000, interest: '₹250', charges: '₹50', inHand: '₹200' },
      { deposit: 20000, interest: '₹650', charges: '₹100', inHand: '₹550' },
      { deposit: 40000, interest: '₹1,400', charges: '₹200', inHand: '₹1,200' },
      { deposit: 50000, interest: '₹1,600', charges: '₹200', inHand: '₹1,400' },
      { deposit: 100000, interest: '₹3,400', charges: '₹400', inHand: '₹3,000' },
    ],
  },
  {
    key: 'weekly',
    title: 'Weekly Withdrawal Plan',
    subtitle: 'Weekly Interest Payouts • Minimum ₹10,000',
    theme: 'emerald',
    rows: [
      { deposit: 10000, interest: '₹2,300', charges: '₹200', inHand: '₹2,100' },
      { deposit: 20000, interest: '₹4,400', charges: '₹200', inHand: '₹4,200' },
      { deposit: 40000, interest: '₹9,400', charges: '₹400', inHand: '₹9,000' },
      { deposit: 50000, interest: '₹11,000', charges: '₹500', inHand: '₹10,500' },
      { deposit: 100000, interest: '₹23,000', charges: '₹1,000', inHand: '₹22,000' },
    ],
  },
  {
    key: 'monthly',
    title: 'Monthly Withdrawal Plan',
    subtitle: 'Monthly Interest Payouts • Minimum ₹10,000',
    theme: 'indigo',
    rows: [
      { deposit: 10000, interest: '₹11,000', charges: '₹500', inHand: '₹10,500' },
      { deposit: 20000, interest: '₹23,000', charges: '₹1,500', inHand: '₹21,500' },
      { deposit: 40000, interest: '₹44,000', charges: '₹2,000', inHand: '₹42,000' },
      { deposit: 50000, interest: '₹55,000', charges: '₹2,500', inHand: '₹52,500' },
      { deposit: 100000, interest: '₹1,08,000', charges: '₹3,500', inHand: '₹1,04,500' },
    ],
  },
];

export function getPlans() {
  if (typeof window === 'undefined') return DEFAULT_PLANS;
  try {
    const raw = localStorage.getItem(PLANS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PLANS;
}

export function savePlans(plans) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plans));
  } catch {
    // ignore storage errors
  }
}

export async function fetchPlansFromDb() {
  try {
    const res = await api.get('/plan-configs');
    const json = res.data?.configJson;
    if (json) {
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        savePlans(parsed);
        return parsed;
      }
    }
  } catch {
    // fallback to local/default
  }
  return getPlans();
}

export async function savePlansToDb(plans) {
  savePlans(plans);
  await api.put('/admin/plan-configs', { configJson: JSON.stringify(plans) });
}
