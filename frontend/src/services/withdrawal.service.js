import api from './api';

export const withdrawalService = {
  getWithdrawals: async () => {
    const res = await api.get('/withdrawals');
    return res.data;
  },
  requestWithdrawal: async (data) => {
    const res = await api.post('/withdrawals', data);
    return res.data;
  },
};
