export function toCityResponse(row) {
  return {
    id: row.id,
    name: row.name,
    region: row.region,
    cafeCount: row.cafe_count,
    createdAt: row.created_at,
  };
}
