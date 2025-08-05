// server/controllers/productController.js
const db = require('../db');

exports.list = async (req, res) => {
  const { category, limit=20, offset=0 } = req.query;
  let sql, params;
  if (category) {
    sql = `
      SELECT p.*
      FROM products p
      JOIN category_products cp ON cp.product_id = p.id
      JOIN categories c ON c.id = cp.category_id
      WHERE c.filter = $1
      ORDER BY p.title
      LIMIT $2 OFFSET $3`;
    params = [category, limit, offset];
  } else {
    sql = `SELECT * FROM products ORDER BY views DESC LIMIT $1 OFFSET $2`;
    params = [limit, offset];
  }

  try {
    const { rows } = await db.query(sql, params);
    const out = rows.map(p => ({
      ...p,
      image: Array.isArray(p.image) ? p.image[0] : p.image
    }));
    res.json(out);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
};

exports.qcPhotoCount = async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT COALESCE(SUM(jsonb_array_length(imgurls)),0) AS count
       FROM product_qc_batches WHERE product_id=$1`, 
      [req.params.id]
    );
    res.json({ count: rows[0].count });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
};
