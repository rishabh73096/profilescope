import { Router } from "express";
import { analyzeProfile } from "../controllers/analysis.controller.js";

const analysisRouter = Router();

analysisRouter.post("/profile", analyzeProfile);

export { analysisRouter };
