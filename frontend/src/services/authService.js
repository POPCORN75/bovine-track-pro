import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (email, password, full_name) => {
    const response = await api.post('/auth/register', { email, password, full_name });
    return response.data;
  },

  verifyToken: async (token) => {
    const response = await api.get(`/auth/verify?t=${new Date().getTime()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get(`/auth/profile?t=${new Date().getTime()}`);
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  updatePassword: async (data) => {
    const response = await api.put('/auth/password', data);
    return response.data;
  },

  uploadPhoto: async (formData) => {
    const response = await api.post('/auth/upload-photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};
