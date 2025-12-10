import React from 'react';
import { formatDate, getStatusColor, calculateDaysRemaining } from '../../utils/helpers';

const BovineTable = ({ bovines, onEdit, onDelete, onViewDetails }) => {
  if (!bovines || bovines.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🐄</div>
        <p className="text-gray-500 text-lg">Aucun bovin trouvé</p>
        <p className="text-gray-400 text-sm mt-2">Ajoutez votre premier bovin pour commencer</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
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
            const daysRemaining = calculateDaysRemaining(bovin.date_signature);
            const isLate = daysRemaining < 0;

            return (
              <tr key={bovin.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {bovin.numero_serie}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {bovin.numero_boucle}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {bovin.destination}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(bovin.statut)}`}>
                    {bovin.statut}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {bovin.proprietaire}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(bovin.date_signature)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`font-semibold ${isLate ? 'text-red-600' : 'text-green-600'}`}>
                    {isLate ? `${Math.abs(daysRemaining)} jours de retard` : `${daysRemaining} jours`}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => onViewDetails(bovin)}
                    className="text-blue-600 hover:text-blue-900"
                    title="Voir les détails"
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => onEdit(bovin)}
                    className="text-indigo-600 hover:text-indigo-900"
                    title="Modifier"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDelete(bovin.id)}
                    className="text-red-600 hover:text-red-900"
                    title="Supprimer"
                  >
                    🗑️
                  </button>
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
