import axios from "axios";
import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import guildEmbedModel from "../models/guildEmbedChannels.js";
const BOT_API_SECRET = process.env.DISCORD_BOT_API_SECRET;
// --- SITES & UTILS ---
const SITES = [
  {
    name: "weidian",
    domains: ["weidian.com", "m.weidian.com"],
    emoji: "<:weidian:1395323085695090708>",
    getId: (url) => {
      const m = url.match(/itemID=(\d+)/);
      return m ? m[1] : null;
    },
  },
  {
    name: "1688",
    domains: ["1688.com", "m.1688.com", "detail.1688.com"],
    emoji: "<:1688:1395323118138036234>",
    getId: (url) => {
      const m = url.match(/offer\/(\d+)/);
      return m ? m[1] : null;
    },
  },
  {
    name: "taobao",
    domains: ["taobao.com", "item.taobao.com"],
    emoji: "<:tabao:1395323183175045120>",
    getId: (url) => {
      const m = url.match(/id=(\d+)/);
      return m ? m[1] : null;
    },
  },
];
const AGENT_EMOJIS = {
  lovegobuy: "<:lovegobuy:1394781556257849344>",
  4: "<:kakobuy:1394782076624048280>",
  loongbuy: "<:loongbuy:1394781657327992943>",
  3: "<:sugargoo:1394781986387923014>",
  2: "<:allchinabuy:1394781888568230018>",
  1: "<:superbuy:1394781746863542424>",
  cssbuy: "<:cssbuy:1395452300566462545>",
  oopbuy: "<:oopbuy:1395462023223181512>",
  mulebuy: "<:mulebuy:1395467948335955988>",
  cnfans: "<:cnfans:1395479722384818176>",
};
const DEFAULT_AGENT_EMOJI = "🛒";

function getSiteInfo(url) {
  try {
    const hostname = new URL(url).hostname;
    return SITES.find(site =>
      site.domains.some(domain => hostname.includes(domain))
    );
  } catch {
    return null;
  }
}
function extractSupportedUrl(text) {
  const regex = /(https?:\/\/[^\s]+)/g;
  const matches = text.match(regex);
  if (!matches) return null;
  return matches[0];
}
function parseOopBuyUrl(url) { /* ...identique... */ try {
  const u = new URL(url);
  if (!u.hostname.includes("oopbuy.com")) return null;
  const m = u.pathname.match(/^\/product\/(0|1|weidian)\/(\d+)/);
  if (!m) return null;
  if (m[1] === "0") return { shopType: "1688", goodsId: m[2] };
  if (m[1] === "1") return { shopType: "taobao", goodsId: m[2] };
  if (m[1] === "weidian") return { shopType: "weidian", goodsId: m[2] };
} catch {} return null; }
function parseMuleBuyUrl(url) {/* ...identique... */try {
  const u = new URL(url);
  if (!u.hostname.includes("mulebuy.com")) return null;
  const id = u.searchParams.get("id");
  const platform = u.searchParams.get("platform");
  if (!id || !platform) return null;
  if (platform.toUpperCase().includes("ALI_1688")) return { shopType: "1688", goodsId: id };
  if (platform.toUpperCase().includes("TAOBAO")) return { shopType: "taobao", goodsId: id };
  if (platform.toUpperCase().includes("WEIDIAN")) return { shopType: "weidian", goodsId: id };
} catch {} return null; }
function parseCnFansUrl(url) {/* ...identique... */try {
  const u = new URL(url);
  if (!u.hostname.includes("cnfans.com")) return null;
  const id = u.searchParams.get("id");
  const platform = u.searchParams.get("platform");
  if (!id || !platform) return null;
  if (platform.toUpperCase().includes("ALI_1688")) return { shopType: "1688", goodsId: id };
  if (platform.toUpperCase().includes("TAOBAO")) return { shopType: "taobao", goodsId: id };
  if (platform.toUpperCase().includes("WEIDIAN")) return { shopType: "weidian", goodsId: id };
} catch {} return null; }

