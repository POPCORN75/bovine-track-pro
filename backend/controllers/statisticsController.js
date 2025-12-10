const pool = require('../config/database');

// Obtenir les statistiques
exports.getStatistics = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [stats] = await connection.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN destination = 'Élevage' THEN 1 ELSE 0 END) as elevage,
        SUM(CASE WHEN statut = 'Abattu' THEN 1 ELSE 0 END) as abattus,
        SUM(CASE WHEN destination = 'Abattage' AND statut != 'Abattu' THEN 1 ELSE 0 END) as non_abattus,
        SUM(CASE WHEN statut = 'En retard' THEN 1 ELSE 0 END) as en_retard
      FROM bovines
      WHERE user_id = ?
    `, [req.userId]);
    
    connection.release();
    
    res.json({
      success: true,
      data: stats[0]
    });
    
  } catch (error) {
    console.error('Erreur statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};
