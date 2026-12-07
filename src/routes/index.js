import { Router } from 'express';
import cafesRoutes from './cafes.routes.js';
import citiesRoutes from './cities.routes.js';
import authRoutes from './auth.routes.js';

const router = Router();

router.use('/cafes', cafesRoutes);
router.use('/cities', citiesRoutes);
router.use('/auth', authRoutes);

export default router;
