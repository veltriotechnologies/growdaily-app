import api from './api';

export const depositService = {
  getPaymentConfig: async () => {
    const res = await api.get('/customer/payment-config');
    return res.data;
  },
  getDeposits: async () => {
    const res = await api.get('/deposits');
    return res.data;
  },
  submitDeposit: async (formData) => {
    const res = await api.post('/deposits', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};
