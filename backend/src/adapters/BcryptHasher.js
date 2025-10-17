import bcrypt from 'bcryptjs';
import { IHasher } from '../core/ports/IHasher.js';

export class BcryptHasher extends IHasher {
  async hash(plain) {
    // bcryptjs hashSync used in async context for simplicity
    return bcrypt.hashSync(plain, 10);
  }

  async compare(plain, hash) {
    return bcrypt.compareSync(plain, hash);
  }
}