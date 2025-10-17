/** Interface: IHasher */
export class IHasher {
  hash(_plain) { throw new Error('not implemented'); }
  compare(_plain, _hash) { throw new Error('not implemented'); }
}
