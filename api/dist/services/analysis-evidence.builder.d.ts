import type { AnalysisMode } from "../types/analysis.types.js";
import type { AnalysisRequestInput } from "../validators/analysis.validator.js";
export interface PreparedAnalysisEvidence {
    mode: AnalysisMode;
    githubAvailable: boolean;
    linkedinAvailable: boolean;
    verifiedSources: string[];
    userProvidedSources: string[];
    missingInformation: string[];
    compactPayload: Record<string, unknown>;
}
export declare function buildAnalysisEvidence(input: AnalysisRequestInput): PreparedAnalysisEvidence;
