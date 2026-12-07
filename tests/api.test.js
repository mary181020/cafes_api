// Інтеграційні тести API: справжній Express-застосунок + справжня тестова база.
// Запуск: npm test (потрібні запущений Docker і база cafes_test).
import { after, before, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { ADMIN, CAFE_ID, CITY_ID, USER, migrate, resetData } from './helpers.js';

const api = '/api/v1';
const newCafe = {
  name: 'Ранкова Пінка',
  address: 'вул. Дорошенка, 8',
  cityId: CITY_ID.lviv,
  hasSeating: true,
};

async function tokenFor(credentials) {
  const response = await request(app).post(`${api}/auth/sign-in`).send(credentials).expect(200);
  return response.body.token;
}

before(migrate);
beforeEach(resetData);
after(closePool);

describe('GET /cafes', () => {
  test('повертає масив і загальну кількість у X-Total-Count', async () => {
    const response = await request(app).get(`${api}/cafes`).expect(200);
    assert.equal(response.body.length, 3);
    assert.equal(response.headers['x-total-count'], '3');
    assert.equal(response.body[0].city.name, 'Київ');
  });

  test('пошук без урахування регістру + фільтр + сортування', async () => {
    const response = await request(app)
      .get(`${api}/cafes?search=кав&hasSeating=true&sort=name&order=desc`)
      .expect(200);
    assert.deepEqual(
      response.body.map((cafe) => cafe.name),
      ['Кава на Ринку', 'Вечірня Кава'],
    );
  });

  test('пагінація: limit і offset', async () => {
    const response = await request(app).get(`${api}/cafes?sort=name&limit=1&offset=1`).expect(200);
    assert.equal(response.body.length, 1);
    assert.equal(response.headers['x-total-count'], '3');
  });

  test('некоректні query-параметри → 400 з переліком полів', async () => {
    const response = await request(app)
      .get(`${api}/cafes?limit=1000&sort=password_hash`)
      .expect(400);
    const fields = response.body.errors.map((error) => error.field).sort();
    assert.deepEqual(fields, ['limit', 'sort']);
  });

  test('/cafes/count враховує фільтри', async () => {
    const response = await request(app).get(`${api}/cafes/count?cityId=2`).expect(200);
    assert.deepEqual(response.body, { total: 1 });
  });
});

describe('GET /cafes/:id', () => {
  test('існуючий → 200, неіснуючий → 404, не UUID → 400', async () => {
    await request(app).get(`${api}/cafes/${CAFE_ID.first}`).expect(200);
    await request(app).get(`${api}/cafes/00000000-0000-4000-8000-000000000099`).expect(404);
    await request(app).get(`${api}/cafes/abc`).expect(400);
  });
});

describe('POST /cafes', () => {
  test('без токена → 401', async () => {
    await request(app).post(`${api}/cafes`).send(newCafe).expect(401);
  });

  test('USER створює → 201 + Location', async () => {
    const token = await tokenFor(USER);
    const response = await request(app)
      .post(`${api}/cafes`)
      .set('Authorization', `Bearer ${token}`)
      .send(newCafe)
      .expect(201);
    assert.equal(response.headers.location, `${api}/cafes/${response.body.id}`);
  });

  test('дублікат назви (без урахування регістру) → 409', async () => {
    const token = await tokenFor(USER);
    await request(app)
      .post(`${api}/cafes`)
      .set('Authorization', `Bearer ${token}`)
      .send({ ...newCafe, name: 'КАВА НА РИНКУ' })
      .expect(409);
  });

  test('невідоме поле й неіснуюче місто → 400', async () => {
    const token = await tokenFor(USER);
    const unknown = await request(app)
      .post(`${api}/cafes`)
      .set('Authorization', `Bearer ${token}`)
      .send({ ...newCafe, id: 'hack' })
      .expect(400);
    assert.equal(unknown.body.errors[0].field, 'id');

    const noCity = await request(app)
      .post(`${api}/cafes`)
      .set('Authorization', `Bearer ${token}`)
      .send({ ...newCafe, cityId: 999 })
      .expect(400);
    assert.equal(noCity.body.errors[0].field, 'cityId');
  });

  test('битий JSON → 400 у загальному форматі, без стеку', async () => {
    const response = await request(app)
      .post(`${api}/cafes`)
      .set('Content-Type', 'application/json')
      .send('{ "name": ')
      .expect(400);
    assert.equal(response.body.message, 'Некоректний JSON у тілі запиту');
    assert.equal(response.body.stack, undefined);
  });
});

describe('PUT, PATCH, DELETE /cafes/:id', () => {
  test('PATCH змінює лише передані поля → 204', async () => {
    const token = await tokenFor(USER);
    await request(app)
      .patch(`${api}/cafes/${CAFE_ID.second}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 2 })
      .expect(204);
    const { body } = await request(app).get(`${api}/cafes/${CAFE_ID.second}`);
    assert.equal(body.rating, 2);
  });

  test('PUT замінює ресурс повністю', async () => {
    const token = await tokenFor(USER);
    await request(app)
      .put(`${api}/cafes/${CAFE_ID.first}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ ...newCafe, name: 'Кава на Ринку (оновлена)' })
      .expect(204);
  });

  test('DELETE: USER → 403, ADMIN → 204, повторно → 404', async () => {
    const userToken = await tokenFor(USER);
    const adminToken = await tokenFor(ADMIN);
    const url = `${api}/cafes/${CAFE_ID.third}`;
    await request(app).delete(url).set('Authorization', `Bearer ${userToken}`).expect(403);
    await request(app).delete(url).set('Authorization', `Bearer ${adminToken}`).expect(204);
    await request(app).delete(url).set('Authorization', `Bearer ${adminToken}`).expect(404);
  });
});

describe('Автентифікація та службові маршрути', () => {
  test('реєстрація: роль завжди USER, пароль не повертається', async () => {
    const response = await request(app)
      .post(`${api}/auth/sign-up`)
      .send({ email: 'New@Test.ua', password: 'NewPass123' })
      .expect(201);
    assert.equal(response.body.user.role, 'USER');
    assert.equal(response.body.user.passwordHash, undefined);
  });

  test('неправильний пароль і неіснуюча пошта → однакова відповідь 401', async () => {
    const wrongPassword = await request(app)
      .post(`${api}/auth/sign-in`)
      .send({ ...USER, password: 'wrong-password' })
      .expect(401);
    const noUser = await request(app)
      .post(`${api}/auth/sign-in`)
      .send({ email: 'nobody@test.ua', password: 'whatever1' })
      .expect(401);
    assert.equal(wrongPassword.body.message, noUser.body.message);
  });

  test('/health → 200, невідомий маршрут → 404 JSON', async () => {
    const health = await request(app).get('/health').expect(200);
    assert.equal(health.body.database, 'up');
    const missing = await request(app).get(`${api}/nope`).expect(404);
    assert.equal(missing.body.path, `${api}/nope`);
  });
});
