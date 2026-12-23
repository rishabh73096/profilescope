import type { NextFunction, Request, Response } from "express";
import { sendError } from "../utils/api-response.js";

interface WindowBucket {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 60;
const buckets = new Map<string, WindowBucket>();

const AUTH_WINDOW_MS = 15 * 60_000;
const MAX_AUTH_REQUESTS_PER_WINDOW = 20;
const authBuckets = new Map<string, WindowBucket>();

export function authRateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const existing = authBuckets.get(clientIp);

  if (!existing || now > existing.resetAt) {
    authBuckets.set(clientIp, {
      count: 1,
      resetAt: now + AUTH_WINDOW_MS,
    });
    next();
    return;
  }

  existing.count += 1;
  if (existing.count > MAX_AUTH_REQUESTS_PER_WINDOW) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000),
    );
    res.setHeader("Retry-After", String(retryAfterSeconds));
    sendError(
      res,
      429,
      "AUTH_RATE_LIMIT_EXCEEDED",
      "Too many authentication attempts. Please wait before trying again.",
    );
    return;
  }

  next();
}

export function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const existing = buckets.get(clientIp);

  if (!existing || now > existing.resetAt) {
    buckets.set(clientIp, {
      count: 1,
      resetAt: now + WINDOW_MS,
    });
    next();
    return;
  }

  existing.count += 1;

  if (existing.count > MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000),
    );
    res.setHeader("Retry-After", String(retryAfterSeconds));
    sendError(
      res,
      429,
      "CLIENT_RATE_LIMIT_EXCEEDED",
      "Too many requests. Please slow down and try again shortly.",
    );
    return;
  }

  next();
}
