import * as citiesService from '../services/cities.service.js';

export async function list(req, res) {
  res.json(await citiesService.list());
}
