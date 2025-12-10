import React from 'react';
import { generateSerieNumber } from '../../utils/helpers';

const BovineForm = ({ formData, setFormData, onSubmit, onCancel, isEdit = false }) => {
  const [currentStep, setCurrentStep] = React.useState(1);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleGenerateSerieNumber = () => {
    setFormData({ ...formData, numero_serie: generateSerieNumber() });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const steps = [
    { number: 1, label: 'Bovin', icon: '🐄' },
    { number: 2, label: 'Propriétaire', icon: '👤' },
    { number: 3, label: 'Localisation', icon: '📍' },
    { number: 4, label: 'Vaccination', icon: '💉' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Steps indicator */}
      {!isEdit && (
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-xl mb-2 transition-all ${
                    currentStep >= step.number
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {step.icon}
                </div>
                <span className={`text-xs font-medium ${
                  currentStep >= step.number ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 rounded ${
                  currentStep > step.number ? 'bg-blue-600' : 'bg-gray-200'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Step 1: Informations du bovin */}
      {(isEdit || currentStep === 1) && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">🐄 Informations du bovin</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de série *
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  name="numero_serie"
                  value={formData.numero_serie}
                  onChange={handleChange}
                  className="input flex-1"
                  placeholder="BOV-2025-001"
                  required
                />
                {!isEdit && (
                  <button
                    type="button"
                    onClick={handleGenerateSerieNumber}
                    className="btn btn-secondary whitespace-nowrap"
                  >
                    🎲 Générer
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de boucle *
              </label>
              <input
                type="text"
                name="numero_boucle"
                value={formData.numero_boucle}
                onChange={handleChange}
                className="input"
                placeholder="BOU-001"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sexe *
              </label>
              <select
                name="sexe"
                value={formData.sexe}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">Sélectionner</option>
                <option value="Mâle">Mâle</option>
                <option value="Femelle">Femelle</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Robe (couleur) *
              </label>
              <input
                type="text"
                name="robe"
                value={formData.robe}
                onChange={handleChange}
                className="input"
                placeholder="Brun, Noir, Blanc..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Âge (mois) *
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                className="input"
                placeholder="24"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom (optionnel)
              </label>
              <input
                type="text"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                className="input"
                placeholder="Nom du bovin"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination *
              </label>
              <select
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">Sélectionner</option>
                <option value="Élevage">🐄 Élevage</option>
                <option value="Abattage">🥩 Abattage</option>
                <option value="Vente">💰 Vente</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de signature *
              </label>
              <input
                type="date"
                name="date_signature"
                value={formData.date_signature}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Propriétaire */}
      {(isEdit || currentStep === 2) && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">👤 Informations du propriétaire</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du propriétaire *
              </label>
              <input
                type="text"
                name="proprietaire"
                value={formData.proprietaire}
                onChange={handleChange}
                className="input"
                placeholder="Jean Dupont"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CIN (optionnel)
              </label>
              <input
                type="text"
                name="cin"
                value={formData.cin}
                onChange={handleChange}
                className="input"
                placeholder="123456789012"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Adresse (optionnelle)
              </label>
              <textarea
                name="adresse"
                value={formData.adresse}
                onChange={handleChange}
                className="input"
                rows="3"
                placeholder="Adresse complète"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Localisation */}
      {(isEdit || currentStep === 3) && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📍 Localisation</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Préfecture
              </label>
              <input
                type="text"
                name="prefecture"
                value={formData.prefecture}
                onChange={handleChange}
                className="input"
                placeholder="Préfecture"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                District
              </label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="input"
                placeholder="District"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Commune
              </label>
              <input
                type="text"
                name="commune"
                value={formData.commune}
                onChange={handleChange}
                className="input"
                placeholder="Commune"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Vaccination */}
      {(isEdit || currentStep === 4) && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">💉 Informations de vaccination</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de vaccination
              </label>
              <input
                type="date"
                name="date_vaccination"
                value={formData.date_vaccination}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lot de vaccin
              </label>
              <input
                type="text"
                name="lot_vaccin"
                value={formData.lot_vaccin}
                onChange={handleChange}
                className="input"
                placeholder="LOT-2025-001"
              />
            </div>
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex justify-between items-center pt-6 border-t">
        {!isEdit && currentStep > 1 && (
          <button
            type="button"
            onClick={() => setCurrentStep(currentStep - 1)}
            className="btn btn-secondary"
          >
            ← Précédent
          </button>
        )}
        
        <div className={`flex space-x-3 ${isEdit || currentStep === 1 ? 'ml-auto' : ''}`}>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
          >
            Annuler
          </button>

          {!isEdit && currentStep < 4 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep + 1)}
              className="btn btn-primary"
            >
              Suivant →
            </button>
          ) : (
            <button
              type="submit"
              className="btn btn-primary"
            >
              {isEdit ? '✓ Enregistrer' : '✓ Ajouter le bovin'}
            </button>
          )}
        </div>
      </div>
    </form>
  );
};

export default BovineForm;
    