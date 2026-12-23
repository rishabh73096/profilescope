import type { AiProfileAnalysisResponse } from "../types/analysis.types.js";
import type { AiProvider } from "./ai/ai-provider.interface.js";
export declare class AnalysisService {
    private readonly provider;
    private readonly cacheTtlMs;
    private readonly cache;
    private readonly inFlight;
    constructor(options?: {
        provider?: AiProvider;
        cacheTtlSeconds?: number;
    });
    analyzeProfile(rawBody: unknown): Promise<AiProfileAnalysisResponse>;
    private executeAnalysis;
}
export declare const analysisService: AnalysisService;
