import { Router } from "express";
import { buildUnifiedReport, getUnifiedReport, } from "../controllers/report.controller.js";
const reportRouter = Router();
reportRouter.post("/build", buildUnifiedReport);
reportRouter.get("/:profileId", getUnifiedReport);
export { reportRouter };
