import React from 'react';
import { 
  Beef, 
  User, 
  MapPin, 
  Syringe, 
  ArrowLeft, 
  ArrowRight, 
  Check,
  Calendar,
  Hash,
  Tag,
  Home,
  FileText,
  SquareUser,
  Map,
  CalendarCheck
} from 'lucide-react';

const BovineForm = ({ formData, setFormData, onSubmit, onCancel, isEdit = false }) => {
  const [currentStep, setCurrentStep] = React.useState(1);
  const [errors, setErrors] = React.useState({});

  // Validation des champs individuels
  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'numero_serie':
        if (!value) {
          newErrors.numero_serie = 'Requis';
        } else if (!/^\d{7}\/[A-Z]$/.test(value)) {
          newErrors.numero_serie = 'Format invalide (ex: 0449144/A)';
        } else {
          delete newErrors.numero_serie;
        }
        break;

      case 'numero_boucle':
        if (!value) {
          newErrors.numero_boucle = 'Requis';
        } else if (!/^\d{12}$/.test(value)) {
          newErrors.numero_boucle = '12 chiffres exactement';
        } else {
          delete newErrors.numero_boucle;
        }
        break;

      case 'cin':
        if (value && !/^\d{12}$/.test(value)) {
          newErrors.cin = '12 chiffres exactement';
        } else {
          delete newErrors.cin;
        }
        break;

      case 'sexe':
        if (!value) {
          newErrors.sexe = 'Requis';
        } else {
          delete newErrors.sexe;
        }
        break;

      case 'robe':
        if (!value) {
          newErrors.robe = 'Requis';
        } else {
          delete newErrors.robe;
        }
        break;

      case 'age':
        if (!value) {
          newErrors.age = 'Requis';
        } else {
          delete newErrors.age;
        }
        break;

      case 'destination':
        if (!value) {
          newErrors.destination = 'Requis';
        } else {
          delete newErrors.destination;
        }
        break;

      case 'date_signature':
        if (!value) {
          newErrors.date_signature = 'Requis';
        } else {
          delete newErrors.date_signature;
        }
        break;

      case 'proprietaire':
        if (!value) {
          newErrors.proprietaire = 'Requis';
        } else {
          delete newErrors.proprietaire;
        }
        break;

      case 'prefecture':
        if (!value) {
          newErrors.prefecture = 'Requis';
        } else {
          delete newErrors.prefecture;
        }
        break;

      case 'district':
        if (!value) {
          newErrors.district = 'Requis';
        } else {
          delete newErrors.district;
        }
        break;

      case 'commune':
        if (!value) {
          newErrors.commune = 'Requis';
        } else {
          delete newErrors.commune;
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Restriction pour numéro de boucle et CIN (chiffres uniquement)
    if ((name === 'numero_boucle' || name === 'cin') && value && !/^\d*$/.test(value)) {
      return;
    }

    setFormData({ ...formData, [name]: value });
    validateField(name, value);
  };

  const isCurrentStepValid = () => {
    const requiredFields = {
      1: ['numero_serie', 'numero_boucle', 'sexe', 'robe', 'age', 'destination', 'date_signature'],
      2: ['proprietaire'],
      3: ['prefecture', 'district', 'commune'],
      4: []
    };

    const fields = requiredFields[currentStep] || [];

    for (let field of fields) {
      if (!formData[field] || errors[field]) {
        return false;
      }
    }

    return true;
  };

  const isFormValid = () => {
    const allRequiredFields = [
      'numero_serie',
      'numero_boucle',
      'sexe',
      'robe',
      'age',
      'destination',
      'date_signature',
      'proprietaire',
      'prefecture',
      'district',
      'commune'
    ];

    for (let field of allRequiredFields) {
      if (!formData[field] || errors[field]) {
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    if (isFormValid()) {
      onSubmit(formData);
    }
  };

  const steps = [
    { number: 1, label: 'Bovin', icon: <Beef size={20} /> },
    { number: 2, label: 'Propriétaire', icon: <User size={20} /> },
    { number: 3, label: 'Localisation', icon: <MapPin size={20} /> },
    { number: 4, label: 'Vaccination', icon: <Syringe size={20} /> }
  ];

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="space-y-6"
    >
      {/* Steps indicator */}
      {!isEdit && (
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all ${
                    currentStep >= step.number
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {step.icon}
                </div>
                <span
                  className={`text-xs font-medium ${
                    currentStep >= step.number ? 'text-blue-600' : 'text-gray-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-1 mx-2 rounded ${
                    currentStep > step.number ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Step 1: Informations du bovin */}
      {(isEdit || currentStep === 1) && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Beef className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-800">
              Informations du bovin
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de série *
              </label>
              <input
                type="text"
                name="numero_serie"
                value={formData.numero_serie}
                onChange={handleChange}
                className={`input w-full ${errors.numero_serie ? 'border-red-500' : ''}`}
                placeholder="0449144/A"
                required
              />
              {errors.numero_serie && (
                <p className="text-red-500 text-xs mt-1">{errors.numero_serie}</p>
              )}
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
                maxLength="12"
                className={`input ${errors.numero_boucle ? 'border-red-500' : ''}`}
                placeholder="506351006514"
                required
              />
              {errors.numero_boucle && (
                <p className="text-red-500 text-xs mt-1">{errors.numero_boucle}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sexe *
              </label>
              <select
                name="sexe"
                value={formData.sexe}
                onChange={handleChange}
                className={`input ${errors.sexe ? 'border-red-500' : ''}`}
                required
              >
                <option value="">Sélectionner</option>
                <option value="Mâle">Mâle</option>
                <option value="Femelle">Femelle</option>
              </select>
              {errors.sexe && (
                <p className="text-red-500 text-xs mt-1">{errors.sexe}</p>
              )}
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
                className={`input ${errors.robe ? 'border-red-500' : ''}`}
                placeholder="Brun, Noir, Blanc..."
                required
              />
              {errors.robe && (
                <p className="text-red-500 text-xs mt-1">{errors.robe}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Âge (Ans) *
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                className={`input ${errors.age ? 'border-red-500' : ''}`}
                placeholder="07"
                required
              />
              {errors.age && (
                <p className="text-red-500 text-xs mt-1">{errors.age}</p>
              )}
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
                className={`input ${errors.destination ? 'border-red-500' : ''}`}
                required
              >
                <option value="">Sélectionner</option>
                <option value="Élevage">Élevage</option>
                <option value="Abattage">Abattage</option>
              </select>
              {errors.destination && (
                <p className="text-red-500 text-xs mt-1">{errors.destination}</p>
              )}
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
                className={`input ${errors.date_signature ? 'border-red-500' : ''}`}
                required
              />
              {errors.date_signature && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.date_signature}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Propriétaire */}
      {(isEdit || currentStep === 2) && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-800">
              Informations du propriétaire
            </h3>
          </div>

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
                className={`input ${errors.proprietaire ? 'border-red-500' : ''}`}
                placeholder="Jean Dupont"
                required
              />
              {errors.proprietaire && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.proprietaire}
                </p>
              )}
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
                maxLength="12"
                className={`input ${errors.cin ? 'border-red-500' : ''}`}
                placeholder="123456789012"
              />
              {errors.cin && (
                <p className="text-red-500 text-xs mt-1">{errors.cin}</p>
              )}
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
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-800">
              Localisation
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Préfecture *
              </label>
              <input
                type="text"
                name="prefecture"
                value={formData.prefecture}
                onChange={handleChange}
                className={`input ${errors.prefecture ? 'border-red-500' : ''}`}
                placeholder="Préfecture"
                required
              />
              {errors.prefecture && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.prefecture}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                District *
              </label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className={`input ${errors.district ? 'border-red-500' : ''}`}
                placeholder="District"
                required
              />
              {errors.district && (
                <p className="text-red-500 text-xs mt-1">{errors.district}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Commune *
              </label>
              <input
                type="text"
                name="commune"
                value={formData.commune}
                onChange={handleChange}
                className={`input ${errors.commune ? 'border-red-500' : ''}`}
                placeholder="Commune"
                required
              />
              {errors.commune && (
                <p className="text-red-500 text-xs mt-1">{errors.commune}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Vaccination + Récapitulatif */}
      {(isEdit || currentStep === 4) && (
        <div className="space-y-6">
          {/* Vaccination */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Syringe className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                Informations de vaccination
              </h3>
            </div>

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

          {/* Récapitulatif */}
          <div className="bg-gray-50 border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-gray-600" />
              <h4 className="text-md font-semibold text-gray-800">
                Récapitulatif des informations
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-gray-500" />
                  <span><strong>N° Série :</strong> {formData.numero_serie}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-gray-500" />
                  <span><strong>N° Boucle :</strong> {formData.numero_boucle}</span>
                </div>
                <div className="flex items-center gap-2">
                  <SquareUser className="w-4 h-4 text-gray-500" />
                  <span><strong>Sexe :</strong> {formData.sexe}</span>
                </div>
                <div>
                  <strong>Robe :</strong> {formData.robe}
                </div>
                <div>
                  <strong>Âge :</strong> {formData.age} ans
                </div>
                <div>
                  <strong>Destination :</strong> {formData.destination}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span><strong>Date signature :</strong> {formData.date_signature}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <span><strong>Propriétaire :</strong> {formData.proprietaire}</span>
                </div>
                {formData.cin && (
                  <div>
                    <strong>CIN :</strong> {formData.cin}
                  </div>
                )}
                {formData.adresse && (
                  <div className="flex items-start gap-2">
                    <Home className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                    <span><strong>Adresse :</strong> {formData.adresse}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Map className="w-4 h-4 text-gray-500" />
                  <span><strong>Préfecture :</strong> {formData.prefecture}</span>
                </div>
                <div>
                  <strong>District :</strong> {formData.district}
                </div>
                <div>
                  <strong>Commune :</strong> {formData.commune}
                </div>
                {formData.date_vaccination && (
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-gray-500" />
                    <span><strong>Date vaccination :</strong> {formData.date_vaccination}</span>
                  </div>
                )}
                {formData.lot_vaccin && (
                  <div>
                    <strong>Lot vaccin :</strong> {formData.lot_vaccin}
                  </div>
                )}
              </div>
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
            className="btn btn-secondary flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Précédent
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
              disabled={!isCurrentStepValid()}
              className={`btn flex items-center gap-2 ${
                isCurrentStepValid()
                  ? 'btn-primary'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Suivant
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!isFormValid()}
              className={`btn flex items-center gap-2 ${
                isFormValid()
                  ? 'btn-primary'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isEdit ? 'Enregistrer' : 'Ajouter le bovin'}
              <Check size={16} />
            </button>
          )}
        </div>
      </div>
    </form>
  );
};

export default BovineForm;