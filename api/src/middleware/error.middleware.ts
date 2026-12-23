import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { AppError, sendError } from "../utils/api-response.js";

export function notFoundMiddleware(_req: Request, res: Response): void {
  sendError(res, 404, "ROUTE_NOT_FOUND", "The requested endpoint was not found.");
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  void _next;
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      sendError(
        res,
        413,
        "LINKEDIN_PDF_TOO_LARGE",
        "Uploaded PDF exceeds the 5 MB file size limit.",
      );
      return;
    }
    sendError(res, 400, "UPLOAD_ERROR", err.message);
    return;
  }

  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  sendError(
    res,
    500,
    "INTERNAL_SERVER_ERROR",
    "An unexpected server error occurred.",
  );
}
