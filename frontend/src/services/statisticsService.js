import api from './api';

export const statisticsService = {
  // Récupérer les statistiques globales de l'utilisateur
  get: async () => {
    const response = await api.get('/statistics');
    return response.data;
  },

  // Récupérer les statistiques par destination
  getByDestination: async () => {
    const response = await api.get('/statistics');
    const stats = response.data.data;
    
    return {
      elevage: stats.elevage || 0,
      abattage: stats.non_abattus || 0,
      vente: stats.total - (stats.elevage || 0) - (stats.non_abattus || 0) || 0
    };
  },

  // Récupérer les statistiques par statut
  getByStatus: async () => {
    const response = await api.get('/statistics');
    const stats = response.data.data;
    
    return {
      enregistre: stats.total - (stats.abattus || 0) - (stats.en_retard || 0) || 0,
      abattus: stats.abattus || 0,
      en_retard: stats.en_retard || 0
    };
  },

  // Calculer le pourcentage de complétion
  getCompletionRate: async () => {
    const response = await api.get('/statistics');
    const stats = response.data.data;
    
    if (stats.total === 0) return 0;
    
    const completed = stats.abattus || 0;
    return Math.round((completed / stats.total) * 100);
  },

  // Obtenir un résumé formaté
  getSummary: async () => {
    const response = await api.get('/statistics');
    const stats = response.data.data;
    
    return {
      total: stats.total || 0,
      elevage: stats.elevage || 0,
      nonAbattus: stats.non_abattus || 0,
      abattus: stats.abattus || 0,
      enRetard: stats.en_retard || 0,
      completionRate: stats.total > 0 ? Math.round((stats.abattus / stats.total) * 100) : 0,
      criticalAlerts: stats.en_retard || 0
    };
  }
};
