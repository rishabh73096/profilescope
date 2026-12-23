import { unifiedReportService } from "../services/unified-report.service.js";
import { AppError, sendSuccess } from "../utils/api-response.js";
import { profileIdParamSchema } from "../validators/report.validator.js";
export function buildUnifiedReport(req, res, next) {
    try {
        const report = unifiedReportService.buildReport(req.body);
        sendSuccess(res, report);
    }
    catch (error) {
        next(error);
    }
}
export function getUnifiedReport(req, res, next) {
    try {
        const parsed = profileIdParamSchema.safeParse(req.params);
        if (!parsed.success) {
            throw new AppError(400, "INVALID_PROFILE_ID", parsed.error.issues[0]?.message ?? "Invalid profile ID.");
        }
        const report = unifiedReportService.getReportById(parsed.data.profileId);
        sendSuccess(res, report);
    }
    catch (error) {
        next(error);
    }
}
