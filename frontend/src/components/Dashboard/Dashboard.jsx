import React, { useState, useEffect, useCallback } from 'react';
import StatCard from './StatCard';
import BovineTable from './BovineTable';
import AddBovineModal from '../Bovine/AddBovineModal';
import EditBovineModal from '../Bovine/EditBovineModal';
import { bovinesService } from '../../services/bovinesService';
import { statisticsService } from '../../services/statisticsService';
import { pdfService } from '../../services/pdfService';
import toast, { Toaster } from 'react-hot-toast';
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
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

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

  // Chart Data Preparation
  const barData = [
    { name: 'Élevage', valeur: statistics.elevage || 0, fill: '#3b82f6' },
    { name: 'Non Abattus', valeur: statistics.non_abattus || 0, fill: '#eab308' },
    { name: 'Abattus', valeur: statistics.abattus || 0, fill: '#22c55e' },
    { name: 'En retard', valeur: statistics.en_retard || 0, fill: '#ef4444' }
  ];

  const pieData = [
    { name: 'Élevage', value: statistics.elevage || 0 },
    { name: 'En cours', value: Math.max(0, (statistics.non_abattus || 0) - (statistics.en_retard || 0)) },
    { name: 'Abattus', value: statistics.abattus || 0 },
    { name: 'En retard', value: statistics.en_retard || 0 }
  ];

  const COLORS = ['#3b82f6', '#eab308', '#22c55e', '#ef4444'];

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
      toast.success('FIB créée avec succès');
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      toast.error(error.response?.data?.message || "Erreur lors de la création du FIB");
    }
  };

  const handleEditBovine = async (bovineData) => {
    try {
      await bovinesService.update(selectedBovine.id, bovineData);
      setShowEditModal(false);
      setSelectedBovine(null);
      fetchData();
      toast.success('FIB modifié avec succès');
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      toast.error('Erreur lors de la modification du FIB');
    }
  };

  const handleDeleteBovine = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce FIB ?')) return;

    try {
      await bovinesService.delete(id);
      fetchData();
      toast.success('FIB supprimé avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.error('Erreur lors de la suppression du FIB');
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
      toast.error('Aucun FIB sélectionné');
      return;
    }

    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer ${selectedIds.length} FIB ?`)) {
      return;
    }

    try {
      await bovinesService.bulkDelete(selectedIds);
      setSelectedIds([]);
      fetchData();
      toast.success(`${selectedIds.length} FIB supprimé(s) avec succès`);
    } catch (error) {
      console.error('Erreur lors de la suppression multiple:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleBulkStatusChange = async () => {
    if (selectedIds.length === 0) {
      toast.error('Aucun FIB sélectionné');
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
        `FIB sélectionnés - ${selectedIds.length} FIB`
      );
      toast.success(`PDF de ${selectedIds.length} FIB exporté avec succès`);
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

      pdfService.exportBovinesPDF(filteredBovines, 'Liste des Fiches Individuelles Bovines (FIB)');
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
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Tableau de bord</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {bovines.length} FIB enregistré(s)
            {selectedIds.length > 0 && (
              <span className="ml-2 text-blue-600 dark:text-blue-400 font-semibold">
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
          <span>Créer une FIB</span>
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Élevage" value={statistics.elevage || 0} icon={<Beef size={22} />} color="blue" />
        <StatCard title="Non abattus" value={statistics.non_abattus || 0} icon={<List size={22} />} color="yellow" />
        <StatCard title="Abattus" value={statistics.abattus || 0} icon={<CheckCircle size={22} />} color="green" />
        <StatCard title="En retard" value={statistics.en_retard || 0} icon={<AlertTriangle size={22} />} color="red" />
      </div>

      {/* Statistiques Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
        {/* Diagramme en bâtons */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg group-hover:scale-110 transition-transform">
              <List size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            Répartition par Statut
          </h3>
          <div className="h-80 w-full font-sans">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:opacity-10" />
                <XAxis
                  dataKey="name"
                  stroke="#9ca3af"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#9ca3af"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  contentStyle={{
                    backgroundColor: 'var(--tooltip-bg, #fff)',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    padding: '12px',
                    color: '#374151'
                  }}
                  itemStyle={{ color: '#374151', fontWeight: 600 }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="valeur" name="Bovins" radius={[6, 6, 0, 0]} animationDuration={1500}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Diagramme circulaire */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg group-hover:scale-110 transition-transform">
              <Beef size={20} className="text-purple-600 dark:text-purple-400" />
            </div>
            Vue d'ensemble
          </h3>
          <div className="h-80 w-full flex items-center justify-center font-sans">
            {pieData.filter(d => d.value > 0).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                    animationDuration={1500}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ outline: 'none' }} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--tooltip-bg, #fff)',
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      padding: '12px',
                      color: '#374151'
                    }}
                    itemStyle={{ color: '#374151', fontWeight: 600 }}
                  />
                  <Legend
                    layout="vertical"
                    verticalAlign="middle"
                    align="right"
                    iconType="circle"
                    formatter={(value, entry) => <span className="text-gray-600 dark:text-gray-400 font-medium ml-2">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 h-full">
                <div className="bg-gray-100 dark:bg-slate-700 p-4 rounded-full mb-3">
                  <AlertTriangle size={32} />
                </div>
                <p>Aucune donnée disponible pour le moment</p>
              </div>
            )}
          </div>
        </div>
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
      <div className="card dark:bg-slate-800 dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input pl-10 w-full dark:bg-slate-700 dark:border-slate-600 dark:text-white"
            />
          </div>

          <select value={filters.destination} onChange={(e) => setFilters({ ...filters, destination: e.target.value })} className="input md:w-48 dark:bg-slate-700 dark:border-slate-600 dark:text-white">
            <option value="Toutes">Toutes</option>
            <option value="elevage">Élevage</option>
            <option value="abattoir">Abattoir</option>
          </select>

          <select value={filters.statut} onChange={(e) => setFilters({ ...filters, statut: e.target.value })} className="input md:w-48 dark:bg-slate-700 dark:border-slate-600 dark:text-white">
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
      <div className="card dark:bg-slate-800 dark:border-slate-700">
        {loading ? (
          <div className="text-center py-12 dark:text-gray-400">Chargement...</div>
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
