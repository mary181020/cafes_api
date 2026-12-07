// Наповнення бази демо-даними для «Кав'ярні»: npm run seed
// ⚠️ СПЕРШУ ОЧИЩАЄ таблиці — лише для розробки!
import bcrypt from 'bcrypt';
import { pool, withTransaction } from '../src/db/pool.js';
import { cities, features, buildCafes } from '../src/data/seed-data.js';

const CAFE_COUNT = Number(process.env.SEED_CAFES ?? 60);

const USERS = [
  { email: 'admin@cafes.test', password: 'AdminPass123', role: 'ADMIN' },
  { email: 'user@cafes.test', password: 'UserPass123', role: 'USER' },
];

async function insertMany(client, table, columns, rows, returning = ['id']) {
  if (rows.length === 0) return [];
  const params = [];
  const values = rows.map((row) => {
    const placeholders = row.map((value) => {
      params.push(value);
      return `$${params.length}`;
    });
    return `(${placeholders.join(', ')})`;
  });

  const { rows: inserted } = await client.query(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${values.join(', ')}
     RETURNING ${returning.join(', ')}`,
    params,
  );
  return inserted;
}

async function main() {
  console.log('Наповнення бази демо-даними для «Кавʼярні»…');
  const cafes = buildCafes(CAFE_COUNT);
  const users = await Promise.all(
    USERS.map(async (user) => [user.email, await bcrypt.hash(user.password, 12), user.role]),
  );

  await withTransaction(async (client) => {
    await client.query(
      'TRUNCATE cafe_features, cafes, features, cities, users RESTART IDENTITY CASCADE',
    );

    await insertMany(client, 'users', ['email', 'password_hash', 'role'], users);

    const insertedCities = await insertMany(
      client,
      'cities',
      ['name', 'region'],
      cities.map((c) => [c.name, c.region]),
      ['id', 'name'],
    );
    const cityIdByName = new Map(insertedCities.map((row) => [row.name, row.id]));

    const insertedFeatures = await insertMany(
      client,
      'features',
      ['name'],
      features.map((f) => [f]),
      ['id', 'name'],
    );
    const featureIdByName = new Map(insertedFeatures.map((row) => [row.name, row.id]));

    const insertedCafes = await insertMany(
      client,
      'cafes',
      ['name', 'description', 'address', 'city_id', 'rating', 'has_seating', 'website_url'],
      cafes.map((c) => [
        c.name,
        c.description,
        c.address,
        cityIdByName.get(c.city),
        c.rating,
        c.hasSeating,
        c.websiteUrl,
      ]),
      ['id', 'name'],
    );
    const cafeIdByName = new Map(insertedCafes.map((row) => [row.name, row.id]));

    const linkRows = [];
    for (const c of cafes) {
      const cafeId = cafeIdByName.get(c.name);
      for (const featName of c.features) {
        const featureId = featureIdByName.get(featName);
        if (cafeId && featureId) {
          linkRows.push([cafeId, featureId]);
        }
      }
    }

    await insertMany(client, 'cafe_features', ['cafe_id', 'feature_id'], linkRows, ['cafe_id']);

    console.log(
      `✔ Користувачів: ${users.length}, міст: ${insertedCities.length}, особливостей: ${insertedFeatures.length}, кав'ярень: ${insertedCafes.length}, зв'язків: ${linkRows.length}`,
    );
  });
}

try {
  await main();
} catch (error) {
  console.error('✖ Помилка наповнення:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
