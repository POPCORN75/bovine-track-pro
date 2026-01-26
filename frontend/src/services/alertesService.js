import api from './api';

export const alertesService = {
  async getAll() {
    try {
      const response = await api.get('/alertes');
      // S'assurer que response.data est bien un tableau
      console.log('Récupération des alertes:', response.data);
      return Array.isArray(response.data.data) ? response.data.data : [];
    } catch (error) {
      console.error('Erreur lors de la récupération des alertes:', error);
      // Retourner un tableau vide en cas d'erreur
      return [];
    }
  },

  async createAlerte(alerteData) {
    const response = await api.post('/alertes', alerteData);
    return response.data;
  },

  async verifyAlert() {
    const response = await api.get('/alertes/verify');
    console.log(response.data);
    return response.data;
  },

  async markAsRead(id) {
    const response = await api.put(`/alertes/${id}/read`);
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/alertes/${id}`);
    return response.data;
  },

  getUnreadCount(alertes) {
    if (!Array.isArray(alertes)) return 0;
    return alertes.filter(a => a.statut === 'non_lue').length;
  },

  async notifyAdmin(bovines) {
  const response = await api.post('/alertes/notify-admin', { bovines });
  return response.data;
}

};
