import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorMiddleware, notFoundMiddleware, } from "./middleware/error.middleware.js";
import { rateLimitMiddleware } from "./middleware/rate-limit.middleware.js";
import { githubRouter } from "./routes/github.routes.js";
export function createApp() {
    const app = express();
    app.use(helmet());
    app.use(cors({
        origin: env.corsOrigin,
        methods: ["GET"],
    }));
    app.use(express.json());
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
    app.use(notFoundMiddleware);
    app.use(errorMiddleware);
    return app;
}
