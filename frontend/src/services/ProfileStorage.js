// frontend/src/services/ProfileStorage.js

/** Build stable, safe storage keys for a given user */
export function storageKeys(userKeyRaw) {
  const userKey = (userKeyRaw || "anon").toString().trim().replace(/\W+/g, "_");
  return {
    profile: `sw_profile_${userKey}`,
    sub: `sw_subscription_${userKey}`,
  };
}

/** Clear ONLY the current user's profile/subscription keys */
export function clearProfileForUser(userKeyRaw) {
  const { profile, sub } = storageKeys(userKeyRaw);
  try { localStorage.removeItem(profile); } catch {}
  try { localStorage.removeItem(sub); } catch {}
}