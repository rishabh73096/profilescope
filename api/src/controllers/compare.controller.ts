import type { NextFunction, Request, Response } from "express";
import { compareService } from "../services/compare.service.js";
import { sendSuccess } from "../utils/api-response.js";

export async function compareProfiles(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await compareService.compareProfiles(req.body);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}
