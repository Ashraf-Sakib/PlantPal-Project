import api from './api.js';

export const dashboardService = {
  // Get dashboard stats
  getStats: async (userId) => {
    try {
      return await api.get(`/dashboard/stats?userId=${userId}`);
    } catch (error) {
      console.error('getStats error:', error);
      throw error;
    }
  }
};