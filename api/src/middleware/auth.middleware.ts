import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { db as defaultDb, type SqliteDatabase } from "../db/database.js";
import { AppError } from "../utils/api-response.js";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
  }
}

export const ACCESS_COOKIE_NAME = "ps_access_token";
export const REFRESH_COOKIE_NAME = "ps_refresh_token";

export function createRequireAuth(database: SqliteDatabase = defaultDb) {
  return function requireAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void {
    const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : undefined;

    const token = cookieToken || bearerToken;
    if (!token) {
      next(
        new AppError(
          401,
          "AUTH_REQUIRED",
          "Authentication is required to access this resource.",
        ),
      );
      return;
    }

    let decoded: { sub?: string; email?: string };
    try {
      decoded = jwt.verify(token, env.jwtAccessSecret) as {
        sub?: string;
        email?: string;
      };
    } catch (error) {
      const isExpired =
        error instanceof Error && error.name === "TokenExpiredError";
      next(
        new AppError(
          401,
          isExpired ? "AUTH_TOKEN_EXPIRED" : "AUTH_INVALID_TOKEN",
          isExpired
            ? "Your session has expired. Please sign in or refresh your session."
            : "Invalid authentication token.",
        ),
      );
      return;
    }

    if (!decoded.sub) {
      next(new AppError(401, "AUTH_INVALID_TOKEN", "Invalid token payload."));
      return;
    }

    const row = database
      .prepare(
        "SELECT id, email, name, account_status FROM users WHERE id = ?",
      )
      .get(decoded.sub) as
      | { id: string; email: string; name: string; account_status: string }
      | undefined;

    if (!row || row.account_status !== "active") {
      next(
        new AppError(
          401,
          "AUTH_USER_NOT_FOUND",
          "Authenticated account no longer exists or is inactive.",
        ),
      );
      return;
    }

    req.user = {
      id: row.id,
      email: row.email,
      name: row.name,
    };
    next();
  };
}

export const requireAuth = createRequireAuth();
