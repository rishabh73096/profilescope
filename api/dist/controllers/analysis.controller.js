import { analysisService } from "../services/analysis.service.js";
import { sendSuccess } from "../utils/api-response.js";
export async function analyzeProfile(req, res, next) {
    try {
        const result = await analysisService.analyzeProfile(req.body);
        sendSuccess(res, result);
    }
    catch (error) {
        next(error);
    }
}
