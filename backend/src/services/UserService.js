export class UserService {
  constructor({ users }) { this.users = users; }

  async getMe(userId) { return this.users.findById(userId); }

  async updateMe(userId, patch) {
    // (Optional) sanitize allowed fields here
    return this.users.updateById(userId, patch);
  }
}
