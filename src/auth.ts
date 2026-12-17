import { portals, type RoleId } from "./data/portals";

/**
 * Front-end only sign-in for the demo portals. This app has no backend, so
 * the session lives in the browser and nothing here protects real data.
 * Swap `validateCredentials` for a call to your server when you have one.
 */
export const DEMO_MODE = true;

export type Session = { role: RoleId; userId: string };

const KEY = "vp-session";

function store(kind: "session" | "local"): Storage | null {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function getSession(): Session | null {
  for (const kind of ["session", "local"] as const) {
    try {
      const raw = store(kind)?.getItem(KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<Session>;
      if (parsed.role && parsed.role in portals && typeof parsed.userId === "string") {
        return { role: parsed.role, userId: parsed.userId };
      }
    } catch {
      /* ignore corrupt or blocked storage */
    }
  }
  return null;
}

export function signIn(role: RoleId, userId: string, remember: boolean) {
  signOut();
  try {
    store(remember ? "local" : "session")?.setItem(KEY, JSON.stringify({ role, userId }));
  } catch {
    /* ignore */
  }
}

export function signOut() {
  for (const kind of ["session", "local"] as const) {
    try {
      store(kind)?.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }
}

/** Staff portals that offer "Switch to student view" may open the student portal too. */
export function canAccess(role: RoleId): boolean {
  const s = getSession();
  if (!s) return false;
  return s.role === role || (role === "student" && Boolean(portals[s.role].switchToStudent));
}

/** Returns an error message, or null when the credentials are accepted. */
export function validateCredentials(userId: string, password: string, idLabel: string): string | null {
  if (!userId.trim()) return `Enter your ${idLabel.toLowerCase()}.`;
  if (password.length < 6) return "Password must be at least 6 characters.";
  return null;
}
