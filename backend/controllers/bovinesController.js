const pool = require('../config/database');

// Récupérer tous les bovins
exports.getBovines = async (req, res) => {
  try {
    const { destination, statut, search } = req.query;
    const connection = await pool.getConnection();
    
    let query = 'SELECT * FROM bovines WHERE user_id = ?';
    const params = [req.userId];
    
    if (destination && destination !== 'Toutes') {
      query += ' AND destination = ?';
      params.push(destination);
    }
    
    if (statut && statut !== 'Tous les statuts') {
      query += ' AND statut = ?';
      params.push(statut);
    }
    
    if (search) {
      query += ' AND (numero_serie LIKE ? OR numero_boucle LIKE ? OR proprietaire LIKE ? OR nom LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    
    query += ' ORDER BY date_creation DESC';
    
    const [bovines] = await connection.execute(query, params);
    connection.release();
    
    // Calculer les données d'alerte pour chaque bovin
    const bovinesWithAlerts = bovines.map(bovin => {
      const dateSignature = new Date(bovin.date_signature);
      const today = new Date();
      const daysRemaining = Math.ceil((dateSignature - today) / (1000 * 60 * 60 * 24));
      
      return {
        ...bovin,
        daysRemaining,
        isLate: daysRemaining < 0
      };
    });
    
    res.json({
      success: true,
      count: bovinesWithAlerts.length,
      data: bovinesWithAlerts
    });
    
  } catch (error) {
    console.error('Erreur récupération bovins:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des bovins',
      error: error.message
    });
  }
};

// Récupérer un bovin par ID
exports.getBovineById = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    
    const [bovine] = await connection.execute(
      'SELECT * FROM bovines WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    
    connection.release();
    
    if (bovine.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Bovin non trouvé'
      });
    }
    
    res.json({
      success: true,
      data: bovine[0]
    });
    
  } catch (error) {
    console.error('Erreur récupération bovin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du bovin',
      error: error.message
    });
  }
};

// Créer un bovin
exports.createBovine = async (req, res) => {
  try {
    const {
      numero_serie,
      numero_boucle,
      sexe,
      robe,
      age,
      nom,
      proprietaire,
      cin,
      adresse,
      prefecture,
      district,
      commune,
      destination,
      date_signature,
      date_vaccination,
      lot_vaccin
    } = req.body;
    
    const connection = await pool.getConnection();
    
    // Vérifier l'unicité
    const [existing] = await connection.execute(
      'SELECT id FROM bovines WHERE numero_serie = ? OR numero_boucle = ?',
      [numero_serie, numero_boucle]
    );
    
    if (existing.length > 0) {
      connection.release();
      return res.status(400).json({
        success: false,
        message: 'Numéro de série ou boucle déjà utilisé'
      });
    }
    
    const [result] = await connection.execute(
      `INSERT INTO bovines (
        user_id, numero_serie, numero_boucle, sexe, robe, age, nom,
        proprietaire, cin, adresse, prefecture, district, commune,
        destination, date_signature, date_vaccination, lot_vaccin, statut
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.userId, numero_serie, numero_boucle, sexe, robe, age, nom,
        proprietaire, cin, adresse, prefecture, district, commune,
        destination, date_signature, date_vaccination, lot_vaccin, 'Enregistré'
      ]
    );
    
    connection.release();
    
    res.status(201).json({
      success: true,
      message: 'Bovin ajouté avec succès',
      data: { id: result.insertId }
    });
    
  } catch (error) {
    console.error('Erreur création bovin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du bovin',
      error: error.message
    });
  }
};

// Mettre à jour un bovin
exports.updateBovine = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const connection = await pool.getConnection();
    
    // Vérifier que le bovin appartient à l'utilisateur
    const [bovine] = await connection.execute(
      'SELECT id FROM bovines WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    
    if (bovine.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Bovin non trouvé'
      });
    }
    
    // Construire la requête de mise à jour
    const updateFields = Object.keys(updates)
      .map(key => `${key} = ?`)
      .join(', ');
    
    const updateValues = Object.values(updates);
    
    await connection.execute(
      `UPDATE bovines SET ${updateFields} WHERE id = ? AND user_id = ?`,
      [...updateValues, id, req.userId]
    );
    
    connection.release();
    
    res.json({
      success: true,
      message: 'Bovin mis à jour avec succès'
    });
    
  } catch (error) {
    console.error('Erreur mise à jour bovin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du bovin',
      error: error.message
    });
  }
};

// Supprimer un bovin
exports.deleteBovine = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    
    const [result] = await connection.execute(
      'DELETE FROM bovines WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    
    connection.release();
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Bovin non trouvé'
      });
    }
    
    res.json({
      success: true,
      message: 'Bovin supprimé avec succès'
    });
    
  } catch (error) {
    console.error('Erreur suppression bovin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du bovin',
      error: error.message
    });
  }
};

// Mettre à jour le statut d'un bovin
exports.updateBovineStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;
    
    const connection = await pool.getConnection();
    
    await connection.execute(
      'UPDATE bovines SET statut = ? WHERE id = ? AND user_id = ?',
      [statut, id, req.userId]
    );
    
    connection.release();
    
    res.json({
      success: true,
      message: 'Statut mis à jour avec succès'
    });
    
  } catch (error) {
    console.error('Erreur mise à jour statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut',
      error: error.message
    });
  }
};
