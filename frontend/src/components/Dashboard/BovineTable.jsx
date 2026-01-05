import React from 'react';
import { formatDate, getStatusColor, calculateDaysRemaining } from '../../utils/helpers';

// ✅ Lucide icons
import {
  Beef,
  Factory,
  Wheat,
  Eye,
  Pencil,
  FileText,
  Trash2
} from 'lucide-react';

const BovineTable = ({ 
  bovines, 
  onEdit, 
  onDelete, 
  onViewDetails, 
  onExportFiche,
  selectedIds = [],
  onSelectOne,
  onSelectAll,
  showCheckboxes = true
}) => {
  if (!bovines || bovines.length === 0) {
    return (
      <div className="text-center py-12">
        <Beef size={48} className="mx-auto mb-4 text-gray-400" />
        <p className="text-gray-500 text-lg">Aucun bovin trouvé</p>
        <p className="text-gray-400 text-sm mt-2">
          Ajoutez votre premier bovin pour commencer
        </p>
      </div>
    );
  }

  const allSelected = bovines.length > 0 && selectedIds.length === bovines.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < bovines.length;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            {/* Checkbox pour tout sélectionner */}
            {showCheckboxes && (
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={input => {
                    if (input) input.indeterminate = someSelected;
                  }}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  title={allSelected ? "Tout désélectionner" : "Tout sélectionner"}
                />
              </th>
            )}
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              N° Série
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              N° Boucle
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Destination
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Statut
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Propriétaire
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date signature
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Jours restants
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="bg-white divide-y divide-gray-200">
          {bovines.map((bovin) => {
            const isSelected = selectedIds.includes(bovin.id);

            return (
              <tr
                key={bovin.id}
                className={`transition-colors ${
                  isSelected ? 'bg-blue-50 hover:bg-blue-100' : 'hover:bg-gray-50'
                }`}
              >
                {/* Checkbox individuel */}
                {showCheckboxes && (
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => onSelectOne(bovin.id, e.target.checked)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </td>
                )}

                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {bovin.numero_serie}
                </td>

                <td className="px-6 py-4 text-sm text-gray-500">
                  {bovin.numero_boucle}
                </td>

                <td className="px-6 py-4 text-sm text-gray-500 flex items-center gap-2">
                  {bovin.destination === 'Abattage' ? (
                    <>
                      <Factory size={16} />
                      Abattoir
                    </>
                  ) : (
                    <>
                      <Wheat size={16} />
                      Élevage
                    </>
                  )}
                </td>

                <td className="px-6 py-4">
                  <span
                    className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${getStatusColor(
                      bovin.statut
                    )}`}
                  >
                    {bovin.statut}
                  </span>
                </td>

                <td className="px-6 py-4 text-sm text-gray-500">
                  {bovin.proprietaire ||
                    `${bovin.nom_proprietaire || ''} ${bovin.prenom_proprietaire || ''}`.trim()}
                </td>

                <td className="px-6 py-4 text-sm text-gray-500">
                  {formatDate(bovin.date_signature)}
                </td>

                <td className="px-6 py-4 text-sm">
                  {bovin.destination === 'Abattage' ? (
                    (() => {
                      const daysRemaining = calculateDaysRemaining(bovin.date_signature);

                      if (daysRemaining === null) {
                        return <span className="text-gray-400 text-xs">-</span>;
                      }

                      if (daysRemaining > 0) {
                        return (
                          <span className="font-semibold text-green-600">
                            {daysRemaining} jour{daysRemaining > 1 ? 's' : ''} restant
                            {daysRemaining > 1 ? 's' : ''}
                          </span>
                        );
                      }

                      if (daysRemaining === 0) {
                        return (
                          <span className="font-semibold text-orange-600">
                            Dernier jour
                          </span>
                        );
                      }

                      return (
                        <span className="font-semibold text-red-600">
                          {Math.abs(daysRemaining)} jour
                          {Math.abs(daysRemaining) > 1 ? 's' : ''} de retard
                        </span>
                      );
                    })()
                  ) : (
                    <span className="text-gray-400 text-xs">-</span>
                  )}
                </td>

                <td className="px-6 py-4 text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onViewDetails(bovin)}
                      title="Voir les détails"
                      className="text-blue-600 hover:text-blue-900 hover:bg-blue-50 p-1 rounded"
                    >
                      <Eye size={18} />
                    </button>

                    <button
                      onClick={() => onEdit(bovin)}
                      title="Modifier"
                      className="text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 p-1 rounded"
                    >
                      <Pencil size={18} />
                    </button>

                    {onExportFiche && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onExportFiche(bovin);
                        }}
                        title="Exporter la fiche PDF"
                        className="text-green-600 hover:text-green-900 hover:bg-green-50 p-1 rounded"
                      >
                        <FileText size={18} />
                      </button>
                    )}

                    <button
                      onClick={() => onDelete(bovin.id)}
                      title="Supprimer"
                      className="text-red-600 hover:text-red-900 hover:bg-red-50 p-1 rounded"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default BovineTable;
