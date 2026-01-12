const pool = require('../config/database');

// Récupérer les alertes
exports.getAlertes = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [alertes] = await connection.execute(`
      SELECT 
        a.*,
        b.numero_serie,
        b.numero_boucle,
        b.proprietaire
    FROM alertes a
    INNER JOIN bovines b 
        ON a.bovine_id = b.numero_serie
    WHERE a.user_id = ?
    ORDER BY a.date_creation DESC
    `, [req.userId]);
    
    connection.release();
    
    res.json({
      success: true,
      count: alertes.length,
      data: alertes
    });
    
  } catch (error) {
    console.error('Erreur récupération alertes:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des alertes',
      error: error.message
    });
  }
};

// Marquer une alerte comme lue
exports.markAlerteAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    
    await connection.execute(
      'UPDATE alertes SET lue = TRUE WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    
    connection.release();
    
    res.json({
      success: true,
      message: 'Alerte marquée comme lue'
    });
    
  } catch (error) {
    console.error('Erreur mise à jour alerte:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de l\'alerte',
      error: error.message
    });
  }
};

// Créer une alerte
exports.createAlerte = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { bovine_id, type_alerte, message } = req.body;

    const [existing] = await connection.execute(
      'SELECT id FROM alertes WHERE bovine_id = ?',
      [bovine_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Une alerte existe déjà pour ce bovin.'
      });
    }

    const [result] = await connection.execute(
      'INSERT INTO alertes (user_id, bovine_id, type_alerte, message) VALUES (?, ?, ?, ?)',
      [req.userId, bovine_id, type_alerte, message]
    );

    res.status(201).json({
      success: true,
      message: 'Alerte créée avec succès',
      data: { id: result.insertId }
    });
    console.log('Alerte créée avec succès pour le bovin ID:', bovine_id);
  } catch (error) {
    console.error('Erreur création alerte:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'alerte',
      error: error.message
    });
  } finally {
    connection.release();
  }
};



exports.verifyAlert = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [verifyAlert] = await connection.execute(
      'SELECT * FROM bovines WHERE date_signature IS NOT NULL AND date_signature < CURDATE() - INTERVAL 3 DAY AND statut NOT IN (\'Abattu\', \'En retard\')'
    );
    connection.release();
    res.json({
      success: true,
      countLate: verifyAlert.length,
      data: verifyAlert
    });

  } catch (error) {
    console.error('Erreur vérification alerte:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification des alertes',
      error: error.message
    });
  }
  };

// Supprimer une alerte
exports.deleteAlerte = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    
    await connection.execute(
      'DELETE FROM alertes WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    
    connection.release();
    
    res.json({
      success: true,
      message: 'Alerte supprimée avec succès'
    });
    
  } catch (error) {
    console.error('Erreur suppression alerte:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'alerte',
      error: error.message
    });
  }
};
