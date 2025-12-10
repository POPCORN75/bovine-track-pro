import React, { useState, useEffect, useCallback } from 'react';
import StatCard from './StatCard';
import BovineTable from './BovineTable';
import AddBovineModal from '../Bovine/AddBovineModal';
import EditBovineModal from '../Bovine/EditBovineModal';
import { bovinesService } from '../../services/bovinesService';
import { statisticsService } from '../../services/statisticsService';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Dashboard = () => {
  const [bovines, setBovines] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    destination: 'Toutes',
    statut: 'Tous les statuts',
    search: ''
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBovine, setSelectedBovine] = useState(null);

  /* -------------------------------
      fetchData corrigé avec useCallback
     -------------------------------- */
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [bovinesData, statsData] = await Promise.all([
        bovinesService.getAll(filters),
        statisticsService.get()
      ]);

      setBovines(bovinesData.data || []);
      setStatistics(statsData.data || {});
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      alert('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddBovine = async (bovineData) => {
    try {
      await bovinesService.create(bovineData);
      setShowAddModal(false);
      fetchData();
      alert('Bovin ajouté avec succès');
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      alert(error.response?.data?.message || "Erreur lors de l'ajout du bovin");
    }
  };

  const handleEditBovine = async (bovineData) => {
    try {
      await bovinesService.update(selectedBovine.id, bovineData);
      setShowEditModal(false);
      setSelectedBovine(null);
      fetchData();
      alert('Bovin modifié avec succès');
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      alert('Erreur lors de la modification du bovin');
    }
  };

  const handleDeleteBovine = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce bovin ?')) return;

    try {
      await bovinesService.delete(id);
      fetchData();
      alert('Bovin supprimé avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression du bovin');
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Liste des Bovins - BovinTrack Pro', 14, 22);

    doc.setFontSize(11);
    doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

    const tableData = bovines.map(bovin => [
      bovin.numero_serie,
      bovin.numero_boucle,
      bovin.destination,
      bovin.statut,
      bovin.proprietaire,
      new Date(bovin.date_signature).toLocaleDateString('fr-FR')
    ]);

    doc.autoTable({
      head: [['N° Série', 'N° Boucle', 'Destination', 'Statut', 'Propriétaire', 'Date signature']],
      body: tableData,
      startY: 35,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.save('bovins-export.pdf');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Tableau de bord</h1>
          <p className="text-gray-600 mt-1">{bovines.length} bovin(s) enregistré(s)</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <span>➕</span>
          <span>Ajouter un bovin</span>
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Élevage" value={statistics.elevage || 0} icon="🐄" color="blue" />
        <StatCard title="Non abattus" value={statistics.non_abattus || 0} icon="📋" color="yellow" />
        <StatCard title="Abattus" value={statistics.abattus || 0} icon="✅" color="green" />
        <StatCard title="En retard" value={statistics.en_retard || 0} icon="⚠️" color="red" />
      </div>

      {/* Filtres */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4 flex-1">
            
            <input
              type="text"
              placeholder="🔍 Rechercher..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input flex-1"
            />

            <select
              value={filters.destination}
              onChange={(e) => setFilters({ ...filters, destination: e.target.value })}
              className="input md:w-48"
            >
              <option value="Toutes">Toutes</option>
              <option value="Élevage">Élevage</option>
              <option value="Abattage">Abattage</option>
              <option value="Vente">Vente</option>
            </select>

            <select
              value={filters.statut}
              onChange={(e) => setFilters({ ...filters, statut: e.target.value })}
              className="input md:w-48"
            >
              <option value="Tous les statuts">Tous les statuts</option>
              <option value="Enregistré">Enregistré</option>
              <option value="En cours">En cours</option>
              <option value="Abattu">Abattu</option>
              <option value="En retard">En retard</option>
            </select>
          </div>

          <button
            onClick={handleExportPDF}
            className="btn btn-secondary flex items-center space-x-2"
          >
            <span>📥</span>
            <span>Exporter PDF</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Chargement...</p>
          </div>
        ) : (
          <BovineTable
            bovines={bovines}
            onEdit={(bovin) => {
              setSelectedBovine(bovin);
              setShowEditModal(true);
            }}
            onDelete={handleDeleteBovine}
            onViewDetails={(bovin) => {
              setSelectedBovine(bovin);
              setShowEditModal(true);
            }}
          />
        )}
      </div>

      {/* Modals */}
      {showAddModal && (
        <AddBovineModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddBovine}
        />
      )}

      {showEditModal && selectedBovine && (
        <EditBovineModal
          bovine={selectedBovine}
          onClose={() => {
            setShowEditModal(false);
            setSelectedBovine(null);
          }}
          onSubmit={handleEditBovine}
        />
      )}
    </div>
  );
};

export default Dashboard;
