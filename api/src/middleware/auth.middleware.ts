import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { SqliteDatabase } from "../db/database.js";
import { createStore, defaultStore, type DbStore } from "../db/store.js";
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

function isDbStore(value: DbStore | SqliteDatabase): value is DbStore {
  return typeof (value as DbStore).findUserById === "function";
}

export function createRequireAuth(
  storeOrDb: DbStore | SqliteDatabase = defaultStore,
) {
  const store = isDbStore(storeOrDb) ? storeOrDb : createStore(storeOrDb);

  return async function requireAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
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

    try {
      const row = await store.findUserById(decoded.sub);
      if (!row || row.accountStatus !== "active") {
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
    } catch (error) {
      next(error);
    }
  };
}

export function createOptionalAuth(
  storeOrDb: DbStore | SqliteDatabase = defaultStore,
) {
  const store = isDbStore(storeOrDb) ? storeOrDb : createStore(storeOrDb);

  return async function optionalAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : undefined;

    const token = cookieToken || bearerToken;
    if (!token) {
      next();
      return;
    }

    try {
      const decoded = jwt.verify(token, env.jwtAccessSecret) as {
        sub?: string;
      };
      if (decoded.sub) {
        const row = await store.findUserById(decoded.sub);
        if (row && row.accountStatus === "active") {
          req.user = {
            id: row.id,
            email: row.email,
            name: row.name,
          };
        }
      }
    } catch {
      // Ignore invalid/expired optional auth tokens; treat as guest.
    }
    next();
  };
}

export const requireAuth = createRequireAuth();
