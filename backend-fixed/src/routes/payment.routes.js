const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const ctrl = require('../controllers/payment.controller');

router.use(auth);

// Banks
router.get('/banks', ctrl.getBanks);
router.post('/banks', ctrl.createBank);
router.delete('/banks/:id', ctrl.deleteBank);

// Pocket Cash
router.get('/pocket-cash', ctrl.getPocketCash);

// Cash In/Out
router.post('/cash-in-out', ctrl.cashInOut);

// Transaction History
router.get('/history', ctrl.getTransactionHistory);

module.exports = router;
