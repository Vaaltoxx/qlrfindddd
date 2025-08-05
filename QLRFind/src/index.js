import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import config from './config.js';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { query } from './utils/database.js'; // La connexion BDD
// Tu peux remplacer logger par console.log au pire
const logger = console;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

client.commands = new Collection();

// Command Loader (récursif, sous-dossiers OK)
const commandsPath = path.resolve('./src/commands');
for (const category of fs.readdirSync(commandsPath)) {
  const categoryPath = path.join(commandsPath, category);
  if (!fs.statSync(categoryPath).isDirectory()) continue;
  for (const file of fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'))) {
    const filePath = path.join(categoryPath, file);
     const command = (await import(pathToFileURL(filePath))).default;
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      logger.info(`Commande chargée : ${command.data.name}`);
    } else {
      logger.warn(`[AVERTISSEMENT] La commande à ${filePath} manque soit "data" soit "execute".`);
    }
  }
}

// Events Loader (pas de sous-dossier ici, facile à ajouter sinon)
const eventsPath = path.resolve('./src/events');
for (const file of fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'))) {
  const filePath = path.join(eventsPath, file);
  const event = (await import(pathToFileURL(filePath))).default;
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
    logger.info(`Event unique chargé : ${event.name}`);
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
    logger.info(`Event chargé : ${event.name}`);
  }
}

// Quand le bot rejoint un serveur
client.on('guildCreate', guild => {
  query('INSERT INTO bot_guilds (guild_id) VALUES ($1) ON CONFLICT DO NOTHING', [guild.id]);
});

// Quand il quitte
client.on('guildDelete', guild => {
  query('DELETE FROM bot_guilds WHERE guild_id = $1', [guild.id]);
});

async function syncGuildsToDb() {
  const guildIds = client.guilds.cache.map(g => g.id);
  await query('TRUNCATE bot_guilds');
  for (const id of guildIds) {
    await query('INSERT INTO bot_guilds (guild_id) VALUES ($1)', [id]);
  }
}
client.once('ready', syncGuildsToDb);


// Exemple d'utilisation Postgres dans un event
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.content === '!testdb') {
    try {
      await query('INSERT INTO test(content, author_id) VALUES ($1, $2)', [message.content, message.author.id]);
      message.reply('✅ Donnée insérée en base Postgres !');
    } catch (e) {
      message.reply('❌ Erreur BDD : ' + e.message);
    }
  }
});

client.login(config.token);
