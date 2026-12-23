import { Router } from "express";
import multer from "multer";
import {
  analyzeResume,
  getResumeQuotaStatus,
} from "../controllers/resume.controller.js";
import { createOptionalAuth } from "../middleware/auth.middleware.js";
import { AppError } from "../utils/api-response.js";

const MAX_RESUME_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_PDF_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = file.originalname.toLowerCase().endsWith(".pdf");
    if (!isPdfMime && !isPdfExt) {
      cb(
        new AppError(
          400,
          "RESUME_INVALID_FILE_TYPE",
          "Only PDF files (.pdf) are accepted for resume upload.",
        ),
      );
      return;
    }
    cb(null, true);
  },
});

const optionalAuth = createOptionalAuth();
const resumeRouter = Router();

resumeRouter.get("/quota", optionalAuth, getResumeQuotaStatus);
resumeRouter.post(
  "/analyze",
  optionalAuth,
  upload.single("file"),
  analyzeResume,
);

export { resumeRouter };