function extractOriginalProductUrl(url) { /* ...identique... */
  try {
    const u = new URL(url);
    if (u.hostname.includes("cnfans.com")) {
      const info = parseCnFansUrl(url);
      if (info?.shopType && info?.goodsId) {
        if (info.shopType === "1688") return `https://detail.1688.com/offer/${info.goodsId}.html`;
        if (info.shopType === "taobao") return `https://item.taobao.com/item.htm?id=${info.goodsId}`;
        if (info.shopType === "weidian") return `https://weidian.com/item.html?itemID=${info.goodsId}`;
      }
    }
    if (u.hostname.includes("mulebuy.com")) {
      const info = parseMuleBuyUrl(url);
      if (info?.shopType && info?.goodsId) {
        if (info.shopType === "1688") return `https://detail.1688.com/offer/${info.goodsId}.html`;
        if (info.shopType === "taobao") return `https://item.taobao.com/item.htm?id=${info.goodsId}`;
        if (info.shopType === "weidian") return `https://weidian.com/item.html?itemID=${info.goodsId}`;
      }
    }
    if (u.hostname.includes('lovegobuy.com')) {
      const shopType = u.searchParams.get("shop_type") || u.searchParams.get("shopType");
      const id = u.searchParams.get("id");
      if (shopType && id) {
        if (shopType.includes('1688')) return `https://detail.1688.com/offer/${id}.html`;
        if (shopType === "taobao") return `https://item.taobao.com/item.htm?id=${id}`;
        if (shopType === "weidian") return `https://weidian.com/item.html?itemID=${id}`;
      }
    }
    if (u.hostname.includes('loongbuy.com')) {
      const rawUrl = u.searchParams.get("url");
      if (rawUrl) return decodeURIComponent(rawUrl);
      if (u.searchParams.get("weidian"))
        return `https://weidian.com/item.html?itemID=${u.searchParams.get("weidian")}`;
      if (u.searchParams.get("taobao"))
        return `https://item.taobao.com/item.htm?id=${u.searchParams.get("taobao")}`;
      if (u.searchParams.get("1688"))
        return `https://detail.1688.com/offer/${u.searchParams.get("1688")}.html`;
    }
    if (u.hostname.includes("oopbuy.com")) {
      const info = parseOopBuyUrl(url);
      if (info?.shopType && info?.goodsId) {
        if (info.shopType === "1688") return `https://detail.1688.com/offer/${info.goodsId}.html`;
        if (info.shopType === "taobao") return `https://item.taobao.com/item.htm?id=${info.goodsId}`;
        if (info.shopType === "weidian") return `https://weidian.com/item.html?itemID=${info.goodsId}`;
      }
    }
    if (u.searchParams.get("url")) {
      let decoded = decodeURIComponent(u.searchParams.get("url"));
      decoded = decoded.replace(/(\?|\&)spm=[^&]+/g, '');
      return decoded;
    }
    if (u.searchParams.get("productLink")) {
      let decoded = decodeURIComponent(u.searchParams.get("productLink"));
      decoded = decoded.replace(/(\?|\&)spm=[^&]+/g, '');
      return decoded;
    }
    if (
      u.hostname.includes('1688.com') ||
      u.hostname.includes('taobao.com') ||
      u.hostname.includes('weidian.com')
    ) {
      return url;
    }
  } catch (err) {}
  return url;
}
function toUSD(priceCNY) {
  if (!priceCNY || isNaN(priceCNY)) return "Unknown";
  const usd = parseFloat(priceCNY) * 0.14;
  return `$${usd.toFixed(2)}`;
}
function countQcPhotos(product) {
  if (!product || !product.qc_batches) return 0;
  return product.qc_batches
    .map(batch => Array.isArray(batch.imgurls) ? batch.imgurls.length : 0)
    .reduce((a, b) => a + b, 0);
}
function buildProductPageUrl(site, id) {
  return `https://qlrfind.me/products/${site}-${id}`;
}
function escapeMarkdown(str) {
  return str ? str.replace(/\*/g, '\\*') : "";
}
function generateBuyAgentButtons(agentList, allowedIds = null) {
  // allowedIds = array d'id d'agents à afficher
  let filtered = agentList;
  if (Array.isArray(allowedIds) && allowedIds.length > 0) {
    filtered = agentList.filter(a =>
      allowedIds.includes(a.id) || allowedIds.includes(String(a.id))
    );
  }
  const rows = [];
  for (let i = 0; i < filtered.length; i += 5) {
    const slice = filtered.slice(i, i + 5);
    const row = new ActionRowBuilder();
    for (const agent of slice) {
      if (!agent.buy_link || typeof agent.buy_link !== "string") continue;
      const emoji = AGENT_EMOJIS[agent.id] || DEFAULT_AGENT_EMOJI;
      row.addComponents(
        new ButtonBuilder()
          .setLabel(`Buy on ${agent.name} | ${agent.description?.replace(/!/g, "")?.replace(/\s+/g, " ").trim().slice(0, 55)}`)
          .setStyle(ButtonStyle.Link)
          .setURL(agent.buy_link)
          .setEmoji(emoji)
      );
    }
    if (row.components.length > 0) rows.push(row);
  }
  return rows;
}

function generateFindAnotherButton() {
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel("🔎 Find Another")
      .setStyle(ButtonStyle.Link)
      .setURL("https://qlrfind.me")
  );
  return row;
}

// --------- GET OWNER UTILS (async/await) ----------
async function getGuildOwnerId(client, guildId) {
  try {
    const guild = await client.guilds.fetch(guildId);
    return guild.ownerId;
  } catch (err) {
    console.error("Can't fetch guild owner for guildId", guildId, err);
    return null;
  }
}

