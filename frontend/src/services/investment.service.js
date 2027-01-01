import api from './api';

export const investmentService = {
  getDashboard: async () => {
    const res = await api.get('/customer/dashboard');
    return res.data;
  },
  getInvestments: async () => {
    const res = await api.get('/investments');
    return res.data;
  },
  createInvestment: async (data) => {
    const res = await api.post('/investments', data);
    return res.data;
  },
  getTransactions: async () => {
    const res = await api.get('/transactions');
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get('/customer/profile');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put('/customer/profile', data);
    return res.data;
  },
  submitKyc: async (formData) => {
    const res = await api.post('/customer/kyc', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};
