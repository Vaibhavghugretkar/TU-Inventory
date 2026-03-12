import api from './api';

export const userService = {
  async getAllUsers() {
    const response = await api.get('/users');
    return response.data;
  },

  async getPendingManagers() {
    const response = await api.get('/users/pending-managers');
    return response.data;
  },

  async approveManager(userId) {
    const response = await api.put(`/users/approve/${userId}`);
    return response.data;
  },

  async disapproveManager(userId) {
    const response = await api.put(`/users/disapprove/${userId}`);
    return response.data;
  },

  async rejectManager(userId) {
    const response = await api.delete(`/users/reject/${userId}`);
    return response.data;
  }
};