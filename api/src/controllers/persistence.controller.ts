import type { NextFunction, Request, Response } from "express";
import { persistenceService } from "../services/persistence.service.js";
import { sendSuccess } from "../utils/api-response.js";
import { paginationQuerySchema } from "../validators/auth.validator.js";

function parsePagination(req: Request) {
  const parsed = paginationQuerySchema.safeParse(req.query);
  return parsed.success
    ? { page: parsed.data.page, perPage: parsed.data.per_page }
    : { page: 1, perPage: 20 };
}

function getParamId(req: Request): string {
  const raw = req.params.id ?? req.params.pdfId;
  return Array.isArray(raw) ? raw[0] : String(raw);
}

// === SAVED PROFILES ===
export function listSavedProfiles(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { page, perPage } = parsePagination(req);
    const data = persistenceService.listSavedProfiles(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export function createSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const profile = persistenceService.saveProfile(req.user!.id, req.body);
    sendSuccess(res, profile, 201);
  } catch (error) {
    next(error);
  }
}

export function getSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const profile = persistenceService.getSavedProfile(
      req.user!.id,
      getParamId(req),
    );
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export function updateSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const profile = persistenceService.updateSavedProfile(
      req.user!.id,
      getParamId(req),
      req.body,
    );
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export function deleteSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    persistenceService.deleteSavedProfile(req.user!.id, getParamId(req));
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}

// === SAVED REPORTS & PDF HISTORY ===
export function listSavedReports(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { page, perPage } = parsePagination(req);
    const data = persistenceService.listSavedReports(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export function createSavedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const report = persistenceService.saveReport(req.user!.id, req.body);
    sendSuccess(res, report, 201);
  } catch (error) {
    next(error);
  }
}

export function getSavedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const report = persistenceService.getSavedReport(
      req.user!.id,
      getParamId(req),
    );
    sendSuccess(res, report);
  } catch (error) {
    next(error);
  }
}

export function deleteSavedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    persistenceService.deleteSavedReport(req.user!.id, getParamId(req));
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}

export async function downloadSavedReportPdf(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { pdfBuffer, filename } = await persistenceService.exportSavedReportPdf(
      req.user!.id,
      getParamId(req),
    );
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

export function listPdfExports(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { page, perPage } = parsePagination(req);
    const items = persistenceService.listPdfExports(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

export function deletePdfExport(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    persistenceService.deletePdfExport(req.user!.id, getParamId(req));
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}

// === SAVED COMPARISONS ===
export function listSavedComparisons(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { page, perPage } = parsePagination(req);
    const data = persistenceService.listSavedComparisons(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export function createSavedComparison(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const comp = persistenceService.saveComparison(req.user!.id, req.body);
    sendSuccess(res, comp, 201);
  } catch (error) {
    next(error);
  }
}

export function getSavedComparison(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const comp = persistenceService.getSavedComparison(
      req.user!.id,
      getParamId(req),
    );
    sendSuccess(res, comp);
  } catch (error) {
    next(error);
  }
}

export function deleteSavedComparison(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    persistenceService.deleteSavedComparison(req.user!.id, getParamId(req));
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}
