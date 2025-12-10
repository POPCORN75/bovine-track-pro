import React, { useState } from 'react';
import BovineForm from './BovineForm';

const AddBovineModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    numero_serie: '',
    numero_boucle: '',
    sexe: '',
    robe: '',
    age: '',
    nom: '',
    proprietaire: '',
    cin: '',
    adresse: '',
    prefecture: '',
    district: '',
    commune: '',
    destination: '',
    date_signature: '',
    date_vaccination: '',
    lot_vaccin: ''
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
              Ajouter un nouveau bovin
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
            isEdit={false}
          />
        </div>
      </div>
    </div>
  );
};

export default AddBovineModal;
