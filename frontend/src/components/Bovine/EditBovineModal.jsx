import React, { useState } from 'react';
import BovineForm from './BovineForm';

const EditBovineModal = ({ bovine, onClose, onSubmit }) => {
  // Formater les dates pour l'input de type date
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    numero_serie: bovine.numero_serie || '',
    numero_boucle: bovine.numero_boucle || '',
    sexe: bovine.sexe || '',
    robe: bovine.robe || '',
    age: bovine.age || '',
    nom: bovine.nom || '',
    proprietaire: bovine.proprietaire || '',
    cin: bovine.cin || '',
    adresse: bovine.adresse || '',
    prefecture: bovine.prefecture || '',
    district: bovine.district || '',
    commune: bovine.commune || '',
    destination: bovine.destination || '',
    date_signature: formatDateForInput(bovine.date_signature),
    date_vaccination: formatDateForInput(bovine.date_vaccination),
    lot_vaccin: bovine.lot_vaccin || ''
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Modifier le bovin
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ✕
            </button>
          </div>

          <BovineForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={onSubmit}
            onCancel={onClose}
            isEdit={true}
          />
        </div>
      </div>
    </div>
  );
};

export default EditBovineModal;
