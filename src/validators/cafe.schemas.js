import { z } from 'zod';
import { queryInt } from './common.js';

export const CAFE_SORT_FIELDS = ['name', 'rating', 'cityName', 'createdAt'];

const required = (message) => ({
  error: (issue) => (issue.input === undefined ? "Обов'язкове поле" : message),
});

const nullableDescription = z
  .string({ error: 'Опис має бути рядком' })
  .trim()
  .max(2000, { error: 'Максимум 2000 символів' })
  .nullable()
  .transform((value) => value || null);

const nullableWebsiteUrl = z
  .url({ protocol: /^https?$/, error: 'Посилання має починатися з http:// або https://' })
  .max(500, { error: 'Максимум 500 символів' })
  .nullable()
  .transform((value) => value || null);

// Тіло кав'ярні для POST і PUT (повний ресурс)
export const cafeCreateSchema = z
  .object({
    name: z
      .string(required('Назва має бути рядком'))
      .trim()
      .min(1, { error: "Назва обов'язкова" })
      .max(200, { error: 'Максимум 200 символів' }),
    description: nullableDescription.default(null),
    address: z
      .string(required('Адреса має бути рядком'))
      .trim()
      .min(1, { error: "Адреса обов'язкова" })
      .max(255, { error: 'Максимум 255 символів' }),
    cityId: z
      .number(required('Потрібен id міста'))
      .int({ error: 'Потрібен id міста' })
      .positive({ error: 'Потрібен id міста' }),
    rating: z
      .number({ error: 'Оцінка — ціле число від 1 до 5' })
      .int({ error: 'Оцінка — ціле число від 1 до 5' })
      .min(1, { error: 'Оцінка — ціле число від 1 до 5' })
      .max(5, { error: 'Оцінка — ціле число від 1 до 5' })
      .nullable()
      .default(null),
    hasSeating: z.boolean({ error: 'Очікується true або false' }).default(true),
    websiteUrl: nullableWebsiteUrl.default(null),
    featureIds: z
      .array(
        z
          .number({ error: 'Кожен id особливості має бути цілим числом' })
          .int({ error: 'Кожен id особливості має бути цілим числом' })
          .positive({ error: 'Кожен id особливості має бути додатним числом' }),
        { error: 'featureIds має бути масивом чисел' },
      )
      .default([]),
  })
  .strict();

// PATCH: усі поля необов'язкові (без дефолтів, щоб не перезаписати існуючі значення)
export const cafePatchSchema = z
  .object({
    name: cafeCreateSchema.shape.name,
    description: nullableDescription,
    address: cafeCreateSchema.shape.address,
    cityId: cafeCreateSchema.shape.cityId,
    rating: z
      .number({ error: 'Оцінка — ціле число від 1 до 5' })
      .int({ error: 'Оцінка — ціле число від 1 до 5' })
      .min(1, { error: 'Оцінка — ціле число від 1 до 5' })
      .max(5, { error: 'Оцінка — ціле число від 1 до 5' })
      .nullable(),
    hasSeating: z.boolean({ error: 'Очікується true або false' }),
    websiteUrl: nullableWebsiteUrl,
    featureIds: z.array(
      z
        .number({ error: 'Кожен id особливості має бути цілим числом' })
        .int({ error: 'Кожен id особливості має бути цілим числом' })
        .positive({ error: 'Кожен id особливості має бути додатним числом' }),
      { error: 'featureIds має бути масивом чисел' },
    ),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'Потрібно передати хоча б одне поле для оновлення',
    path: ['body'],
  });

const filtersShape = {
  search: z.string().trim().max(100, { error: 'Максимум 100 символів' }).optional(),
  cityId: queryInt(1, 2_147_483_647, 'Ціле число > 0'),
  hasSeating: z
    .enum(['true', 'false'], { error: 'Очікується true або false' })
    .transform((value) => value === 'true')
    .optional(),
  ratingMin: queryInt(1, 5, 'Оцінка від 1 до 5'),
};

export const cafeFiltersSchema = z.object(filtersShape);

export const cafeListQuerySchema = z.object({
  ...filtersShape,
  sort: z
    .enum(CAFE_SORT_FIELDS, { error: `Сортування: ${CAFE_SORT_FIELDS.join(', ')}` })
    .default('name'),
  order: z.enum(['asc', 'desc'], { error: 'Напрямок: asc або desc' }).default('asc'),
  limit: queryInt(1, 100, 'Ціле число від 1 до 100', 20),
  offset: queryInt(0, 1_000_000, 'Ціле число >= 0', 0),
});
