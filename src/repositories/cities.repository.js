import { pool } from '../db/pool.js';

// LEFT JOIN зберігає міста, у яких поки немає кав'ярень (cafe_count = 0)
const SELECT_CITIES = `
  SELECT ci.id, ci.name, ci.region, ci.created_at, COUNT(c.id)::int AS cafe_count
    FROM cities ci
    LEFT JOIN cafes c ON c.city_id = ci.id`;

export async function findAll() {
  const { rows } = await pool.query(`${SELECT_CITIES} GROUP BY ci.id ORDER BY ci.name`);
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`${SELECT_CITIES} WHERE ci.id = $1 GROUP BY ci.id`, [id]);
  return rows[0] ?? null;
}
