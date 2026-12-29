import type { RoleId } from "../data/portals";

export const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export type SessionUser = {
  userId: string;
  role: RoleId;
  name: string;
  initials: string;
  studentId?: string;
  department?: string;
};

export type StoredSession = {
  token: string;
  user: SessionUser;
};

export const SESSION_KEY = "vp-session";

function store(kind: "session" | "local"): Storage | null {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function readStoredSession(): StoredSession | null {
  for (const kind of ["session", "local"] as const) {
    try {
      const raw = store(kind)?.getItem(SESSION_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      if (parsed.token && parsed.user?.role && parsed.user?.userId) {
        return { token: parsed.token, user: parsed.user };
      }
    } catch {
      /* ignore corrupt or blocked storage */
    }
  }
  return null;
}

export function clearStoredSession(): void {
  for (const kind of ["session", "local"] as const) {
    try {
      store(kind)?.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }
}

export function writeStoredSession(session: StoredSession, remember: boolean): void {
  clearStoredSession();
  try {
    store(remember ? "local" : "session")?.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
}

export function getAuthToken(): string | null {
  return readStoredSession()?.token ?? null;
}

export function getFileDownloadUrl(gridFsId: string): string {
  const token = getAuthToken();
  const base = apiUrl(`/api/files/${encodeURIComponent(gridFsId)}/download`);
  return token ? `${base}?token=${encodeURIComponent(token)}` : base;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    res = await fetch(apiUrl(path), { ...options, headers });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Make sure the backend API is running (npm run dev:server).",
      0,
    );
  }

  if (res.status === 401 && !path.startsWith("/api/auth/login")) {
    clearStoredSession();
  }

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json().catch(() => null)
    : null;

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && "error" in data && String((data as { error: unknown }).error)) ||
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return data as T;
}
