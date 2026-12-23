import { Router } from "express";
import {
  buildUnifiedReport,
  exportUnifiedReportPdf,
  getUnifiedReport,
} from "../controllers/report.controller.js";

const reportRouter = Router();

reportRouter.post("/build", buildUnifiedReport);
reportRouter.get("/:profileId", getUnifiedReport);
reportRouter.get("/:profileId/pdf", exportUnifiedReportPdf);

export { reportRouter };
