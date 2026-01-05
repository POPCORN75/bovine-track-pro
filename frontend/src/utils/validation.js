// utils/validation.js
export const validateBovineForm = (formData, currentStep) => {
  const errors = {};

  // Étape 1: Informations du bovin
  if (currentStep === 1) {
    // Validation numéro de série (7 chiffres + /A)
    if (formData.numero_serie) {
      const serieRegex = /^\d{7}\/[A-Z]$/;
      if (!serieRegex.test(formData.numero_serie)) {
        errors.numero_serie = 'Format invalide: 7 chiffres suivis de /A (ex: 0449144/A)';
      }
    } else {
      errors.numero_serie = 'Le numéro de série est requis';
    }

    // Validation numéro de boucle (12 chiffres)
    if (formData.numero_boucle) {
      const boucleRegex = /^\d{12}$/;
      if (!boucleRegex.test(formData.numero_boucle)) {
        errors.numero_boucle = 'Doit contenir exactement 12 chiffres';
      }
    } else {
      errors.numero_boucle = 'Le numéro de boucle est requis';
    }

    // Validation sexe
    if (!formData.sexe) {
      errors.sexe = 'Le sexe est requis';
    }

    // Validation robe
    if (!formData.robe || formData.robe.trim() === '') {
      errors.robe = 'La robe est requise';
    }

    // Validation âge (nombre positif)
    if (!formData.age || formData.age === '') {
      errors.age = 'L\'âge est requis';
    } else if (parseInt(formData.age) <= 0) {
      errors.age = 'L\'âge doit être un nombre positif';
    }

    // Validation destination
    if (!formData.destination) {
      errors.destination = 'La destination est requise';
    }

    // Validation date signature (ne doit pas être dans le futur)
    if (!formData.date_signature) {
      errors.date_signature = 'La date de signature est requise';
    } else {
      const selectedDate = new Date(formData.date_signature);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate > today) {
        errors.date_signature = 'La date ne peut pas être dans le futur';
      }
    }
  }

  // Étape 2: Propriétaire
  if (currentStep === 2) {
    if (!formData.proprietaire || formData.proprietaire.trim() === '') {
      errors.proprietaire = 'Le nom du propriétaire est requis';
    }

    // Validation CIN (12 chiffres si fourni)
    if (formData.cin && formData.cin !== '') {
      const cinRegex = /^\d{12}$/;
      if (!cinRegex.test(formData.cin)) {
        errors.cin = 'Le CIN doit contenir exactement 12 chiffres';
      }
    }
  }

  // Étape 3: Localisation
  if (currentStep === 3) {
    // Optionnel mais validation si au moins un champ est rempli
    if (formData.prefecture && formData.prefecture.trim() !== '') {
      if (!formData.district || formData.district.trim() === '') {
        errors.district = 'Le district est requis si la préfecture est renseignée';
      }
      if (!formData.commune || formData.commune.trim() === '') {
        errors.commune = 'La commune est requise si la préfecture est renseignée';
      }
    }
  }

  // Étape 4: Vaccination
  if (currentStep === 4) {
    if (formData.date_vaccination) {
      const vacDate = new Date(formData.date_vaccination);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (vacDate > today) {
        errors.date_vaccination = 'La date de vaccination ne peut pas être dans le futur';
      }
    }

    if (formData.lot_vaccin && formData.lot_vaccin.trim() !== '') {
      if (!formData.date_vaccination) {
        errors.date_vaccination = 'La date est requise si un lot de vaccin est indiqué';
      }
    }
  }

  return errors;
};

export const formatSerieNumber = (num) => {
  // Nettoie le numéro et ajoute /A si nécessaire
  const cleanNum = num.replace(/[^0-9]/g, '').slice(0, 7);
  if (cleanNum.length === 7) {
    return `${cleanNum}/A`;
  }
  return cleanNum;
};

export const validateAllSteps = (formData) => {
  let allErrors = {};
  
  for (let step = 1; step <= 4; step++) {
    const stepErrors = validateBovineForm(formData, step);
    allErrors = { ...allErrors, ...stepErrors };
  }
  
  return allErrors;
};