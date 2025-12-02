import api from './api.js';

export const authService = {
  login: async (email, password) => {
    return api.post('/auth/login', { email, password });
  },

  register: async (username, email, password, fullName) => {
    return api.post('/auth/register', { 
      username, 
      email, 
      password, 
      fullName 
    });
  },

  logout: async () => {
    return api.post('/auth/logout');
  },

  getCurrentUser: async () => {
    return api.get('/auth/me');
  }
};