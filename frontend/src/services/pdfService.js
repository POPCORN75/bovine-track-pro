import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // ✅ Import explicite
import { formatDate } from '../utils/helpers';

export const pdfService = {
  // ✅ Export de la liste des bovins en PDF
  exportBovinesPDF: (bovines, title = 'Liste des Bovins') => {
    const doc = new jsPDF('landscape'); // Format paysage pour plus de colonnes
    
    // En-tête du document
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 14, 15);
    
    // Date d'export
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date d'export: ${new Date().toLocaleDateString('fr-FR')}`, 14, 22);
    doc.text(`Nombre total: ${bovines.length} bovin(s)`, 14, 27);
    
    // Préparer les données pour le tableau
    const tableData = bovines.map(bovin => [
      bovin.numero_serie || '-',
      bovin.numero_boucle || '-',
      bovin.destination || '-',
      bovin.statut || '-',
      bovin.proprietaire || `${bovin.nom_proprietaire || ''} ${bovin.prenom_proprietaire || ''}`.trim() || '-',
      bovin.sexe || '-',
      bovin.robe || '-',
      formatDate(bovin.date_signature) || '-',
      bovin.prefecture || '-',
      bovin.commune || '-'
    ]);
    
    // ✅ Utilisation explicite avec autoTable (fonction importée)
    autoTable(doc, {
      startY: 32,
      head: [[
        'N° Série',
        'N° Boucle',
        'Destination',
        'Statut',
        'Propriétaire',
        'Sexe',
        'Robe',
        'Date Signature',
        'Préfecture',
        'Commune'
      ]],
      body: tableData,
      theme: 'striped',
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [59, 130, 246], // Bleu
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center'
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250]
      },
      margin: { top: 32, left: 14, right: 14 }
    });
    
    // Sauvegarder le PDF
    const filename = `bovins_${new Date().getTime()}.pdf`;
    doc.save(filename);
  },

  // ✅ Export d'une fiche individuelle
  exportBovineFichePDF: (bovin) => {
    const doc = new jsPDF();
    
    // En-tête
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 0, 210, 35, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('FICHE BOVINE', 105, 15, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('BovinTrack Pro', 105, 25, { align: 'center' });
    
    // Reset couleur texte
    doc.setTextColor(0, 0, 0);
    
    let yPos = 45;
    
    // Section Identification
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('🔖 IDENTIFICATION', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    const identificationData = [
      ['N° Série:', bovin.numero_serie || '-'],
      ['N° Boucle:', bovin.numero_boucle || '-'],
      ['Nom:', bovin.nom || '-'],
      ['Sexe:', bovin.sexe || '-'],
      ['Robe:', bovin.robe || '-'],
      ['Âge:', bovin.age ? `${bovin.age} ans` : '-']
    ];
    
    identificationData.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 20, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 60, yPos);
      yPos += 7;
    });
    
    yPos += 5;
    
    // Section Propriétaire
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('👤 PROPRIÉTAIRE', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    const proprietaireData = [
      ['Nom complet:', bovin.proprietaire || `${bovin.nom_proprietaire || ''} ${bovin.prenom_proprietaire || ''}`.trim() || '-'],
      ['CIN:', bovin.cin || '-'],
      ['Adresse:', bovin.adresse || '-'],
      ['Préfecture:', bovin.prefecture || '-'],
      ['District:', bovin.district || '-'],
      ['Commune:', bovin.commune || '-']
    ];
    
    proprietaireData.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 20, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 60, yPos);
      yPos += 7;
    });
    
    yPos += 5;
    
    // Section Sanitaire
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text('💉 INFORMATIONS SANITAIRES', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    const sanitaireData = [
      ['Destination:', bovin.destination || '-'],
      ['Statut:', bovin.statut || '-'],
      ['Date de signature:', formatDate(bovin.date_signature) || '-'],
      ['Date de vaccination:', formatDate(bovin.date_vaccination) || '-'],
      ['Lot de vaccin:', bovin.lot_vaccin || '-']
    ];
    
    sanitaireData.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 20, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 70, yPos);
      yPos += 7;
    });
    
    // Pied de page
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Document généré le ${new Date().toLocaleString('fr-FR')}`,
      105,
      285,
      { align: 'center' }
    );
    
    // Sauvegarder
    const filename = `fiche_bovin_${bovin.numero_serie}_${new Date().getTime()}.pdf`;
    doc.save(filename);
  }
};
