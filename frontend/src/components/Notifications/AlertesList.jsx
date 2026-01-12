import React, { useState, useEffect } from 'react';
import { alertesService } from '../../services/alertesService';
import { formatDateTime } from '../../utils/helpers';
import PropTypes from 'prop-types';


const AlertesList = () => {
  const [alertes, setAlertes] = useState([]); // Initialisation avec tableau vide
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAlertes();
  }, []);

  const loadAlertes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await alertesService.getAll();
      
      // Vérifier que data est bien un tableau
      if (Array.isArray(data)) {
        setAlertes(data);
      } else {
        console.error('Format de données incorrect:', data);
        setAlertes([]);
      }
    } catch (error) {
      console.error('Erreur chargement alertes:', error);
      setError(error.message);
      setAlertes([]); // S'assurer que c'est un tableau même en cas d'erreur
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await alertesService.markAsRead(id);
      loadAlertes();
    } catch (error) {
      console.error('Erreur marquage alerte:', error);
      alert('Erreur lors du marquage de l\'alerte');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette alerte ?')) return;
    
    try {
      await alertesService.delete(id);
      loadAlertes();
    } catch (error) {
      console.error('Erreur suppression alerte:', error);
      alert('Erreur lors de la suppression');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-800">❌ Erreur: {error}</p>
        <button 
          onClick={loadAlertes}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Réessayer
        </button>
      </div>
    );
  }

  // S'assurer que alertes est bien un tableau avant de filter
  const safeAlertes = Array.isArray(alertes) ? alertes : [];
  const unreadAlertes = safeAlertes.filter(a => a.statut === 'non_lue');
  const readAlertes = safeAlertes.filter(a => a.statut === 'lue');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Alertes</h1>
          <p className="text-gray-600 mt-1">{safeAlertes.length} alerte(s) enregistrée(s)</p>
        </div>
      </div>

      {/* Notifications Panel */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center mb-6">
          <span className="text-2xl mr-3">🔔</span>
          <h2 className="text-xl font-semibold text-gray-800">Notifications</h2>
        </div>

        {safeAlertes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔔</div>
            <p className="text-gray-500 text-lg">Aucune alerte pour le moment</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Alertes non lues */}
            {unreadAlertes.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Non lues ({unreadAlertes.length})
                </h3>
                <div className="space-y-3">
                  {unreadAlertes.map((alerte) => (
                    <AlerteCard
                      key={alerte.id}
                      alerte={alerte}
                      onMarkAsRead={handleMarkAsRead}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Alertes lues */}
            {readAlertes.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Lues ({readAlertes.length})
                </h3>
                <div className="space-y-3">
                  {readAlertes.map((alerte) => (
                    <AlerteCard
                      key={alerte.id}
                      alerte={alerte}
                      onMarkAsRead={handleMarkAsRead}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Composant pour une carte d'alerte
const AlerteCard = ({ alerte, onMarkAsRead, onDelete }) => {
  const isUnread = alerte.statut === 'non_lue';

  return (
    <div
      className={`p-4 rounded-lg border transition-all ${
        isUnread
          ? 'bg-red-50 border-red-200'
          : 'bg-gray-50 border-gray-200 opacity-70'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-xl">
              {alerte.type_alerte === 'retard' ? '⚠️' : '🔔'}
            </span>
            <span
              className={`text-xs font-semibold px-2 py-1 rounded ${
                isUnread
                  ? 'bg-red-100 text-red-800'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {isUnread ? 'Non lue' : 'Lue'}
            </span>
            <span className="text-xs text-gray-500">
              {formatDateTime(alerte.date_creation)}
            </span>
          </div>
          <p className="text-sm text-gray-800 font-medium mb-1">
            {alerte.message}
          </p>
          {alerte.numero_serie && (
            <p className="text-xs text-gray-600">
              Bovin: {alerte.numero_serie} - {alerte.numero_boucle}
            </p>
          )}
        </div>

        <div className="flex items-center space-x-2 ml-4">
          {isUnread && (
            <button
              onClick={() => onMarkAsRead(alerte.id)}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium px-2 py-1 rounded hover:bg-blue-100"
              title="Marquer comme lue"
            >
              ✓
            </button>
          )}
          <button
            onClick={() => onDelete(alerte.id)}
            className="text-red-600 hover:text-red-800 text-sm font-medium px-2 py-1 rounded hover:bg-red-100"
            title="Supprimer"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
};
AlerteCard.propTypes = {
  alerte: PropTypes.shape({
    id: PropTypes.number.isRequired,
    statut: PropTypes.string.isRequired,
    type_alerte: PropTypes.string.isRequired,
    date_creation: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    numero_serie: PropTypes.string,
    numero_boucle: PropTypes.string,
  }).isRequired,
  onMarkAsRead: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};


export default AlertesList;
