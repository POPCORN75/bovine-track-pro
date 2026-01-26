import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { formatDate } from '../utils/helpers';

export const pdfService = {

  /* =======================
     EXPORT LISTE DES BOVINS
  ======================= */
  exportBovinesPDF: (bovines, title = 'Liste des Bovins') => {
    const doc = new jsPDF('landscape');

    // Titre
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 14, 15);

    // Infos export
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date d'export : ${new Date().toLocaleDateString('fr-FR')}`, 14, 22);
    doc.text(`Nombre total : ${bovines.length} bovin(s)`, 14, 27);

    // Données tableau
    const tableData = bovines.map(bovin => [
      bovin.numero_serie || '-',
      bovin.numero_boucle || '-',
      bovin.destination || '-',
      bovin.statut || '-',
      bovin.proprietaire ||
        `${bovin.nom_proprietaire || ''} ${bovin.prenom_proprietaire || ''}`.trim() || '-',
      bovin.sexe || '-',
      bovin.robe || '-',
      formatDate(bovin.date_signature) || '-',
      bovin.prefecture || '-',
      bovin.commune || '-'
    ]);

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
        cellPadding: 3
      },
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center'
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250]
      },
      margin: { top: 32, left: 14, right: 14 }
    });

    doc.save(`bovins_${Date.now()}.pdf`);
  },

  /* =========================
     EXPORT FICHE INDIVIDUELLE
  ========================= */
  exportBovineFichePDF: async (bovin) => {
    const doc = new jsPDF();

    /* ---------- HEADER BLEU ---------- */
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 0, 210, 35, 'F');

    /* ---------- QR CODE DANS LE HEADER ---------- */
    const qrData = JSON.stringify({
      numero_serie: bovin.numero_serie,
      numero_boucle: bovin.numero_boucle,
      proprietaire: bovin.proprietaire ||
        `${bovin.nom_proprietaire || ''} ${bovin.prenom_proprietaire || ''}`.trim(),
      destination: bovin.destination,
      statut: bovin.statut
    });

    const qrCodeBase64 = await QRCode.toDataURL(qrData);

    // QR Code en haut à droite dans la zone bleue
    doc.addImage(
      qrCodeBase64,
      'PNG',
      175, // X
      6,   // Y
      22,  // largeur
      22   // hauteur
    );

    /* ---------- TITRE HEADER ---------- */
    doc.setTextColor(255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('FICHE INDIVIDUELLE BOVINE', 105, 18, { align: 'center' });

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Document administratif – BovinTrack Pro', 105, 26, { align: 'center' });

    doc.setTextColor(0);

    let yPos = 45;

    /* ---------- FONCTIONS UTILITAIRES ---------- */
    const drawRow = (label, value, xLabel, xValue) => {
      doc.setFont('helvetica', 'bold');
      doc.text(label, xLabel, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(doc.splitTextToSize(value || '-', 120), xValue, yPos);
      yPos += 7;
    };

    const drawSectionTitle = (title) => {
      yPos += 5;
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(59, 130, 246);
      doc.text(title, 14, yPos);
      yPos += 8;
      doc.setFontSize(10);
      doc.setTextColor(0);
    };

    /* ---------- IDENTIFICATION ---------- */
    drawSectionTitle('IDENTIFICATION');
    drawRow('N° Série :', bovin.numero_serie, 20, 60);
    drawRow('N° Boucle :', bovin.numero_boucle, 20, 60);
    drawRow('Nom :', bovin.nom, 20, 60);
    drawRow('Sexe :', bovin.sexe, 20, 60);
    drawRow('Robe :', bovin.robe, 20, 60);
    drawRow('Âge :', bovin.age ? `${bovin.age} ans` : '-', 20, 60);

    /* ---------- PROPRIÉTAIRE ---------- */
    drawSectionTitle('PROPRIÉTAIRE');
    drawRow(
      'Nom complet :',
      bovin.proprietaire ||
        `${bovin.nom_proprietaire || ''} ${bovin.prenom_proprietaire || ''}`.trim(),
      20,
      60
    );
    drawRow('CIN :', bovin.cin, 20, 60);
    drawRow('Adresse :', bovin.adresse, 20, 60);
    drawRow('Préfecture :', bovin.prefecture, 20, 60);
    drawRow('District :', bovin.district, 20, 60);
    drawRow('Commune :', bovin.commune, 20, 60);

    /* ---------- SANITAIRE ---------- */
    drawSectionTitle('INFORMATIONS SANITAIRES');
    drawRow('Destination :', bovin.destination, 20, 70);
    drawRow('Statut :', bovin.statut, 20, 70);
    drawRow('Date de signature :', formatDate(bovin.date_signature), 20, 70);
    drawRow('Date de vaccination :', formatDate(bovin.date_vaccination), 20, 70);
    drawRow('Lot de vaccin :', bovin.lot_vaccin, 20, 70);

    /* ---------- PIED DE PAGE ---------- */
    doc.setFontSize(8);
    doc.setTextColor(130);
    doc.text(
      `Document généré le ${new Date().toLocaleString('fr-FR')}`,
      105,
      285,
      { align: 'center' }
    );

    doc.save(`fiche_bovin_${bovin.numero_serie}_${Date.now()}.pdf`);
  }
};
