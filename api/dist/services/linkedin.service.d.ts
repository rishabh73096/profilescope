import type { NormalizedLinkedInProfile } from "../types/linkedin.types.js";
type PdfParseFn = (dataBuffer: Buffer) => Promise<{
    text: string;
    numpages: number;
}>;
export interface LinkedInServiceOptions {
    pdfParseFn?: PdfParseFn;
    fetchFn?: typeof fetch;
}
export declare class LinkedInService {
    private readonly pdfParseFn;
    private readonly fetchFn;
    constructor(options?: LinkedInServiceOptions);
    importFromPdf(buffer: Buffer, consentConfirmed: boolean, profileUrlHint?: string | null): Promise<NormalizedLinkedInProfile>;
    importFromManual(rawBody: unknown): NormalizedLinkedInProfile;
    getOAuthStatus(): {
        configured: boolean;
        message: string;
    };
    getOAuthAuthorizeUrl(state: string): string;
    exchangeOAuthCodeForProfile(code: string): Promise<NormalizedLinkedInProfile>;
}
export declare const linkedinService: LinkedInService;
export {};
