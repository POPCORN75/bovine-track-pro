const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Routes
const authRoutes = require('./routes/auth');
const bovinesRoutes = require('./routes/bovines');
const alertesRoutes = require('./routes/alertes');
const statisticsRoutes = require('./routes/statistics');

app.use('/api/auth', authRoutes);
app.use('/api/bovines', bovinesRoutes);
app.use('/api/alertes', alertesRoutes);
app.use('/api/statistics', statisticsRoutes);

// Route de test
app.get('/', (req, res) => {
  res.json({ message: 'API BovinTrack Pro' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});
