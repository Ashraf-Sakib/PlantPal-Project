import api from './api.js';

export const plantService = {
  // Get all plants from library
  getAllPlants: async () => {
    try {
      return await api.get('/plants');
    } catch (error) {
      console.error('getAllPlants error:', error);
      throw error;
    }
  },

  // Get user's plants
  getUserPlants: async (userId) => {
    try {
      return await api.get(`/user-plants?userId=${userId}`);
    } catch (error) {
      console.error('getUserPlants error:', error);
      throw error;
    }
  },

  // Add plant to user's collection
  addUserPlant: async (data) => {
    try {
      return await api.post('/user-plants', data);
    } catch (error) {
      console.error('addUserPlant error:', error);
      throw error;
    }
  },

  // Delete user's plant
  deleteUserPlant: async (id) => {
    try {
      return await api.delete(`/user-plants/${id}`);
    } catch (error) {
      console.error('deleteUserPlant error:', error);
      throw error;
    }
  },

  // Update user's plant
  updateUserPlant: async (id, data) => {
    try {
      return await api.put(`/user-plants/${id}`, data);
    } catch (error) {
      console.error('updateUserPlant error:', error);
      throw error;
    }
  },

  // Water a plant
  waterPlant: async (id, notes = null) => {
    try {
      return await api.post(`/user-plants/${id}/water`, { notes });
    } catch (error) {
      console.error('waterPlant error:', error);
      throw error;
    }
  },

  // Get water logs for a plant
  getWaterLogs: async (id, limit = 20) => {
    try {
      return await api.get(`/user-plants/${id}/water-logs?limit=${limit}`);
    } catch (error) {
      console.error('getWaterLogs error:', error);
      throw error;
    }
  },

  // Create a new plant in library
  createPlant: async (data) => {
    try {
      return await api.post('/plants', data);
    } catch (error) {
      console.error('createPlant error:', error);
      throw error;
    }
  }
};
