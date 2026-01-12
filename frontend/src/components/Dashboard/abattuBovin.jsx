import React, { useState, useEffect, useCallback } from 'react';
import BovineTable from './BovineTable';
import AddBovineModal from '../Bovine/AddBovineModal';
import EditBovineModal from '../Bovine/EditBovineModal';
import { bovinesService } from '../../services/bovinesService';
import { statisticsService } from '../../services/statisticsService';
import { pdfService } from '../../services/pdfService';
import toast from 'react-hot-toast';
// ✅ Lucide icons
import {
  Search,
} from 'lucide-react';

const AbattuBovin = () => {
  const [bovines, setBovines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    destination: 'Toutes',
    statut: 'Abattu',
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
        bovinesService.getAbattu(filters),
        statisticsService.get()
      ]);

      setBovines(bovinesData.data || bovinesData || []);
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
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="    Rechercher..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                      className="input pl-10 w-full"
                    />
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

export default AbattuBovin;