// --------- HANDLER PRINCIPAL -----------
export default {
  name: "messageCreate",
  async execute(message) {
    if (message.author.bot) return;
    const guildId = message.guildId;
    if (!guildId) return;

    // Récupère channels ET agents cochés pour ce serveur
    let config = { channels: [], agents: [] };
    try {
      config = await guildEmbedModel.getGuildChannels(guildId);
    } catch (err) {
      console.error("Can't fetch embed config for guild", guildId, err);
      return;
    }
    const enabledChannels = (config.channels || []).map(String);
    const enabledAgents = (config.agents || []).map(String);

    if (!enabledChannels.includes(message.channel.id)) return;

    // Extraction d’URL (premier lien dans le message)
    const urlInMsg = extractSupportedUrl(message.content);
    if (!urlInMsg) return;
    const url = extractOriginalProductUrl(urlInMsg);

    const site = getSiteInfo(url);
    if (!site) return;
    const id = site.getId(url);
    if (!id) return;
    
    try {
      console.log("BOT_ENV_SECRET:", JSON.stringify(process.env.DISCORD_BOT_API_SECRET));
      console.log("Headers envoyés:", { 'x-bot-secret': BOT_API_SECRET });
      const res = await axios.get(
        `https://qlrfind.me/api/products/detail?url=${encodeURIComponent(url)}`,
        { headers: { 'x-bot-secret': BOT_API_SECRET} }
      );
      const product = res.data;

      const qcCount = countQcPhotos(product);
      const qcText = qcCount > 0
        ? `[${qcCount} photo${qcCount > 1 ? "s" : ""} available on qlrfind.me (click here)](${buildProductPageUrl(site.name, id)})`
        : `[look on qlrfind if there are any](${buildProductPageUrl(site.name, id)})`;

      const details = [];
      if (product.weight) details.push(`**⚖️ Weight:** ${product.weight}g`);
      if (product.volume) details.push(`**📏 Volume:** ${escapeMarkdown(product.volume)}cm`);

      const embed = new EmbedBuilder()
        .setColor("#2276ff")
        .setTitle(`${site.emoji} ${product.title || "Product"}`)
        .setURL(url);

      // Anti crash: for image field (handles array, badly stringified array, etc.)
      if (Array.isArray(product.image)) {
        product.image = product.image[0];
      }
      if (typeof product.image === 'string' && product.image.startsWith('{') && product.image.endsWith('}')) {
        // fix for '{"url1","url2"}'
        const arr = product.image.slice(1, -1).split('","').map(s => s.replace(/^"|"$/g, ''));
        product.image = arr[0] || null;
      }
      if (typeof product.image !== 'string' || !product.image.startsWith('http')) {
        product.image = null;
      }
      if (product.image) embed.setImage(product.image);


      embed.addFields([
        {
          name: "Price",
          value: product.price ? `${toUSD(product.price)} USD` : "Unknown",
          inline: false,
        },
        {
          name: "QC Photos",
          value: qcText,
          inline: false,
        },
      ]);
      if (details.length > 0) {
        embed.addFields([
          {
            name: "Additional Info",
            value: details.join("\n"),
            inline: false,
          }
        ]);
      }
      embed.addFields([
        {
          name: "QLRFind.me",
          value: "[More QC Photos here](https://qlrfind.me)",
          inline: false,
        }
      ]);
      embed.setFooter({ text: "QLRFind Product Info" });

      // 🔥 NEW: Fetch l'owner du serveur et injecte son userId dans l’API pour les partner codes custom!
      const ownerId = await getGuildOwnerId(message.client, guildId);

      // Si on a un owner connu, utilise ses codes
    let agentsResp;
    if (ownerId) {
      agentsResp = await axios.get(
        `https://qlrfind.me/api/get-buy-links?productUrl=${encodeURIComponent(url)}&userId=${ownerId}`,
        { headers: { 'x-bot-secret': BOT_API_SECRET } }
      );
    } else {
      agentsResp = await axios.get(
        `https://qlrfind.me/api/get-buy-links?productUrl=${encodeURIComponent(url)}`,
        { headers: { 'x-bot-secret': BOT_API_SECRET } }
      );
    }
      const agents = Array.isArray(agentsResp.data) ? agentsResp.data : [];

      // Affiche SEULEMENT les agents cochés sur le dashboard (enabledAgents)
    // Affiche SEULEMENT les agents cochés sur le dashboard (enabledAgents)
      const agentButtons = agents.length > 0
        ? generateBuyAgentButtons(agents, enabledAgents)
        : [];

      // On commence par le bouton "Find Another"
      const components = [
        generateFindAnotherButton(),
        ...agentButtons
      ];

      await message.reply({ embeds: [embed], components });
    } catch (error) {
      await message.reply(
        "Sorry, I couldn't fetch product details for this link."
      );
      console.error(error);
    }
  },
};
