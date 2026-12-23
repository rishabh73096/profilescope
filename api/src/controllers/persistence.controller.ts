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
export async function listSavedProfiles(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { page, perPage } = parsePagination(req);
    const data = await persistenceService.listSavedProfiles(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await persistenceService.saveProfile(req.user!.id, req.body);
    sendSuccess(res, profile, 201);
  } catch (error) {
    next(error);
  }
}

export async function getSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await persistenceService.getSavedProfile(
      req.user!.id,
      getParamId(req),
    );
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export async function updateSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await persistenceService.updateSavedProfile(
      req.user!.id,
      getParamId(req),
      req.body,
    );
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export async function deleteSavedProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await persistenceService.deleteSavedProfile(req.user!.id, getParamId(req));
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}

// === SAVED REPORTS & PDF HISTORY ===
export async function listSavedReports(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { page, perPage } = parsePagination(req);
    const data = await persistenceService.listSavedReports(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createSavedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const report = await persistenceService.saveReport(req.user!.id, req.body);
    sendSuccess(res, report, 201);
  } catch (error) {
    next(error);
  }
}

export async function getSavedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const report = await persistenceService.getSavedReport(
      req.user!.id,
      getParamId(req),
    );
    sendSuccess(res, report);
  } catch (error) {
    next(error);
  }
}

export async function deleteSavedReport(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await persistenceService.deleteSavedReport(req.user!.id, getParamId(req));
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

export async function listPdfExports(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { page, perPage } = parsePagination(req);
    const items = await persistenceService.listPdfExports(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

export async function deletePdfExport(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await persistenceService.deletePdfExport(req.user!.id, getParamId(req));
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}

// === SAVED COMPARISONS ===
export async function listSavedComparisons(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { page, perPage } = parsePagination(req);
    const data = await persistenceService.listSavedComparisons(
      req.user!.id,
      page,
      perPage,
    );
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createSavedComparison(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const comp = await persistenceService.saveComparison(req.user!.id, req.body);
    sendSuccess(res, comp, 201);
  } catch (error) {
    next(error);
  }
}

export async function getSavedComparison(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const comp = await persistenceService.getSavedComparison(
      req.user!.id,
      getParamId(req),
    );
    sendSuccess(res, comp);
  } catch (error) {
    next(error);
  }
}

export async function deleteSavedComparison(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await persistenceService.deleteSavedComparison(req.user!.id, getParamId(req));
    sendSuccess(res, { deleted: true });
  } catch (error) {
    next(error);
  }
}
