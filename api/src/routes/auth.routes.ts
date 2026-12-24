import { Router } from "express";
import {
  forgotPassword,
  getMe,
  loginUser,
  logoutAllSessions,
  logoutUser,
  refreshUserSession,
  registerUser,
  resetPassword,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { authRateLimitMiddleware } from "../middleware/rate-limit.middleware.js";

const authRouter = Router();

authRouter.post("/register", authRateLimitMiddleware, registerUser);
authRouter.post("/login", authRateLimitMiddleware, loginUser);
authRouter.post("/logout", logoutUser);
authRouter.post("/logout-all", requireAuth, logoutAllSessions);
authRouter.post("/refresh", authRateLimitMiddleware, refreshUserSession);
authRouter.post("/forgot-password", authRateLimitMiddleware, forgotPassword);
authRouter.post("/reset-password", authRateLimitMiddleware, resetPassword);
authRouter.get("/me", requireAuth, getMe);

export { authRouter };
