import api from './api';

export const productService = {
  getProducts: async () => {
    const res = await api.get('/products');
    return res.data;
  },
  getProductById: async (id) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },
  getPlans: async () => {
    const res = await api.get('/investment-plans');
    return res.data;
  },
};
