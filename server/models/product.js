const db = require('../db');
const fetchProductDetails = require('../utils/fetchProductDetails');

// === Utils ===
function extractPlatformFromUrl(url) {
  if (!url) return null;
  const parsed = url.toLowerCase();

  if (parsed.includes('taobao')) return 'taobao';
  if (parsed.includes('1688')) return '1688';
  if (parsed.includes('weidian')) return 'weidian';

  if (parsed.includes('itemid=')) return 'weidian';
  if (parsed.includes('item.htm?id')) return 'taobao';
  if (/offer\/\d+\.html/.test(url)) return '1688';

  return null;
}

function extractIdFromUrl(url, platform) {
  try {
    const urlObj = new URL(url);
    if (platform === 'taobao') {
      return urlObj.searchParams.get('id');
    }
    if (platform === 'weidian') {
      return urlObj.searchParams.get('itemID') || urlObj.searchParams.get('itemId');
    }
    if (platform === '1688') {
      const match = url.match(/offer\/(\d+)\.html/);
      return match ? match[1] : null;
    }
    return null;
  } catch {
    return null;
  }
}

function normalizeUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    const platform = extractPlatformFromUrl(rawUrl);

    if (platform === 'weidian') {
      const itemId = url.searchParams.get('itemID') || url.searchParams.get('itemId');
      return itemId ? `https://weidian.com/item.html?itemID=${itemId}` : rawUrl;
    }

    if (platform === 'taobao') {
      const id = url.searchParams.get('id');
      return id ? `https://item.taobao.com/item.htm?id=${id}` : rawUrl;
    }

    if (platform === '1688') {
      const match = rawUrl.match(/offer\/(\d+)\.html/);
      return match ? `https://detail.1688.com/offer/${match[1]}.html` : rawUrl;
    }

    return url.origin + url.pathname;
  } catch {
    return rawUrl;
  }
}

// === Core product functions ===
async function findProductByUrl(url) {
  const normalized = normalizeUrl(url);
  const res = await db.query(`SELECT * FROM products WHERE url = $1 LIMIT 1`, [normalized]);
  return res.rows[0] || null;
}

async function insertProduct(p) {
  const normalizedUrl = normalizeUrl(p.url);
  if (!p?.id || !p?.title || !normalizedUrl) {
    throw new Error("Invalid product data");
  }

  await db.query(`
    INSERT INTO products (id, title, image, price, url, stock, views, details, last_viewed, qc_photos)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9)
    ON CONFLICT (id) DO NOTHING
  `, [
    p.id,
    p.title,
    p.image || null,
    p.price || 0,
    normalizedUrl,
    p.stock ?? 0,
    0,
    p.details || {},
    p.qc_photos || [] // <-- Nouvelle colonne
  ]);

}

async function addProductToCollection(collectionId, url) {
  if (!collectionId || !url) throw new Error("Missing collectionId or URL");

  const normalized = normalizeUrl(url);

  let product = await findProductByUrl(normalized);
  if (!product) {
    const fetched = await fetchProductDetails(normalized);
    if (!fetched) throw new Error("Unable to fetch product details");
    await insertProduct(fetched);
    product = fetched;
  }

  const collectionCheck = await db.query(`SELECT links FROM collections WHERE id = $1`, [collectionId]);
  const links = collectionCheck.rows[0]?.links || [];

  if (Array.isArray(links) && links.some(p => normalizeUrl(p.url) === normalized)) {
    return { alreadyExists: true, product };
  }

  const res = await db.query(`
    UPDATE collections
    SET links = COALESCE(links, '[]'::jsonb) || $1::jsonb
    WHERE id = $2
    RETURNING *
  `, [JSON.stringify([product]), collectionId]);

  return res.rows[0] || null;
}


async function incrementProductView(url) {
  const normalized = normalizeUrl(url);
  await db.query(`
    UPDATE products
    SET views = views + 1,
        last_viewed = NOW()
    WHERE url = $1
  `, [normalized]);
}

async function cleanupOldProducts() {
  const countRes = await db.query(`SELECT COUNT(*) FROM products`);
  const total = parseInt(countRes.rows[0].count, 10);

  if (total > 10000) {
    await db.query(`
      DELETE FROM products
      WHERE last_viewed < NOW() - INTERVAL '30 days'
    `);
  }
}

async function getMostViewedTodayOrFallback(limit = 10) {
  const todayRes = await db.query(`
    SELECT * FROM products
    WHERE last_viewed >= CURRENT_DATE
    ORDER BY views DESC
    LIMIT $1
  `, [limit]);

  const rows = todayRes.rows.length > 0
    ? todayRes.rows
    : (await db.query(`SELECT * FROM products ORDER BY views DESC LIMIT $1`, [limit])).rows;

  return rows.map(p => {
    const platform = extractPlatformFromUrl(p.url);
    const id = extractIdFromUrl(p.url, platform);
    const slug = platform && id ? `${platform}-${id}` : p.id;
    return { ...p, slug };
  });
}

async function getLatestProducts(limit = 100) {
  const res = await db.query(`
    SELECT * FROM products
    ORDER BY last_viewed DESC NULLS LAST
    LIMIT $1
  `, [limit]);

  return res.rows.map(p => {
    const platform = extractPlatformFromUrl(p.url);
    const id = extractIdFromUrl(p.url, platform);
    const slug = platform && id ? `${platform}-${id}` : p.id;
    return { ...p, slug };
  });
}

// === Exports ===
module.exports = {
  findProductByUrl,
  insertProduct,
  addProductToCollection,
  incrementProductView,
  cleanupOldProducts,
  getMostViewedTodayOrFallback,
  getLatestProducts,
  extractPlatformFromUrl,
  extractIdFromUrl,
  normalizeUrl
};
