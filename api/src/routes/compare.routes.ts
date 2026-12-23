import { Router } from "express";
import { compareProfiles } from "../controllers/compare.controller.js";

const compareRouter = Router();

compareRouter.post("/profiles", compareProfiles);

export { compareRouter };
