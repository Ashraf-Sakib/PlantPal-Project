import api from './api.js';

export const wateringService = {
  // Get watering history for a specific plant
  getWaterLogs: async (userPlantId, limit = 10) => {
    try {
      return await api.get(`/user-plants/${userPlantId}/water-logs?limit=${limit}`);
    } catch (error) {
      console.error('getWaterLogs error:', error);
      throw error;
    }
  }
};
