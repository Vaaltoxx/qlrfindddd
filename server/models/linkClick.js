const db = require('../db');

async function incrementClick(userId, day) {
  if (!userId || !day) throw new Error("Missing userId or day");

  const res = await db.query(`
    INSERT INTO link_clicks (user_id, click_date, count)
    VALUES ($1, $2, 1)
    ON CONFLICT (user_id, click_date)
    DO UPDATE SET count = link_clicks.count + 1
    RETURNING count
  `, [userId, day]);

  return res.rows[0]?.count || 0;
}

async function getUserClicks(userId) {
  if (!userId) throw new Error("Missing userId");

  const res = await db.query(`SELECT click_date, count FROM link_clicks WHERE user_id = $1`, [userId]);

  const result = {};
  for (const row of res.rows) {
    const dateStr = new Date(row.click_date).toISOString().slice(0, 10);
    result[dateStr] = row.count;
  }

  return result;
}

module.exports = {
  incrementClick,
  getUserClicks,
};
