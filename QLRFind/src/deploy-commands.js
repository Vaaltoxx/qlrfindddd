import { REST, Routes } from 'discord.js';
import config from './config.js';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

// --- Chemin des commandes ---
const commands = [];
const commandsPath = path.resolve('./commands'); // Mets ./commands si tes commandes sont à la racine

for (const category of fs.readdirSync(commandsPath)) {
  const categoryPath = path.join(commandsPath, category);
  if (!fs.statSync(categoryPath).isDirectory()) continue;
  for (const file of fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'))) {
    const filePath = path.join(categoryPath, file);
    const command = (await import(pathToFileURL(filePath))).default;
    commands.push(command.data.toJSON());
  }
}

// --- Déploiement ---
const rest = new REST({ version: '10' }).setToken(config.token);

(async () => {
  try {
    console.log('Déploiement des commandes slash...');
    // Déploiement sur une guild si config.guildId existe, sinon global
    if (config.guildId) {
      await rest.put(
        Routes.applicationGuildCommands(config.clientId, config.guildId),
        { body: commands }
      );
      console.log(`Commandes déployées sur la guild ${config.guildId} !`);
    } else {
      await rest.put(
        Routes.applicationCommands(config.clientId),
        { body: commands }
      );
      console.log('Commandes déployées globalement !');
    }
  } catch (error) {
    console.error(error);
  }
})();
