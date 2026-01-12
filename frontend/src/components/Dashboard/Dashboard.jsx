import React, { useState, useEffect, useCallback } from 'react';
import StatCard from './StatCard';
import BovineTable from './BovineTable';
import AddBovineModal from '../Bovine/AddBovineModal';
import EditBovineModal from '../Bovine/EditBovineModal';
import { bovinesService } from '../../services/bovinesService';
import { statisticsService } from '../../services/statisticsService';
import { pdfService } from '../../services/pdfService';
import toast from 'react-hot-toast';
import { Toaster } from 'react-hot-toast';

// ✅ Lucide icons
import {
  Plus,
  Download,
  CheckCircle,
  Trash2,
  Search,
  Beef,
  List,
  AlertTriangle
} from 'lucide-react';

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
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [bovinesData, statsData] = await Promise.all([
        bovinesService.getAll(filters),
        statisticsService.get()
      ]);

      setBovines(bovinesData.data || bovinesData || []);

      setStatistics(statsData.data || statsData || {});
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setSelectedIds([]);
  }, [bovines]);

  const handleAddBovine = async (bovineData) => {
    try {
      await bovinesService.create(bovineData);
      setShowAddModal(false);
      fetchData();
      toast.success('Bovin ajouté avec succès');
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      toast.error(error.response?.data?.message || "Erreur lors de l'ajout du bovin");
    }
  };

  const handleEditBovine = async (bovineData) => {
    try {
      await bovinesService.update(selectedBovine.id, bovineData);
      setShowEditModal(false);
      setSelectedBovine(null);
      fetchData();
      toast.success('Bovin modifié avec succès');
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      toast.error('Erreur lors de la modification du bovin');
    }
  };

  const handleDeleteBovine = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce bovin ?')) return;

    try {
      await bovinesService.delete(id);
      fetchData();
      toast.success('Bovin supprimé avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.error('Erreur lors de la suppression du bovin');
    }
  };

  const handleSelectOne = (id, checked) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(bovines.map(b => b.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      toast.error('Aucun bovin sélectionné');
      return;
    }

    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer ${selectedIds.length} bovin(s) ?`)) {
      return;
    }

    try {
      await bovinesService.bulkDelete(selectedIds);
      setSelectedIds([]);
      fetchData();
      toast.success(`${selectedIds.length} bovin(s) supprimé(s) avec succès`);
    } catch (error) {
      console.error('Erreur lors de la suppression multiple:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleBulkStatusChange = async () => {
    if (selectedIds.length === 0) {
      toast.error('Aucun bovin sélectionné');
      return;
    }

    if (!window.confirm(`Êtes-vous sûr de vouloir marquer ${selectedIds.length} bovin(s) comme "Abattu" ?`)) {
      return;
    }

    try {
      await bovinesService.bulkUpdateStatus(selectedIds, 'abattu');
      setSelectedIds([]);
      fetchData();
      toast.success(`${selectedIds.length} bovin(s) marqué(s) comme "Abattu"`);
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error);
      toast.error('Erreur lors du changement de statut');
    }
  };

  const handleBulkExportPDF = () => {
    if (selectedIds.length === 0) {
      toast.error('Aucun bovin sélectionné');
      return;
    }

    try {
      const selectedBovines = bovines.filter(b => selectedIds.includes(b.id));
      pdfService.exportBovinesPDF(
        selectedBovines,
        `Bovins sélectionnés - ${selectedIds.length} bovin(s)`
      );
      toast.success(`PDF de ${selectedIds.length} bovin(s) exporté avec succès`);
    } catch (error) {
      console.error('Erreur export PDF:', error);
      toast.error('Erreur lors de l\'export PDF');
    }
  };

  const handleExportPDF = () => {
    try {
      let filteredBovines = [...bovines];

      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredBovines = filteredBovines.filter(b =>
          b.numero_serie?.toLowerCase().includes(searchLower) ||
          b.numero_boucle?.toLowerCase().includes(searchLower) ||
          b.proprietaire?.toLowerCase().includes(searchLower)
        );
      }

      if (filters.destination !== 'Toutes') {
        filteredBovines = filteredBovines.filter(b => b.destination === filters.destination);
      }

      if (filters.statut !== 'Tous les statuts') {
        filteredBovines = filteredBovines.filter(b => b.statut === filters.statut);
      }

      pdfService.exportBovinesPDF(filteredBovines, 'Liste des Bovins - BovinTrack Pro');
      toast.success('PDF exporté avec succès');
    } catch (error) {
      console.error('Erreur export PDF:', error);
      toast.error('Erreur lors de l\'export PDF');
    }
  };

  const handleExportFichePDF = (bovine) => {
    try {
      pdfService.exportBovineFichePDF(bovine);
      toast.success('Fiche PDF générée avec succès');
    } catch (error) {
      console.error('Erreur export fiche PDF:', error);
      toast.error('Erreur lors de l\'export de la fiche');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Toaster position="top-right" toastOptions={{ duration: 6000 }} />

      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Tableau de bord</h1>
          <p className="text-gray-600 mt-1">
            {bovines.length} bovin(s) enregistré(s)
            {selectedIds.length > 0 && (
              <span className="ml-2 text-blue-600 font-semibold">
                • {selectedIds.length} sélectionné(s)
              </span>
            )}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus size={18} />
          <span>Ajouter un bovin</span>
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Élevage" value={statistics.elevage || 0} icon={<Beef size={22} />} color="blue" />
        <StatCard title="Non abattus" value={statistics.non_abattus || 0} icon={<List size={22} />} color="yellow" />
        <StatCard title="Abattus" value={statistics.abattus || 0} icon={<CheckCircle size={22} />} color="green" />
        <StatCard title="En retard" value={statistics.en_retard || 0} icon={<AlertTriangle size={22} />} color="red" />
      </div>

      {/* Barre actions multiples */}
      {selectedIds.length > 0 && (
        <div className="card bg-blue-50 border-2 border-blue-200">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-blue-800 font-semibold">
              {selectedIds.length} bovin(s) sélectionné(s)
            </span>

            <div className="flex gap-3">
              <button onClick={handleBulkExportPDF} className="btn bg-green-600 text-white flex items-center space-x-2">
                <Download size={18} />
                <span>Exporter PDF</span>
              </button>

              <button onClick={handleBulkStatusChange} className="btn bg-yellow-600 text-white flex items-center space-x-2">
                <CheckCircle size={18} />
                <span>Marquer "Abattu"</span>
              </button>

              <button onClick={handleBulkDelete} className="btn bg-red-600 text-white flex items-center space-x-2">
                <Trash2 size={18} />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filtres */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input pl-10 w-full"
            />
          </div>

          <select value={filters.destination} onChange={(e) => setFilters({ ...filters, destination: e.target.value })} className="input md:w-48">
            <option value="Toutes">Toutes</option>
            <option value="elevage">Élevage</option>
            <option value="abattoir">Abattoir</option>
          </select>

          <select value={filters.statut} onChange={(e) => setFilters({ ...filters, statut: e.target.value })} className="input md:w-48">
            <option value="Tous les statuts">Tous les statuts</option>
            <option value="elevage">Élevage</option>
            <option value="non_abattu">Non abattu</option>
            <option value="abattu">Abattu</option>
            <option value="en_retard">En retard</option>
          </select>

          <button onClick={handleExportPDF} className="btn btn-secondary flex items-center space-x-2">
            <Download size={18} />
            <span>Exporter PDF</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="text-center py-12">Chargement...</div>
        ) : (
          <BovineTable
            bovines={bovines}
            selectedIds={selectedIds}
            onSelectOne={handleSelectOne}
            onSelectAll={handleSelectAll}
            onEdit={(b) => { setSelectedBovine(b); setShowEditModal(true); }}
            onDelete={handleDeleteBovine}
            onViewDetails={(b) => { setSelectedBovine(b); setShowEditModal(true); }}
            onExportFiche={handleExportFichePDF}
          />
        )}
      </div>

      {showAddModal && <AddBovineModal onClose={() => setShowAddModal(false)} onSubmit={handleAddBovine} />}
      {showEditModal && selectedBovine && (
        <EditBovineModal
          bovine={selectedBovine}
          onClose={() => { setShowEditModal(false); setSelectedBovine(null); }}
          onSubmit={handleEditBovine}
        />
      )}
    </div>
  );
};

export default Dashboard;
