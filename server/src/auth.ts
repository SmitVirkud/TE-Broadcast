import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { RoleId } from "./models.js";

const rawSecret = process.env.JWT_SECRET;
if (!rawSecret && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET environment variable must be set in production.");
}
const JWT_SECRET = rawSecret || "dev-only-te-broadcast-secret-change-me";

export type AuthUser = {
  userId: string;
  role: RoleId;
  name: string;
  initials: string;
  studentId?: string;
  department?: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(user: AuthUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as Partial<AuthUser>;
    if (!decoded.userId || !decoded.role || !decoded.name || !decoded.initials) {
      return null;
    }
    return {
      userId: decoded.userId,
      role: decoded.role,
      name: decoded.name,
      initials: decoded.initials,
      studentId: decoded.studentId || "",
      department: decoded.department || "",
    };
  } catch {
    return null;
  }
}

function extractToken(req: Request, allowQueryToken = false): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  if (allowQueryToken && typeof req.query.token === "string" && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return null;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req, false);
  const user = token ? verifyToken(token) : null;
  if (!user) {
    res.status(401).json({ error: "Authentication required. Please sign in again." });
    return;
  }
  req.user = user;
  next();
}

export function requireAuthWithQuery(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req, true);
  const user = token ? verifyToken(token) : null;
  if (!user) {
    res.status(401).json({ error: "Authentication required. Please sign in again." });
    return;
  }
  req.user = user;
  next();
}

export function requireRoles(...allowed: RoleId[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }
    if (!allowed.includes(req.user.role)) {
      res.status(403).json({ error: "You do not have permission for this action." });
      return;
    }
    next();
  };
}
