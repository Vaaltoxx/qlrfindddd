// server/routes/imageSearchRoutes.js
const router = require('express').Router();
const ctrl   = require('../controllers/imageSearchController');
router.get('/', ctrl.searchTaobaoByImage);
module.exports = router;
