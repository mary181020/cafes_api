import * as citiesRepository from '../repositories/cities.repository.js';
import { toCityResponse } from '../mappers/city.mapper.js';

export async function list() {
  const rows = await citiesRepository.findAll();
  return rows.map(toCityResponse);
}
