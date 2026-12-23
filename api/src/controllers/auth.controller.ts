import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from "../middleware/auth.middleware.js";
import { authService } from "../services/auth.service.js";
import { persistenceService } from "../services/persistence.service.js";
import { sendSuccess } from "../utils/api-response.js";

function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
): void {
  const isProd = env.nodeEnv === "production";
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    maxAge: env.accessTokenTtlSeconds * 1000,
    path: "/",
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    maxAge: env.refreshTokenTtlSeconds * 1000,
    path: "/",
  });
}

function clearAuthCookies(res: Response): void {
  const isProd = env.nodeEnv === "production";
  const opts = {
    httpOnly: true,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    secure: isProd,
    path: "/",
  };
  res.clearCookie(ACCESS_COOKIE_NAME, opts);
  res.clearCookie(REFRESH_COOKIE_NAME, opts);
}

export async function registerUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await authService.register(req.body);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user }, 201);
  } catch (error) {
    next(error);
  }
}

export async function loginUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await authService.login(req.body);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user });
  } catch (error) {
    next(error);
  }
}

export async function logoutUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
      | string
      | undefined;
    await authService.logout(refreshToken);
    clearAuthCookies(res);
    sendSuccess(res, { loggedOut: true });
  } catch (error) {
    next(error);
  }
}

export async function logoutAllSessions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await authService.logoutAll(req.user!.id);
    clearAuthCookies(res);
    sendSuccess(res, { loggedOutAll: true });
  } catch (error) {
    next(error);
  }
}

export async function refreshUserSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
      | string
      | undefined;
    const result = await authService.refreshSession(refreshToken);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await authService.requestPasswordReset(req.body);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await authService.resetPassword(req.body);
    sendSuccess(res, { reset: true });
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await authService.getUserById(req.user!.id);
    sendSuccess(res, { user });
  } catch (error) {
    next(error);
  }
}

export async function updateMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await authService.updateProfile(req.user!.id, req.body);
    sendSuccess(res, { user });
  } catch (error) {
    next(error);
  }
}

export async function changeMyPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await authService.changePassword(req.user!.id, req.body);
    sendSuccess(res, { updated: true });
  } catch (error) {
    next(error);
  }
}

export async function deleteMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await authService.deleteAccount(req.user!.id);
    clearAuthCookies(res);
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}

export async function getMyActivity(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const items = await persistenceService.listUserActivity(req.user!.id);
    sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}
