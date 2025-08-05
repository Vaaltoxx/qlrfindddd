// server/routes/guildRoutes.js
const router = require('express').Router();
const ctrl   = require('../controllers/guildController');
router.get('/:guildId', ctrl.listChannels);
router.post('/:guildId', ctrl.setEmbedChannels);
router.get('/:guildId/config', ctrl.getEmbedChannels);
module.exports = router;
