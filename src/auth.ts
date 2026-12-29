import { portals, type RoleId } from "./data/portals";
import {
  apiFetch,
  clearStoredSession,
  getAuthToken,
  readStoredSession,
  writeStoredSession,
  type SessionUser,
} from "./lib/api";

/**
 * MongoDB + JWT authentication client.
 * Credentials are verified by the Express API against bcrypt-hashed passwords in MongoDB.
 */
export const DEMO_MODE = false;

export type Session = SessionUser;

export function getSession(): Session | null {
  return readStoredSession()?.user ?? null;
}

export function getToken(): string | null {
  return getAuthToken();
}

export async function loginWithServer(
  role: RoleId,
  userId: string,
  password: string,
  remember: boolean,
): Promise<Session> {
  const res = await apiFetch<{ token: string; user: SessionUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ role, userId: userId.trim(), password }),
  });
  writeStoredSession({ token: res.token, user: res.user }, remember);
  window.dispatchEvent(new Event("vp-auth-change"));
  return res.user;
}

export function signOut() {
  clearStoredSession();
  window.dispatchEvent(new Event("vp-auth-change"));
}

/** Staff portals that offer "Switch to student view" may open the student portal too. */
export function canAccess(role: RoleId): boolean {
  const s = getSession();
  if (!s) return false;
  return s.role === role || (role === "student" && Boolean(portals[s.role].switchToStudent));
}

/** Client-side basic input validation before submitting to the server. */
export function validateCredentials(userId: string, password: string, idLabel: string): string | null {
  if (!userId.trim()) return `Enter your ${idLabel.toLowerCase()}.`;
  if (!password) return "Enter your password.";
  return null;
}
