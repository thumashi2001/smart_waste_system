export const validate =
  (schema) =>
  (req, _res, next) => {
    const data = { body: req.body, query: req.query, params: req.params };
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const msg = parsed.error.errors.map(e => e.message).join(', ');
      return next(Object.assign(new Error(msg), { status: 400 }));
    }
    // attach parsed data if you want: req.valid = parsed.data;
    next();
  };
