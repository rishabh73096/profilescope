import type { NextFunction, Request, Response } from "express";
import {
  buildSafePdfFilename,
  pdfReportService,
} from "../services/pdf-report.service.js";
import { unifiedReportService } from "../services/unified-report.service.js";
import { AppError, sendSuccess } from "../utils/api-response.js";
import { profileIdParamSchema } from "../validators/report.validator.js";

export function buildUnifiedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const report = unifiedReportService.buildReport(req.body);
    sendSuccess(res, report);
  } catch (error) {
    next(error);
  }
}

export function getUnifiedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const parsed = profileIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new AppError(
        400,
        "INVALID_PROFILE_ID",
        parsed.error.issues[0]?.message ?? "Invalid profile ID.",
      );
    }

    const report = unifiedReportService.getReportById(parsed.data.profileId);
    sendSuccess(res, report);
  } catch (error) {
    next(error);
  }
}

export async function exportUnifiedReportPdf(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = profileIdParamSchema.safeParse(req.params);
    if (!parsed.success) {
      throw new AppError(
        400,
        "INVALID_PROFILE_ID",
        parsed.error.issues[0]?.message ?? "Invalid profile ID.",
      );
    }

    const report = unifiedReportService.getReportById(parsed.data.profileId);
    const pdfBuffer = await pdfReportService.generateReportPdfBuffer(report);
    const filename = buildSafePdfFilename(report);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`,
    );
    res.setHeader("Content-Length", String(pdfBuffer.length));
    res.status(200).send(pdfBuffer);
  } catch (error) {
    next(error);
  }
}
