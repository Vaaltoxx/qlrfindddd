// server/controllers/guildController.js
const fetch = require('node-fetch');
const guildEmbedModel = require('../models/guildEmbedChannels');

exports.listChannels = async (req, res) => {
  const guildId = req.params.guildId;
  try {
    const botToken = process.env.BOT_TOKEN;
    const apiRes   = await fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, {
      headers: { Authorization: `Bot ${botToken}` }
    });
    if (!apiRes.ok) return res.status(401).json({ error: "Bot not in guild" });
    const channels = await apiRes.json();
    res.json(channels
      .filter(ch=>ch.type===0)
      .map(ch=>({
        id: ch.id, name: ch.name,
        type: ch.type, parent_id: ch.parent_id
      }))
    );
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: "Fetch failed" });
  }
};

exports.setEmbedChannels = async (req, res) => {
  const guildId = req.params.guildId;
  const { channels, agents } = req.body;
  if (!Array.isArray(channels)||!Array.isArray(agents)) {
    return res.status(400).json({ error: "Invalid body" });
  }
  await guildEmbedModel.setGuildChannels(guildId, channels, agents);
  res.json({ ok: true });
};

exports.getEmbedChannels = async (req, res) => {
  const guildId = req.params.guildId;
  const cfg = await guildEmbedModel.getGuildChannels(guildId);
  // add ownerId if you want…
  res.json(cfg);
};
