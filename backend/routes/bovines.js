const express = require('express');
const router = express.Router();
const bovinesController = require('../controllers/bovinesController');
const authMiddleware = require('../middleware/auth');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes CRUD pour les bovins
router.post('/bulk-update-status', bovinesController.bulkUpdateBovineStatus);
router.post('/bulk-delete', bovinesController.bulkDeleteBovines);
router.get('/', bovinesController.getBovines);
router.get('/abattu', bovinesController.getAbattu);
router.get('/:id', bovinesController.getBovineById);
router.post('/', bovinesController.createBovine);
router.put('/:id', bovinesController.updateBovine);
router.delete('/:id', bovinesController.deleteBovine);
router.patch('/:id/status', bovinesController.updateBovineStatus);

module.exports = router;
