import type { AiProvider } from "./ai-provider.interface.js";
export declare class GeminiProvider implements AiProvider {
    readonly name = "gemini";
    readonly model: string;
    private readonly apiKey;
    private readonly timeoutMs;
    constructor(options?: {
        apiKey?: string;
        model?: string;
        timeoutMs?: number;
    });
    generateStructuredJson(systemPrompt: string, userPrompt: string): Promise<string>;
}
