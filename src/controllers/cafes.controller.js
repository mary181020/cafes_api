// Контролер — тонкий шар: читає req, викликає сервіс, формує res. Жодної бізнес-логіки й SQL.
import * as cafesService from '../services/cafes.service.js';

export async function list(req, res) {
  const { data, total } = await cafesService.list(req.validatedQuery);
  res.set('X-Total-Count', String(total));
  res.json(data); // Завдання №4: список — масив, кількість — у заголовку й на /count
}

export async function count(req, res) {
  res.json({ total: await cafesService.count(req.validatedQuery) });
}

export async function getById(req, res) {
  res.json(await cafesService.getById(req.validatedParams.id));
}

export async function create(req, res) {
  const cafe = await cafesService.create(req.validatedBody);
  res.status(201).location(`${req.baseUrl}/${cafe.id}`).json(cafe);
}

// PUT і PATCH: 204 No Content — тіло не потрібне
export async function update(req, res) {
  await cafesService.update(req.validatedParams.id, req.validatedBody);
  res.status(204).end();
}

export async function remove(req, res) {
  await cafesService.remove(req.validatedParams.id);
  res.status(204).end();
}
