const express = require('express');
const router = express.Router();
const ctrl = require('../controller/consultationController');
const { validateConsultationPayload } = require('../middl/validate');

router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', validateConsultationPayload, ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;


