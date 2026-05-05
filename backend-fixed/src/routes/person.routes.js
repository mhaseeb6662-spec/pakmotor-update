const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const ctrl = require('../controllers/person.controller');

router.use(auth);

// ⚠️ Static routes PEHLE aani chahiye - /:id se pehle
router.post('/update-credit', ctrl.updateCredit);

router.post('/', ctrl.createPerson);
router.get('/', ctrl.getPersons);
router.get('/:id', ctrl.getPersonById);
router.put('/:id', ctrl.updatePerson);
router.delete('/:id', ctrl.deletePerson);
router.get('/:personId/credit-history', ctrl.getCreditHistory);

module.exports = router;
