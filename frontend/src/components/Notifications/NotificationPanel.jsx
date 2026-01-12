import React, { useState, useEffect } from 'react';
import { alertesService } from '../../services/alertesService';
import { formatDate } from '../../utils/helpers';

const NotificationPanel = () => {
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    verifyAlert();
    fetchAlertes();
  }, []);

  const fetchAlertes = async () => {
    try {
      setLoading(true);
      const response = await alertesService.getAll();
      setAlertes(response || []);
      console.log('Alertes chargées:', response);
    } catch (error) {
      console.error('Erreur lors du chargement des alertes:', error);
    } finally {
      setLoading(false);
    }
  };

  const verifyAlert = async () => {
    try {
      const reponse = await alertesService.verifyAlert();
      if (reponse.countLate > 0) {
        await createAlerte(reponse.data);
      }
    } catch (error) {
      console.error('Erreur lors de la vérification des alertes:', error);
    }
  };

  const createAlerte = async (data) => {
    console.log('test:', data);
    if (data && data.length > 0) {
      for (const bovine of data) {
        const alerte = {
          bovine_id: bovine.numero_serie,
          type_alerte: 'Retard',
          message: `Fiche bovin Numéro: ${bovine.numero_serie} en retard`
        };
        await alertesService.createAlerte(alerte); 
      }
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await alertesService.markAsRead(id);
      fetchAlertes();
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'alerte:', error);
    }
  };

  const handleDeleteAlerte = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette alerte ?')) {
      return;
    }

    try {
      await alertesService.delete(id);
      fetchAlertes();
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'alerte:', error);
    }
  };

  const unreadCount = alertes.filter(a => !a.lue).length;

  const getAlertIcon = (type) => {
    const icons = {
      'Vaccination': '💉',
      'Signature': '📝',
      'Retard': '⚠️'
    };
    return icons[type] || '📢';
  };

  const getAlertColor = (type) => {
    const colors = {
      'Vaccination': 'bg-blue-100 border-blue-300',
      'Signature': 'bg-yellow-100 border-yellow-300',
      'Retard': 'bg-red-100 border-red-300'
    };
    return colors[type] || 'bg-gray-100 border-gray-300';
  };

  return (
    <div className="relative">
      {/* Notification bell */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="relative text-gray-700 hover:text-blue-600 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notification panel */}
      {showPanel && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowPanel(false)}
          />
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-2xl z-50 animate-fade-in max-h-[500px] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-4 border-b bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Notifications</h3>
                <span className="bg-white text-blue-600 text-xs font-bold px-2 py-1 rounded-full">
                  {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Alerts list */}
            <div className="overflow-y-auto flex-1">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-gray-600 text-sm">Chargement...</p>
                </div>
              ) : alertes.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-5xl mb-3">🔔</div>
                  <p className="text-gray-500">Aucune notification</p>
                </div>
              ) : (
                <div className="divide-y">
                  {alertes.map((alerte) => (
                    <div
                      key={alerte.id}
                      className={`p-4 transition-colors hover:bg-gray-50 ${
                        !alerte.lue ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${getAlertColor(alerte.type_alerte)}`}>
                          {getAlertIcon(alerte.type_alerte)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                {alerte.type_alerte}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                {alerte.message}
                              </p>
                              <p className="text-xs text-gray-500 mt-2">
                                Bovin: {alerte.numero_serie} - {alerte.proprietaire}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {formatDate(alerte.date_creation)}
                              </p>
                            </div>
                            <div className="flex space-x-1">
                              {!alerte.lue && (
                                <button
                                  onClick={() => handleMarkAsRead(alerte.id)}
                                  className="text-blue-600 hover:text-blue-800"
                                  title="Marquer comme lue"
                                >
                                  ✓
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteAlerte(alerte.id)}
                                className="text-red-600 hover:text-red-800"
                                title="Supprimer"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {alertes.length > 0 && (
              <div className="p-3 border-t bg-gray-50">
                <button
                  onClick={() => {
                    alertes.forEach(a => {
                      if (!a.lue) handleMarkAsRead(a.id);
                    });
                  }}
                  className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Tout marquer comme lu
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationPanel;
