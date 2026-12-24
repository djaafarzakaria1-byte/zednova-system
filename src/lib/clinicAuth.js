const FLAG = "zed_clinic_access";
const PW_KEY = "zed_clinic_pw";
export const CLINIC_PASSWORD = "Zed2026Clinics";

export function isUnlocked() {
  try {
    return localStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}

export function unlock(password) {
  const ok = password.trim() === CLINIC_PASSWORD;
  if (ok) {
    try {
      localStorage.setItem(FLAG, "1");
      sessionStorage.setItem(PW_KEY, CLINIC_PASSWORD);
    } catch {
      /* storage unavailable */
    }
  }
  return ok;
}

export function lock() {
  try {
    localStorage.removeItem(FLAG);
    sessionStorage.removeItem(PW_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function clinicPassword() {
  if (!isUnlocked()) return "";
  try {
    return sessionStorage.getItem(PW_KEY) || CLINIC_PASSWORD;
  } catch {
    return CLINIC_PASSWORD;
  }
}