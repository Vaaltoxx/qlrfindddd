const db = require('../db');

// 🔍 Récupère tous les agents disponibles
async function getAgents() {
  try {
    const res = await db.query('SELECT * FROM agents ORDER BY sort_order ASC NULLS LAST, id::text ASC');
    return res.rows;
  } catch (err) {
    console.error("❌ Failed to fetch agents:", err);
    throw new Error("Unable to fetch agents from the database.");
  }
}

module.exports = { getAgents };
