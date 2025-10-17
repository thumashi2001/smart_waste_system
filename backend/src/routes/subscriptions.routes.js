import { Router } from 'express';
import { validate } from '../middlewares/validate.js';

export function subscriptionRoutes(ctrl, requireAuthMw) {
  const r = Router();
  r.get('/me', requireAuthMw, ctrl.mine);
  r.put('/me', requireAuthMw, validate(ctrl.updateSchema), ctrl.updateMine);
  return r;
}
