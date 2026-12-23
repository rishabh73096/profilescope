import { Router } from "express";
import {
  changeMyPassword,
  deleteMe,
  getMyActivity,
  updateMe,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const userRouter = Router();

userRouter.use(requireAuth);
userRouter.patch("/me", updateMe);
userRouter.patch("/me/password", changeMyPassword);
userRouter.delete("/me", deleteMe);
userRouter.get("/me/activity", getMyActivity);

export { userRouter };
