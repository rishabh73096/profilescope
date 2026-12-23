import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import {
  errorMiddleware,
  notFoundMiddleware,
} from "./middleware/error.middleware.js";
import { rateLimitMiddleware } from "./middleware/rate-limit.middleware.js";
import { analysisRouter } from "./routes/analysis.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { compareRouter } from "./routes/compare.routes.js";
import { githubRouter } from "./routes/github.routes.js";
import { linkedinRouter } from "./routes/linkedin.routes.js";
import {
  savedComparisonsRouter,
  savedProfilesRouter,
  savedReportsRouter,
} from "./routes/persistence.routes.js";
import { reportRouter } from "./routes/report.routes.js";
import { resumeRouter } from "./routes/resume.routes.js";
import { userRouter } from "./routes/user.routes.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  const configuredOrigins = env.corsOrigin
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (configuredOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        if (
          env.nodeEnv !== "production" &&
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
        ) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE"],
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "2mb" }));
  app.use(rateLimitMiddleware);

  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        service: "profilescope-api",
      },
    });
  });

  app.use("/api/github", githubRouter);
  app.use("/api/linkedin", linkedinRouter);
  app.use("/api/analysis", analysisRouter);
  app.use("/api/report", reportRouter);
  app.use("/api/resume", resumeRouter);
  app.use("/api/compare", compareRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/users", userRouter);
  app.use("/api/saved-profiles", savedProfilesRouter);
  app.use("/api/reports", savedReportsRouter);
  app.use("/api/comparisons", savedComparisonsRouter);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
