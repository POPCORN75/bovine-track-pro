import api from './api';

export const bovinesService = {

  // ✅ Suppression multiple
  bulkDelete: async (ids) => {
    const response = await api.post('/bovines/bulk-delete', { ids });
    return response.data;
  },

  // ✅ Mise à jour du statut multiple
  bulkUpdateStatus: async (ids, statut) => {
    const response = await api.post('/bovines/bulk-update-status', { 
      ids, 
      statut 
    });
    return response.data;
  },

  // Récupérer tous les bovins avec filtres optionnels
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.destination) params.append('destination', filters.destination);
    if (filters.statut) params.append('statut', filters.statut);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/bovines?${params.toString()}`);
    return response.data;
  },

  getAbattu: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.destination) params.append('destination', filters.destination);
    if (filters.statut) params.append('statut', filters.statut);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/bovines/abattu?${params.toString()}`);
    return response.data;
  },

  // Récupérer un bovin par son ID
  getById: async (id) => {
    const response = await api.get(`/bovines/${id}`);
    return response.data;
  },

  // Créer un nouveau bovin
  create: async (bovineData) => {
    const response = await api.post('/bovines', bovineData);
    return response.data;
  },

  // Mettre à jour un bovin existant
  update: async (id, bovineData) => {
    const response = await api.put(`/bovines/${id}`, bovineData);
    return response.data;
  },

  // Supprimer un bovin
  delete: async (id) => {
    const response = await api.delete(`/bovines/${id}`);
    return response.data;
  },

  // Mettre à jour le statut d'un bovin
  updateStatus: async (id, statut) => {
    const response = await api.patch(`/bovines/${id}/status`, { statut });
    return response.data;
  }
};


