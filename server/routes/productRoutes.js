// server/routes/productRoutes.js
const router = require('express').Router();
const ctrl   = require('../controllers/productController');
router.get('/', ctrl.list);
router.get('/:id/qc-photo-count', ctrl.qcPhotoCount);
module.exports = router;
