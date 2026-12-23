import { Router } from "express";
import {
  createSavedComparison,
  createSavedProfile,
  createSavedReport,
  deletePdfExport,
  deleteSavedComparison,
  deleteSavedProfile,
  deleteSavedReport,
  downloadSavedReportPdf,
  getSavedComparison,
  getSavedProfile,
  getSavedReport,
  listPdfExports,
  listSavedComparisons,
  listSavedProfiles,
  listSavedReports,
  updateSavedProfile,
} from "../controllers/persistence.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const savedProfilesRouter = Router();
savedProfilesRouter.use(requireAuth);
savedProfilesRouter.get("/", listSavedProfiles);
savedProfilesRouter.post("/", createSavedProfile);
savedProfilesRouter.get("/:id", getSavedProfile);
savedProfilesRouter.patch("/:id", updateSavedProfile);
savedProfilesRouter.delete("/:id", deleteSavedProfile);

export const savedReportsRouter = Router();
savedReportsRouter.use(requireAuth);
savedReportsRouter.get("/pdfs/history", listPdfExports);
savedReportsRouter.delete("/pdfs/:pdfId", deletePdfExport);
savedReportsRouter.get("/", listSavedReports);
savedReportsRouter.post("/", createSavedReport);
savedReportsRouter.get("/:id", getSavedReport);
savedReportsRouter.delete("/:id", deleteSavedReport);
savedReportsRouter.get("/:id/pdf", downloadSavedReportPdf);

export const savedComparisonsRouter = Router();
savedComparisonsRouter.use(requireAuth);
savedComparisonsRouter.get("/", listSavedComparisons);
savedComparisonsRouter.post("/", createSavedComparison);
savedComparisonsRouter.get("/:id", getSavedComparison);
savedComparisonsRouter.delete("/:id", deleteSavedComparison);
