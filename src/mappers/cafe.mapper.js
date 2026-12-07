// Перетворює рядок з БД (snake_case + поля з JOIN на cities) у формат відповіді API (camelCase)
export function toCafeResponse(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    address: row.address,
    city: {
      id: row.city_id,
      name: row.city_name,
      region: row.city_region,
    },
    rating: row.rating,
    hasSeating: row.has_seating,
    websiteUrl: row.website_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
