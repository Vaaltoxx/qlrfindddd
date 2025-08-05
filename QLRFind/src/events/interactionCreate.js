import logger from '../utils/logger.js';

export default {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction, client);
    } catch (error) {
      logger.error(error);
      await interaction.reply({
        content: 'Erreur lors de l\'exécution de la commande.',
        ephemeral: true
      });
    }
  }
};
