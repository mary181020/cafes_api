import { Router } from 'express';
import * as controller from '../controllers/cafes.controller.js';
import { validate } from '../middlewares/validate.js';
import { authenticate, requireRole } from '../middlewares/auth.js';
import { uuidParamSchema } from '../validators/common.js';
import {
  cafeCreateSchema,
  cafeFiltersSchema,
  cafeListQuerySchema,
  cafePatchSchema,
} from '../validators/cafe.schemas.js';

const router = Router();
const validId = validate(uuidParamSchema, 'params');

// GET — публічні; змінювати дані — лише з токеном; видаляти — лише ADMIN
router.get('/', validate(cafeListQuerySchema, 'query'), controller.list);
router.get('/count', validate(cafeFiltersSchema, 'query'), controller.count); // ← до /:id!
router.get('/:id', validId, controller.getById);
router.post('/', authenticate, validate(cafeCreateSchema), controller.create);
router.put('/:id', authenticate, validId, validate(cafeCreateSchema), controller.update);
router.patch('/:id', authenticate, validId, validate(cafePatchSchema), controller.update);
router.delete('/:id', authenticate, requireRole('ADMIN'), validId, controller.remove);

export default router;
