const db = require('../db');
const crypto = require('crypto');

function generateToken(id, createdAt) {
  return crypto.createHash('sha256')
    .update(`${id}:${createdAt}:${process.env.SESSION_SECRET || 'change_me'}`)
    .digest('hex');
}

function camelUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    avatar: row.avatar,
    email: row.email,
    created_at: row.created_at,
    token: row.token,
    partnerCodes: row.partner_codes || {},
  };
}

async function findUserById(id) {
  if (!id) return null;
  const res = await db.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
  return camelUser(res.rows[0]);
}

async function findUserByToken(token) {
  if (!token || typeof token !== 'string') return null;
  const res = await db.query('SELECT * FROM users WHERE token = $1 LIMIT 1', [token]);
  return camelUser(res.rows[0]);
}

async function findOrCreateUser(userData) {
  const now = new Date();
  if (!userData?.id || !userData?.username || !userData?.email) {
    throw new Error("Invalid user data");
  }

  const existing = await findUserById(userData.id);

  if (existing) {
    const updated = await db.query(`
      UPDATE users
      SET username = $1, avatar = $2, email = $3
      WHERE id = $4 RETURNING *
    `, [userData.username, userData.avatar, userData.email, userData.id]);

    return camelUser(updated.rows[0]);
  }

  const token = generateToken(userData.id, now.toISOString());

  const inserted = await db.query(`
    INSERT INTO users (id, username, avatar, email, created_at, token, partner_codes)
    VALUES ($1, $2, $3, $4, $5, $6, '{}'::jsonb)
    RETURNING *
  `, [
    userData.id,
    userData.username,
    userData.avatar || null,
    userData.email,
    now,
    token
  ]);

  return camelUser(inserted.rows[0]);
}

async function updatePartnerCode(userId, agentId, code) {
  if (!userId || !agentId || typeof code !== 'string') {
    throw new Error("Invalid parameters");
  }

  let res;
  if (code.trim() === "") {
    // Supprime la clé du JSONB si vide
    res = await db.query(`
      UPDATE users
      SET partner_codes = partner_codes - $1
      WHERE id = $2
      RETURNING partner_codes
    `, [agentId, userId]);
  } else {
    // Sinon, met à jour normalement
    res = await db.query(`
      UPDATE users
      SET partner_codes = jsonb_set(partner_codes, $1, $2, true)
      WHERE id = $3
      RETURNING partner_codes
    `, [`{${agentId}}`, JSON.stringify(code), userId]);
  }

  return res.rows[0]?.partner_codes || {};
}


async function getUserPublic(id) {
  if (!id) return null;

  const res = await db.query(`
    SELECT id, username, partner_codes
    FROM users
    WHERE id = $1
  `, [id]);

  const row = res.rows[0];
  return row ? {
    id: row.id,
    username: row.username,
    partnerCodes: row.partner_codes || {}
  } : null;
}

function getReferralLink(userId) {
  // Tu peux custom l’URL ici selon ton front
  return `${process.env.FRONTEND_URL || "https://tonsite.com"}/?ref=${userId}`;
}

// Liste les filleuls d’un user
async function getAffiliates(userId) {
  const res = await db.query(`
    SELECT u.id as referred_id, u.username, u.avatar, u.email, a.created_at
    FROM user_affiliates a
    JOIN users u ON u.id = a.referred_id
    WHERE a.referrer_id = $1
    ORDER BY a.created_at DESC
  `, [userId]);
  return res.rows;
}


// Optionnel : compter le nombre de filleuls
async function getAffiliateCount(userId) {
  const res = await db.query(`
    SELECT COUNT(*) FROM user_affiliates WHERE referrer_id = $1
  `, [userId]);
  return parseInt(res.rows[0].count, 10) || 0;
}
  

module.exports = {
  findUserById,
  findUserByToken,
  findOrCreateUser,
  updatePartnerCode,
  getUserPublic,
  getReferralLink,
  getAffiliates,
  getAffiliateCount
};
