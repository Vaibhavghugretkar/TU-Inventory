import api from './api';

export const orderService = {
  async createRazorpayOrder() {
    const response = await api.post('/orders/create-razorpay-order');
    return response.data;
  },

  async verifyPayment(paymentData) {
    const response = await api.post('/orders/verify-payment', paymentData);
    return response.data;
  },

  async getMyOrders() {
    const response = await api.get('/orders/my-orders');
    return response.data;
  },

  async getAllOrders() {
    const response = await api.get('/orders/all');
    return response.data;
  },

  async getSalesAnalytics() {
    const response = await api.get('/orders/sales-analytics');
    return response.data;
  }
};