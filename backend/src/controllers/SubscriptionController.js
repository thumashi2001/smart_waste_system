import { z } from 'zod';

const updateSchema = z.object({
  body: z.object({
    plan: z.string().optional(),
    status: z.string().optional(),
    nextBilling: z.string().optional(), // ISO string
    amount: z.number().optional(),
  }),
});

export function SubscriptionController({ subscriptionService }) {
  return {
    updateSchema,
    mine: async (req, res, next) => {
      try { res.json(await subscriptionService.getMine(req.userId)); }
      catch (e) { next(e); }
    },
    updateMine: async (req, res, next) => {
      try { res.json(await subscriptionService.updateMine(req.userId, req.body)); }
      catch (e) { next(e); }
    },
  };
}
