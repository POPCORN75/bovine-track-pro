// Formater une date au format français
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

// Formater une date avec l'heure
export const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Calculer les jours restants avant une date
export const calculateDaysRemaining = (targetDate) => {
  if (!targetDate) return null;
  
  const signature = new Date(targetDate);
  const today = new Date();
  
  // Normaliser les dates à minuit
  today.setHours(0, 0, 0, 0);
  signature.setHours(0, 0, 0, 0);
  
  // Calculer la date d'échéance (3 jours après la signature)
  const deadline = new Date(signature);
  deadline.setDate(deadline.getDate() + 3);
  
  // Calculer la différence en jours
  const diffTime = deadline - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};


// Obtenir la couleur du statut
export const getStatusColor = (statut) => {
  const colors = {
    'Enregistré': 'bg-blue-100 text-blue-800',
    'En cours': 'bg-yellow-100 text-yellow-800',
    'Abattu': 'bg-green-100 text-green-800',
    'En retard': 'bg-red-100 text-red-800'
  };
  return colors[statut] || 'bg-gray-100 text-gray-800';
};

// Obtenir la couleur de la destination
export const getDestinationColor = (destination) => {
  const colors = {
    'Élevage': 'bg-blue-100 text-blue-800',
    'Abattage': 'bg-red-100 text-red-800',
    'Vente': 'bg-green-100 text-green-800'
  };
  return colors[destination] || 'bg-gray-100 text-gray-800';
};

// Obtenir l'icône de destination
export const getDestinationIcon = (destination) => {
  const icons = {
    'Élevage': '🐄',
    'Abattage': '🥩',
    'Vente': '💰'
  };
  return icons[destination] || '📋';
};

// Valider un email
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Valider un numéro de téléphone
export const validatePhone = (phone) => {
  const re = /^[\d\s\-+()]+$/;
  return re.test(phone);
};

// Générer un numéro de série unique
export const generateSerieNumber = () => {
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `BOV-${year}${month}-${random}`;
};

// Générer un numéro de boucle
export const generateBoucleNumber = () => {
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `BOU-${random}`;
};

// Exporter des données en CSV
export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) {
    alert('Aucune donnée à exporter');
    return;
  }

  const csvContent = convertToCSV(data);
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Convertir des données en format CSV
const convertToCSV = (data) => {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const headerRow = headers.join(',');
  
  const rows = data.map(row => {
    return headers.map(header => {
      let cell = row[header];
      
      // Gérer les valeurs nulles
      if (cell === null || cell === undefined) {
        cell = '';
      }
      
      // Gérer les dates
      if (cell instanceof Date) {
        cell = formatDate(cell);
      }
      
      // Échapper les virgules et guillemets
      cell = String(cell).replace(/"/g, '""');
      
      // Mettre entre guillemets si contient une virgule
      if (String(cell).includes(',')) {
        cell = `"${cell}"`;
      }
      
      return cell;
    }).join(',');
  });
  
  return [headerRow, ...rows].join('\n');
};

// Capitaliser la première lettre
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Tronquer un texte
export const truncate = (str, maxLength = 50) => {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
};

// Formater un nombre avec des espaces pour les milliers
export const formatNumber = (num) => {
  if (!num) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

// Calculer l'âge en années à partir de mois
export const calculateAgeInYears = (ageInMonths) => {
  if (!ageInMonths) return '0 mois';
  const years = Math.floor(ageInMonths / 12);
  const months = ageInMonths % 12;
  
  if (years === 0) {
    return `${months} mois`;
  } else if (months === 0) {
    return `${years} an${years > 1 ? 's' : ''}`;
  } else {
    return `${years} an${years > 1 ? 's' : ''} et ${months} mois`;
  }
};

// Obtenir le message de délai
export const getDelayMessage = (daysRemaining) => {
  if (daysRemaining < 0) {
    return {
      message: `${Math.abs(daysRemaining)} jour${Math.abs(daysRemaining) > 1 ? 's' : ''} de retard`,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    };
  } else if (daysRemaining === 0) {
    return {
      message: 'Aujourd\'hui',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    };
  } else if (daysRemaining <= 7) {
    return {
      message: `${daysRemaining} jour${daysRemaining > 1 ? 's' : ''} restant${daysRemaining > 1 ? 's' : ''}`,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    };
  } else {
    return {
      message: `${daysRemaining} jours restants`,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    };
  }
};

// Debounce function pour la recherche
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Vérifier si une date est passée
export const isPastDate = (date) => {
  if (!date) return false;
  const targetDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  targetDate.setHours(0, 0, 0, 0);
  return targetDate < today;
};

// Vérifier si une date est dans le futur
export const isFutureDate = (date) => {
  if (!date) return false;
  const targetDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  targetDate.setHours(0, 0, 0, 0);
  return targetDate > today;
};

// Formater une date pour un input date HTML
export const formatDateForInput = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const generateNumeroSerie = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `BOV-${year}-${random}`;
};

export const generateNumeroBoucle = () => {
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `BOU-${random}`;
};

export const exportToPDF = (data, filename = 'export.pdf') => {
  // Cette fonction nécessite une bibliothèque comme jsPDF
  console.log('Export PDF:', data, filename);
  // Implementation avec jsPDF à ajouter selon vos besoins
};
