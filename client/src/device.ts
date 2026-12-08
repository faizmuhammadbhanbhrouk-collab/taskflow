/*  This browser/device's identity for the portal's single-device    */
/*  lock (the admin's "Bound to System"), shared by the student      */
/*  portal (App.tsx) and the Admin Portal's manual bind              */
/*  (AdminDashboard.tsx) so both always agree on "this system".      */
/*                                                                    */
/*  The id MUST stay the same across logout/login and across app     */
/*  reopenings on the same device/browser — otherwise a student who  */
/*  signs in, logs out and signs in again on their OWN device is    */
/*  refused as "bound to another device" (Faiz, 2026-12-08). A       */
/*  single localStorage entry was not enough for that: in some       */
/*  embedded webviews localStorage writes silently do not stick, so  */
/*  every sign-in generated a fresh random id and the second login   */
/*  never matched the id bound at the first. So the id is kept in    */
/*  three places at once and verified after writing:                 */
/*                                                                    */
/*  1. an in-memory cache for this page load — logout never clears   */
/*     it, so logout → login in the same session always reuses the   */
/*     exact id the account was bound with;                           */
/*  2. localStorage AND a long-lived cookie (either one surviving    */
/*     is enough to recover the same id on the next opening, and     */
/*     whichever is found re-heals the other);                        */
/*  3. if NEITHER durable store actually persists (write-then-read-  */
/*     back fails — storage fully blocked/ephemeral), a stable id    */
/*     derived from coarse, unchanging device/browser traits, so     */
/*     the same device produces the same id on every opening even    */
/*     with no storage at all.                                        */
/*                                                                    */
/*  Normal browsers keep the original random-UUID behaviour, so      */
/*  accounts already bound to a stored UUID keep signing in          */
/*  untouched. It identifies this browser honestly — it is not a     */
/*  hardware fingerprint.                                            */

const DEVICE_KEY = "stc-developers-device-id";

// Page-load cache: the first id this load resolves is the id every
// later sign-in in this load sends, whatever storage does.
let cachedDeviceId: string | null = null;

function readLocalStorage(): string | null {
  try {
    return window.localStorage.getItem(DEVICE_KEY);
  } catch {
    return null;
  }
}

function readCookie(): string | null {
  try {
    const prefix = `${DEVICE_KEY}=`;
    for (const part of document.cookie.split(";")) {
      const entry = part.trim();
      if (entry.startsWith(prefix)) {
        const value = decodeURIComponent(entry.slice(prefix.length));
        return value || null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

function readSessionStorage(): string | null {
  try {
    return window.sessionStorage.getItem(DEVICE_KEY);
  } catch {
    return null;
  }
}

/*  Write the id to every store and report whether a DURABLE store   */
/*  (localStorage or cookie) really kept it — sessionStorage alone   */
/*  does not count, it dies with the tab.                            */
function writeStored(id: string): boolean {
  try {
    window.localStorage.setItem(DEVICE_KEY, id);
  } catch {
    // storage blocked — the cookie / fingerprint paths still apply
  }
  try {
    // ~10 years; SameSite=Lax so it survives in the embedded frame
    // the portal is opened in.
    document.cookie =
      `${DEVICE_KEY}=${encodeURIComponent(id)}; Max-Age=315360000; ` +
      `Path=/; SameSite=Lax`;
  } catch {
    // cookies blocked — localStorage / fingerprint still apply
  }
  try {
    window.sessionStorage.setItem(DEVICE_KEY, id);
  } catch {
    // ignore — session copy is only a same-tab convenience
  }
  return readLocalStorage() === id || readCookie() === id;
}

function randomDeviceId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

/*  Stable fallback id for browsers where no durable storage         */
/*  persists: a hash of coarse traits that do not change between     */
/*  sign-ins on the same device/browser (platform, language,         */
/*  timezone, screen size either way round, colour depth, CPU        */
/*  cores, touch points). Deliberately no browser version numbers,   */
/*  so a browser update does not change the id and lock the          */
/*  student out.                                                     */
function fingerprintDeviceId(): string {
  const screenW = window.screen?.width ?? 0;
  const screenH = window.screen?.height ?? 0;
  const traits = [
    navigator.platform ?? "",
    navigator.language ?? "",
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? "",
    `${Math.min(screenW, screenH)}x${Math.max(screenW, screenH)}`,
    String(window.screen?.colorDepth ?? ""),
    String(navigator.hardwareConcurrency ?? ""),
    String(navigator.maxTouchPoints ?? ""),
  ].join("|");
  // cyrb53 — small, stable string hash (not cryptographic; this is
  // an identity label, not a secret).
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < traits.length; i++) {
    const ch = traits.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hash =
    (h2 >>> 0).toString(16).padStart(8, "0") +
    (h1 >>> 0).toString(16).padStart(8, "0");
  return `fp-${hash}`;
}

export function getDeviceId(): string {
  if (cachedDeviceId) return cachedDeviceId;
  // An id stored by an earlier sign-in (any store) wins, so accounts
  // already bound to it keep matching; writing it back re-heals
  // whichever store had lost it.
  const existing =
    readLocalStorage() ?? readCookie() ?? readSessionStorage();
  if (existing) {
    cachedDeviceId = existing;
    writeStored(existing);
    return cachedDeviceId;
  }
  const fresh = randomDeviceId();
  if (writeStored(fresh)) {
    cachedDeviceId = fresh;
    return cachedDeviceId;
  }
  // No durable storage persists in this browser: a random id would
  // be lost and the next sign-in would look like another device, so
  // use the stable trait-derived id instead.
  cachedDeviceId = fingerprintDeviceId();
  writeStored(cachedDeviceId);
  return cachedDeviceId;
}

/*  Human-readable name of this device for the admin's Device /       */
/*  System Lock column, e.g. "Chrome · Android" — coarse platform     */
/*  hints from the user agent only, nothing more precise.             */
export function getDeviceLabel(): string {
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Firefox\//.test(ua)
          ? "Firefox"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";
  const platform = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/.test(ua)
      ? "iOS"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(ua)
          ? "Mac"
          : /Linux/.test(ua)
            ? "Linux"
            : "Device";
  return `${browser} · ${platform}`;
}
