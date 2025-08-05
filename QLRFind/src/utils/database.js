import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // fournie par Docker Compose
});

export async function query(sql, params) {
  const res = await pool.query(sql, params);
  return res;
}

export default pool; // si tu veux accéder à .connect() etc
