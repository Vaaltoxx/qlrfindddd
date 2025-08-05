// server/routes/authRoutes.js
const router = require('express').Router();
const ctrl = require('../controllers/authController');
router.get('/discord', ctrl.discordAuth);
router.get('/discord/callback', ctrl.discordCallback);
router.get('/status', ctrl.status);
router.post('/logout', ctrl.logout);
module.exports = router;
