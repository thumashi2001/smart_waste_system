import bcrypt from "bcryptjs";

export class AuthService {
  constructor({ users, tokens }) {
    this.users = users;
    this.tokens = tokens;
  }

  async register({ fullName, email, password }) {
    const existing = await this.users.findByEmail(email);
    if (existing) {
      const e = new Error("Email is already in use");
      e.status = 409;
      throw e;
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const created = await this.users.create({
      name: fullName,
      email,
      passwordHash,
    });

    const token = this.tokens.sign({ sub: created._id?.toString() ?? created.id, email: created.email });
    return {
      token,
      user: {
        id: created._id?.toString() ?? created.id,
        name: created.name,
        email: created.email,
        avatarUrl: created.avatarUrl || null,
      },
    };
  }

  async login({ email, password }) {
    const user = await this.users.findByEmail(email);
    if (!user) {
      const e = new Error("Invalid email or password");
      e.status = 401;
      throw e;
    }

    const ok = bcrypt.compareSync(password, user.passwordHash);
    if (!ok) {
      const e = new Error("Invalid email or password");
      e.status = 401;
      throw e;
    }

    const token = this.tokens.sign({ sub: user._id?.toString() ?? user.id, email: user.email });
    return {
      token,
      user: {
        id: user._id?.toString() ?? user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl || null,
      },
    };
  }

  async me(userId) {
    const u = await this.users.findById(userId);
    if (!u) {
      const e = new Error("Not found");
      e.status = 404;
      throw e;
    }
    return { id: u._id?.toString() ?? u.id, name: u.name, email: u.email, avatarUrl: u.avatarUrl || null };
  }

  async changePassword({ userId, currentPassword, newPassword }) {
    const user = await this.users.findById(userId);
    if (!user) {
      const e = new Error("Not found");
      e.status = 404;
      throw e;
    }

    const ok = bcrypt.compareSync(currentPassword, user.passwordHash);
    if (!ok) {
      const e = new Error("Current password is incorrect");
      e.status = 401;
      throw e;
    }

    const newHash = bcrypt.hashSync(newPassword, 10);
    await this.users.updatePassword(user._id?.toString() ?? user.id, newHash);

    // Optionally rotate token so stolen old cookies stop working:
    const token = this.tokens.sign({ sub: user._id?.toString() ?? user.id, email: user.email });
    return { token };
  }
}