import type { Response } from "express";
export interface ApiErrorPayload {
    code: string;
    message: string;
    details?: unknown;
}
export declare class AppError extends Error {
    readonly statusCode: number;
    readonly code: string;
    readonly details?: unknown;
    constructor(statusCode: number, code: string, message: string, details?: unknown);
}
export declare function sendSuccess<T>(res: Response, data: T, statusCode?: number): void;
export declare function sendError(res: Response, statusCode: number, code: string, message: string, details?: unknown): void;
