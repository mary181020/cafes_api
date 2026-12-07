import { z } from 'zod';

z.config(z.locales.uk());

/** Параметр шляху :id для кав'ярень (UUID) */
export const uuidParamSchema = z.object({
  id: z.uuid({ error: 'Некоректний ідентифікатор' }).transform((value) => value.toLowerCase()),
});

/** Параметр шляху :id для довідників (ціле число > 0) */
export const intIdParamSchema = z.object({
  id: z.coerce
    .number({ error: 'Некоректний ідентифікатор' })
    .int({ error: 'Некоректний ідентифікатор' })
    .positive({ error: 'Некоректний ідентифікатор' })
    .max(2_147_483_647, { error: 'Некоректний ідентифікатор' }),
});

/**
 * Query-параметр -> ціле число в межах [min, max].
 * Порожній рядок або undefined трактуємо як "параметр не задано".
 */
export function queryInt(min, max, message, defaultValue) {
  const number = z
    .number({ error: message })
    .int({ error: message })
    .min(min, { error: message })
    .max(max, { error: message });

  return z.preprocess(
    (value) => (value === undefined || String(value).trim() === '' ? undefined : Number(value)),
    defaultValue === undefined ? number.optional() : number.default(defaultValue),
  );
}
