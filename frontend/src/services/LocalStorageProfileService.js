// frontend/src/services/LocalStorageProfileService.js
import { storageKeys } from "./ProfileStorage.js";

const EMPTY_PROFILE = Object.freeze({
  name: "", email: "", phone: "", address: "", city: "", postal: "",
});
const EMPTY_SUB = Object.freeze({
  plan: "Free", status: "Active", nextBilling: "", amount: 0,
});

export default class LocalStorageProfileService {
  #kProfile; #kSub;

  constructor({ userKey, seed = {} } = {}) {
    const { profile, sub } = storageKeys(userKey);
    this.#kProfile = profile;
    this.#kSub = sub;

    // Seed once per user
    if (!localStorage.getItem(this.#kProfile)) {
      const initial = { ...EMPTY_PROFILE, name: seed.name || "", email: seed.email || "" };
      localStorage.setItem(this.#kProfile, JSON.stringify(initial));
    }
    if (!localStorage.getItem(this.#kSub)) {
      localStorage.setItem(this.#kSub, JSON.stringify(EMPTY_SUB));
    }
  }

  async getProfile() {
    try {
      const raw = localStorage.getItem(this.#kProfile);
      const parsed = raw ? JSON.parse(raw) : {};
      return { ...EMPTY_PROFILE, ...parsed };
    } catch {
      return { ...EMPTY_PROFILE };
    }
  }

  async updateProfile(patch) {
    const cur = await this.getProfile();
    const next = { ...cur, ...patch };
    localStorage.setItem(this.#kProfile, JSON.stringify(next));
    return next;
  }

  async getSubscription() {
    try {
      const raw = localStorage.getItem(this.#kSub);
      const parsed = raw ? JSON.parse(raw) : {};
      return { ...EMPTY_SUB, ...parsed, amount: Number(parsed?.amount ?? EMPTY_SUB.amount) };
    } catch {
      return { ...EMPTY_SUB };
    }
  }

  async updateSubscription(patch) {
    const cur = await this.getSubscription();
    const next = { ...cur, ...patch, amount: Number(patch?.amount ?? cur.amount ?? 0) };
    localStorage.setItem(this.#kSub, JSON.stringify(next));
    return next;
  }
}