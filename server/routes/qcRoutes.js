// server/routes/qcRoutes.js
const router = require('express').Router();
const ctrl   = require('../controllers/qcController');
router.get('/qc-ids', ctrl.qcIds);
router.get('/detail', ctrl.detail);
module.exports = router;
