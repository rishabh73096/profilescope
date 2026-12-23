import type { NextFunction, Request, Response } from "express";
export declare function notFoundMiddleware(_req: Request, res: Response): void;
export declare function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): void;
