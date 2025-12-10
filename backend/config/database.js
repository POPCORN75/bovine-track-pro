const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gestion_bovine',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0
});

// Tester la connexion
pool.getConnection()
  .then(connection => {
    console.log('✅ Connecté à MySQL avec succès');
    connection.release();
  })
  .catch(error => {
    console.error('❌ Erreur de connexion MySQL:', error.message);
  });

module.exports = pool;