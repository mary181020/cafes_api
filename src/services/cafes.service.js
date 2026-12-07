// Сервіс кав'ярень: бізнес-правила. НЕ знає про HTTP (жодних req, res, статусів).
import * as cafesRepository from '../repositories/cafes.repository.js';
import * as citiesRepository from '../repositories/cities.repository.js';
import { ConflictError, NotFoundError, ValidationError } from '../errors/index.js';
import { toCafeResponse } from '../mappers/cafe.mapper.js';

export async function list(query) {
  const { sort, order, limit, offset, ...filters } = query;

  // Сторінка даних і загальна кількість — два незалежні запити, виконуємо паралельно
  const [rows, total] = await Promise.all([
    cafesRepository.findAll({ filters, sort, order, limit, offset }),
    cafesRepository.count(filters),
  ]);

  return { data: rows.map(toCafeResponse), total, limit, offset };
}

export async function count(filters) {
  return cafesRepository.count(filters);
}

export async function getById(id) {
  const cafe = await cafesRepository.findById(id);
  if (!cafe) throw new NotFoundError("Кав'ярня");
  return toCafeResponse(cafe);
}

// Правило: назва кав'ярні унікальна (без урахування регістру)
async function ensureNameIsFree(name, exceptId = null) {
  const existing = await cafesRepository.findByName(name);
  if (existing && existing.id !== exceptId) {
    throw new ConflictError(`Кав'ярня «${existing.name}» уже існує в базі`);
  }
}

// Правило: місто, на яке посилається кав'ярня, має існувати
async function ensureCityExists(cityId) {
  if (cityId !== undefined && !(await citiesRepository.findById(cityId))) {
    throw new ValidationError([{ field: 'cityId', message: `Міста з id ${cityId} не існує` }]);
  }
}

export async function create(data) {
  await ensureNameIsFree(data.name);
  await ensureCityExists(data.cityId);
  return toCafeResponse(await cafesRepository.create(data));
}

/** І PUT (усі поля), і PATCH (лише передані) — різницю забезпечує схема валідації */
export async function update(id, data) {
  const existing = await cafesRepository.findById(id);
  if (!existing) throw new NotFoundError("Кав'ярня");

  if (data.name !== undefined) await ensureNameIsFree(data.name, id);
  await ensureCityExists(data.cityId);

  await cafesRepository.update(id, data);
}

export async function remove(id) {
  const deleted = await cafesRepository.remove(id);
  if (!deleted) throw new NotFoundError("Кав'ярня");
}
