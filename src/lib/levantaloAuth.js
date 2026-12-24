const FLAG = "levantalo_access";
const PW_KEY = "levantalo_pw";

export const LEVANTALO_PASSWORD = "Levantalo2026";
export const LEVANTALO_NAME = "عيادات ليفنتالو";
// Stable key stored on Appointment.clinic for this clinic template (re-branding keeps the key).
export const LEVANTALO_CLINIC_KEY = "levantalo";
// Old bookings stored the clinic name instead of the key.
export const LEVANTALO_LEGACY_CLINIC = LEVANTALO_NAME;

export function isLevantaloUnlocked() {
  try {
    return localStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}

export function unlockLevantalo(password) {
  const ok = password.trim() === LEVANTALO_PASSWORD;
  if (ok) {
    try {
      localStorage.setItem(FLAG, "1");
      sessionStorage.setItem(PW_KEY, LEVANTALO_PASSWORD);
    } catch {
      /* storage unavailable */
    }
  }
  return ok;
}

export function lockLevantalo() {
  try {
    localStorage.removeItem(FLAG);
    sessionStorage.removeItem(PW_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function levantaloPassword() {
  if (!isLevantaloUnlocked()) return "";
  try {
    return sessionStorage.getItem(PW_KEY) || LEVANTALO_PASSWORD;
  } catch {
    return LEVANTALO_PASSWORD;
  }
}