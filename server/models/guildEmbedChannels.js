// models/guildEmbedChannels.js
const db = require("../db");

// Parse un array Postgres du type "{id1,id2}" en vrai array JS
function parsePgArray(str) {
  if (Array.isArray(str)) return str;
  if (typeof str !== "string") return [];
  return str
    .replace(/^{|}$/g, "")
    .split(",")
    .map(x => x.trim())
    .filter(Boolean);
}

module.exports = {
  // Récupère les salons ET agents activés pour l'embed pour un serveur
  async getGuildChannels(guildId) {
    const res = await db.query(
      `SELECT enabled_channels, enabled_agents FROM guild_embed_channels WHERE guild_id=$1`,
      [guildId]
    );
    if (!res.rows.length) return { channels: [], agents: [] };
    return {
      channels: parsePgArray(res.rows[0].enabled_channels),
      agents: parsePgArray(res.rows[0].enabled_agents),
    };
  },

  // Met à jour la liste des salons et des agents activés
  async setGuildChannels(guildId, channelIds, agentIds) {
    await db.query(`
      INSERT INTO guild_embed_channels (guild_id, enabled_channels, enabled_agents, updated_at)
      VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      ON CONFLICT (guild_id) DO UPDATE
      SET enabled_channels = EXCLUDED.enabled_channels,
          enabled_agents = EXCLUDED.enabled_agents,
          updated_at = CURRENT_TIMESTAMP
    `, [guildId, channelIds, agentIds]);
  },
};
