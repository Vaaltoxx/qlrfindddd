import logger from '../utils/logger.js';

export default {
  name: 'ready',
  once: true,
  execute(client) {
    logger.info(`Bot en ligne ! Connecté en tant que ${client.user.tag}`);
    logger.info(`Sur ${client.guilds.cache.size} serveurs.`);
  }
};
