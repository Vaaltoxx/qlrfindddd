import db from "../db.js";

function parsePgArray(str) {
  if (Array.isArray(str)) return str;
  if (typeof str !== "string") return [];
  return str.replace(/^{|}$/g, "").split(",").map(x => x.trim()).filter(Boolean);
}

const guildEmbedModel = {
  async getGuildChannels(guildId) {
    const res = await db.query(
      `SELECT enabled_channels, enabled_agents FROM guild_embed_channels WHERE guild_id=$1`,
      [guildId]
    );
    if (!res.rows.length) return { channels: [], agents: [] };
    const row = res.rows[0];
    return {
      channels: parsePgArray(row.enabled_channels),
      agents: parsePgArray(row.enabled_agents),
    };
  },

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


export default guildEmbedModel;
