import { pool } from '../db/pool.js';

// Білий список полів сортування (camelCase з API -> колонка в SQL)
const SORT_COLUMNS = {
  name: 'c.name',
  rating: 'c.rating',
  cityName: 'ci.name',
  createdAt: 'c.created_at',
};

const SELECT_CAFES = `
  SELECT c.id, c.name, c.description, c.address, c.city_id, c.rating,
         c.has_seating, c.website_url, c.created_at, c.updated_at,
         ci.name AS city_name, ci.region AS city_region
    FROM cafes c
    JOIN cities ci ON ci.id = c.city_id`;

// % і _ у LIKE/ILIKE — спецсимволи; екрануємо, щоб шукати їх буквально
const escapeLike = (text) => text.replace(/[\\%_]/g, '\\$&');

function buildFilters(filters = {}) {
  const conditions = [];
  const params = [];

  const add = (sql, value) => {
    params.push(value);
    conditions.push(sql.replaceAll('?', `$${params.length}`));
  };

  if (filters.search) add('c.name ILIKE ?', `%${escapeLike(filters.search)}%`);
  if (filters.cityId) add('c.city_id = ?', filters.cityId);
  if (filters.hasSeating !== undefined) add('c.has_seating = ?', filters.hasSeating);
  if (filters.ratingMin) add('c.rating >= ?', filters.ratingMin);

  return {
    where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

export async function findAll({ filters, sort, order, limit, offset }) {
  const { where, params } = buildFilters(filters);
  const column = SORT_COLUMNS[sort] ?? 'c.name';
  const direction = order === 'desc' ? 'DESC' : 'ASC';
  params.push(limit, offset);

  const { rows } = await pool.query(
    `${SELECT_CAFES}
      ${where}
      ORDER BY ${column} ${direction} NULLS LAST, c.id
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return rows;
}

export async function count(filters) {
  const { where, params } = buildFilters(filters);
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS total
       FROM cafes c
       JOIN cities ci ON ci.id = c.city_id
      ${where}`,
    params,
  );
  return rows[0].total;
}

export async function findById(id) {
  const { rows } = await pool.query(`${SELECT_CAFES} WHERE c.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function findByName(name) {
  const { rows } = await pool.query('SELECT id, name FROM cafes WHERE LOWER(name) = LOWER($1)', [
    name,
  ]);
  return rows[0] ?? null;
}

// Білий список відповідності полів API -> колонок таблиці cafes
const COLUMNS = {
  name: 'name',
  description: 'description',
  address: 'address',
  cityId: 'city_id',
  rating: 'rating',
  hasSeating: 'has_seating',
  websiteUrl: 'website_url',
};

export async function create(data, client = pool) {
  const keys = Object.keys(COLUMNS).filter((key) => Object.hasOwn(data, key));
  const columns = keys.map((key) => COLUMNS[key]);
  const placeholders = keys.map((_, index) => `$${index + 1}`);

  const { rows } = await client.query(
    `INSERT INTO cafes (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING id`,
    keys.map((key) => data[key]),
  );

  const createdId = rows[0].id;
  const { rows: fullRows } = await client.query(`${SELECT_CAFES} WHERE c.id = $1`, [createdId]);
  return fullRows[0] ?? null;
}

export async function setFeatures(cafeId, featureIds = [], client = pool) {
  await client.query('DELETE FROM cafe_features WHERE cafe_id = $1', [cafeId]);
  if (featureIds.length === 0) return;

  const uniqueIds = [...new Set(featureIds)];
  const params = [];
  const values = uniqueIds.map((featureId) => {
    params.push(cafeId, featureId);
    return `($${params.length - 1}, $${params.length})`;
  });

  await client.query(
    `INSERT INTO cafe_features (cafe_id, feature_id) VALUES ${values.join(', ')}`,
    params,
  );
}

export async function update(id, data, client = pool) {
  const sets = [];
  const params = [];

  for (const [key, column] of Object.entries(COLUMNS)) {
    if (Object.hasOwn(data, key)) {
      params.push(data[key]);
      sets.push(`${column} = $${params.length}`);
    }
  }

  if (sets.length === 0) return false;

  params.push(id);
  const { rowCount } = await client.query(
    `UPDATE cafes SET ${sets.join(', ')} WHERE id = $${params.length}`,
    params,
  );
  return rowCount > 0;
}

export async function remove(id, client = pool) {
  const { rowCount } = await client.query('DELETE FROM cafes WHERE id = $1', [id]);
  return rowCount > 0;
}
