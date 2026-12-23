import { AppError, sendError } from "../utils/api-response.js";
export function notFoundMiddleware(_req, res) {
    sendError(res, 404, "ROUTE_NOT_FOUND", "The requested endpoint was not found.");
}
export function errorMiddleware(err, _req, res, _next) {
    void _next;
    if (err instanceof AppError) {
        sendError(res, err.statusCode, err.code, err.message, err.details);
        return;
    }
    sendError(res, 500, "INTERNAL_SERVER_ERROR", "An unexpected server error occurred.");
}
