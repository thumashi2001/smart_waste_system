// src/controllers/UserController.js
export function UserController({ userService }) {
  return {
    getMe: async (req, res, next) => {
      try {
        const me = await userService.getById(req.user.sub);
        res.json({
          // only the fields you want to expose
          name: me.name || "",
          email: me.email || "",
          phone: me.phone || "",
          address: me.address || "",
          city: me.city || "",
          postal: me.postal || "",
          avatarUrl: me.avatarUrl || "",
        });
      } catch (e) { next(e); }
    },

    updateMe: async (req, res, next) => {
      try {
        const patch = (({ name, phone, address, city, postal }) =>
          ({ name, phone, address, city, postal }))(req.body || {});
        const updated = await userService.update(req.user.sub, patch);
        res.json({
          name: updated.name || "",
          email: updated.email || "",
          phone: updated.phone || "",
          address: updated.address || "",
          city: updated.city || "",
          postal: updated.postal || "",
          avatarUrl: updated.avatarUrl || "",
        });
      } catch (e) { next(e); }
    },
  };
}
