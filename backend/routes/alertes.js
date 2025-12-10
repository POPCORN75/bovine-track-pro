const express = require('express');
const router = express.Router();
const alertesController = require('../controllers/alertesController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', alertesController.getAlertes);
router.post('/', alertesController.createAlerte);
router.put('/:id/read', alertesController.markAlerteAsRead);
router.delete('/:id', alertesController.deleteAlerte);

module.exports = router;
