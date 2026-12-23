import { Router } from "express";
import multer from "multer";
import {
  getLinkedInOAuthStatus,
  handleLinkedInOAuthCallback,
  importLinkedInManual,
  importLinkedInPdf,
  startLinkedInOAuth,
} from "../controllers/linkedin.controller.js";
import { AppError } from "../utils/api-response.js";

export const MAX_LINKEDIN_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_LINKEDIN_PDF_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = file.originalname.toLowerCase().endsWith(".pdf");
    if (!isPdfMime && !isPdfExt) {
      cb(
        new AppError(
          400,
          "LINKEDIN_INVALID_FILE_TYPE",
          "Only PDF files (.pdf) are accepted for LinkedIn profile import.",
        ),
      );
      return;
    }
    cb(null, true);
  },
});

const linkedinRouter = Router();

linkedinRouter.post("/import/pdf", upload.single("file"), importLinkedInPdf);
linkedinRouter.post("/import/manual", importLinkedInManual);
linkedinRouter.get("/oauth/status", getLinkedInOAuthStatus);
linkedinRouter.get("/oauth/authorize", startLinkedInOAuth);
linkedinRouter.get("/oauth/callback", handleLinkedInOAuthCallback);

export { linkedinRouter };
