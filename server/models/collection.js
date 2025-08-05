const db = require('../db');

// 🔍 Récupère toutes les collections pour un utilisateur
async function getUserCollections(userId) {
  if (!userId) throw new Error("Missing userId");

  const res = await db.query(
    'SELECT * FROM collections WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return res.rows;
}

// ➕ Crée une nouvelle collection pour un utilisateur
async function createCollection({ userId, title, description = '', thumbnail = '' }) {
  if (!userId || !title || typeof title !== 'string') {
    throw new Error("Missing or invalid userId/title");
  }

  const res = await db.query(
    `INSERT INTO collections (user_id, title, description, thumbnail)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, title.trim(), description.trim(), thumbnail.trim()]
  );
  return res.rows[0];
}

// ❌ Supprime une collection par son ID
async function deleteCollection(collectionId) {
  if (!collectionId) throw new Error("Missing collectionId");

  const res = await db.query(
    `DELETE FROM collections WHERE id = $1 RETURNING *`,
    [collectionId]
  );
  return res.rows[0];
}

// 🔍 Récupère une seule collection par son ID
async function getCollectionById(id) {
  if (!id) throw new Error("Missing collection ID");

  const res = await db.query(
    `SELECT * FROM collections WHERE id = $1`,
    [id]
  );
  return res.rows[0];
}

// 🔄 Supprime un produit (par ID) du champ "links" (jsonb)
async function removeProductFromCollection(collectionId, productId) {
  if (!collectionId || !productId) throw new Error("Missing collectionId or productId");

  const res = await db.query(
    `
    UPDATE collections
    SET links = (
      SELECT jsonb_agg(elem)
      FROM jsonb_array_elements(links) elem
      WHERE elem->>'id' IS DISTINCT FROM $1
    )
    WHERE id = $2
    RETURNING *`,
    [productId, collectionId]
  );

  return res.rows[0];
}

module.exports = {
  getUserCollections,
  createCollection,
  deleteCollection,
  getCollectionById,
  removeProductFromCollection
};
