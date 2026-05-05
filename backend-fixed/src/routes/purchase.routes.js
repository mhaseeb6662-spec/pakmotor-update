const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const ctrl = require('../controllers/purchase.controller');

router.use(auth);

router.post('/', ctrl.createPurchase);
router.get('/', ctrl.getPurchases);
router.get('/:id', ctrl.getPurchaseById);
router.put('/:id', ctrl.updatePurchase);
router.delete('/:id', ctrl.deletePurchase);

module.exports = router;
