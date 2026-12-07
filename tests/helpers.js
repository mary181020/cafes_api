// Підготовка тестової бази: міграції + невеликий передбачуваний набір даних.
import bcrypt from 'bcrypt';
import { runner } from 'node-pg-migrate';
import { config } from '../src/config/index.js';
import { pool } from '../src/db/pool.js';

// Захист від випадкового запуску тестів на робочій базі: TRUNCATE видалив би все
if (!config.isTest || !config.databaseUrl.includes('_test')) {
  throw new Error('Тести запускаються лише з NODE_ENV=test і базою *_test (npm test)');
}

export const CITY_ID = { lviv: 1, kyiv: 2 };
export const CAFE_ID = {
  first: '00000000-0000-4000-8000-000000000001',
  second: '00000000-0000-4000-8000-000000000002',
  third: '00000000-0000-4000-8000-000000000003',
};
export const USER = { email: 'user@test.ua', password: 'UserPass123' };
export const ADMIN = { email: 'admin@test.ua', password: 'AdminPass123' };

export async function migrate() {
  await runner({
    databaseUrl: config.databaseUrl,
    dir: 'src/db/migrations',
    direction: 'up',
    migrationsTable: 'pgmigrations',
    log: () => {},
  });
}

export async function resetData() {
  await pool.query('TRUNCATE cafes, cities, users RESTART IDENTITY CASCADE');
  await pool.query(
    `INSERT INTO cities (name, region) VALUES ('Львів', 'Львівська область'), ('Київ', 'Київська область')`,
  );
  await pool.query(
    `INSERT INTO cafes (id, name, address, city_id, rating, has_seating)
     VALUES ($1, 'Кава на Ринку', 'пл. Ринок, 10', 1, 5, true),
            ($2, 'Тиха Кавʼярня', 'вул. Франка, 24', 1, 4, false),
            ($3, 'Вечірня Кава', 'вул. Хрещатик, 15', 2, 5, true)`,
    [CAFE_ID.first, CAFE_ID.second, CAFE_ID.third],
  );
  // Вартість 4 замість 12: у тестах швидкість важливіша за стійкість до перебору
  for (const [user, role] of [
    [USER, 'USER'],
    [ADMIN, 'ADMIN'],
  ]) {
    await pool.query('INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3)', [
      user.email,
      await bcrypt.hash(user.password, 4),
      role,
    ]);
  }
}
