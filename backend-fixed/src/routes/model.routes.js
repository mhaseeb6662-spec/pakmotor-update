const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const ctrl = require('../controllers/model.controller');

router.use(auth);

router.post('/', ctrl.createModel);
router.get('/', ctrl.getModels);
router.put('/:id', ctrl.updateModel);
router.delete('/:id', ctrl.deleteModel);

module.exports = router;
