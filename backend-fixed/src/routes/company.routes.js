const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const ctrl = require('../controllers/company.controller');

router.use(auth);

router.post('/', ctrl.createCompany);
router.get('/', ctrl.getCompanies);
router.put('/:id', ctrl.updateCompany);
router.delete('/:id', ctrl.deleteCompany);

module.exports = router;
