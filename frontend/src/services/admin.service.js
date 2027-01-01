import api from './api';

export const adminService = {
  getDashboard: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },
  getCustomers: async (search = '') => {
    const res = await api.get('/admin/customers', { params: { search } });
    return res.data;
  },
  getCustomerDetails: async (id) => {
    const res = await api.get(`/admin/customers/${id}`);
    return res.data;
  },
  toggleCustomerStatus: async (id, active) => {
    const res = await api.put(`/admin/customers/${id}/status`, { active });
    return res.data;
  },
  updateKycStatus: async (id, status, remarks = '') => {
    const res = await api.put(`/admin/customers/${id}/kyc`, { status, remarks });
    return res.data;
  },
  getProducts: async () => {
    const res = await api.get('/admin/products');
    return res.data;
  },
  createProduct: async (formData) => {
    const res = await api.post('/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  updateProduct: async (id, formData) => {
    const res = await api.put(`/admin/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  deleteProduct: async (id) => {
    const res = await api.delete(`/admin/products/${id}`);
    return res.data;
  },
  getPlans: async () => {
    const res = await api.get('/admin/investment-plans');
    return res.data;
  },
  createPlan: async (data) => {
    const res = await api.post('/admin/investment-plans', data);
    return res.data;
  },
  updatePlan: async (id, data) => {
    const res = await api.put(`/admin/investment-plans/${id}`, data);
    return res.data;
  },
  getDeposits: async () => {
    const res = await api.get('/admin/deposits');
    return res.data;
  },
  approveDeposit: async (id, remarks = '') => {
    const res = await api.put(`/admin/deposits/${id}/approve`, { remarks });
    return res.data;
  },
  rejectDeposit: async (id, remarks = '') => {
    const res = await api.put(`/admin/deposits/${id}/reject`, { remarks });
    return res.data;
  },
  getWithdrawals: async () => {
    const res = await api.get('/admin/withdrawals');
    return res.data;
  },
  approveWithdrawal: async (id, remarks = '') => {
    const res = await api.put(`/admin/withdrawals/${id}/approve`, { remarks });
    return res.data;
  },
  rejectWithdrawal: async (id, remarks = '') => {
    const res = await api.put(`/admin/withdrawals/${id}/reject`, { remarks });
    return res.data;
  },
  completeWithdrawal: async (id, referenceId = '', remarks = '') => {
    const res = await api.put(`/admin/withdrawals/${id}/complete`, { referenceId, remarks });
    return res.data;
  },
  getTransactions: async () => {
    const res = await api.get('/admin/transactions');
    return res.data;
  },
  getPaymentSettings: async () => {
    const res = await api.get('/admin/payment-settings');
    return res.data;
  },
  updatePaymentSettings: async (formData) => {
    const res = await api.put('/admin/payment-settings', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};
