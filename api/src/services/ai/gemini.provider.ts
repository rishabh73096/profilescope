import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/api-response.js";
import type { AiProvider } from "./ai-provider.interface.js";

export class GeminiProvider implements AiProvider {
  public readonly name = "gemini";
  public readonly model: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number;

  constructor(options?: {
    apiKey?: string;
    model?: string;
    timeoutMs?: number;
  }) {
    this.apiKey = options?.apiKey ?? env.geminiApiKey;
    this.model = options?.model ?? env.geminiModel;
    this.timeoutMs = options?.timeoutMs ?? env.aiApiTimeoutMs;
  }

  public async generateStructuredJson(
    systemPrompt: string,
    userPrompt: string,
  ): Promise<string> {
    if (!this.apiKey) {
      throw new AppError(
        503,
        "AI_PROVIDER_NOT_CONFIGURED",
        "Gemini API key is not configured on the server. Set GEMINI_API_KEY in api/.env to enable AI profile intelligence.",
      );
    }

    const client = new GoogleGenAI({ apiKey: this.apiKey });

    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(
          new AppError(
            504,
            "AI_REQUEST_TIMEOUT",
            "AI analysis request timed out. Please try again.",
          ),
        );
      }, this.timeoutMs);
    });

    try {
      const response = await Promise.race([
        client.models.generateContent({
          model: this.model,
          contents: userPrompt,
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
        timeoutPromise,
      ]);

      const text = response.text?.trim() ?? "";
      if (!text) {
        throw new AppError(
          502,
          "AI_EMPTY_RESPONSE",
          "The AI provider returned an empty response.",
        );
      }

      return text;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      const message =
        error instanceof Error ? error.message.toLowerCase() : "";

      if (message.includes("429") || message.includes("quota") || message.includes("rate")) {
        throw new AppError(
          429,
          "AI_RATE_LIMIT_EXCEEDED",
          "AI provider rate limit or quota exceeded. Please wait before retrying.",
        );
      }

      throw new AppError(
        502,
        "AI_PROVIDER_ERROR",
        "The AI analysis provider encountered an error while processing the request.",
      );
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
  }
}
