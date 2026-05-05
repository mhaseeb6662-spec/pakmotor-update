const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const ctrl = require('../controllers/sale.controller');

router.use(auth);

router.post('/', ctrl.createSale);
router.get('/', ctrl.getSales);
router.get('/:id', ctrl.getSaleById);
router.put('/:id', ctrl.updateSale);
router.delete('/:id', ctrl.deleteSale);

module.exports = router;
