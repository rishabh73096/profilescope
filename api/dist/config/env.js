import "dotenv/config";
function parsePositiveInt(value, fallback) {
    if (!value)
        return fallback;
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}
export const env = {
    nodeEnv: process.env.NODE_ENV || "development",
    port: parsePositiveInt(process.env.PORT, 8000),
    corsOrigin: process.env.FRONTEND_URL?.trim() ||
        process.env.CORS_ORIGIN?.trim() ||
        "http://localhost:3000",
    githubToken: process.env.GITHUB_TOKEN?.trim() || "",
    githubApiBaseUrl: process.env.GITHUB_API_BASE_URL?.trim().replace(/\/+$/, "") ||
        "https://api.github.com",
    githubApiTimeoutMs: parsePositiveInt(process.env.GITHUB_API_TIMEOUT_MS, 8000),
    cacheTtlSeconds: parsePositiveInt(process.env.CACHE_TTL_SECONDS, 120),
    linkedinClientId: process.env.LINKEDIN_CLIENT_ID?.trim() || "",
    linkedinClientSecret: process.env.LINKEDIN_CLIENT_SECRET?.trim() || "",
    linkedinRedirectUri: process.env.LINKEDIN_REDIRECT_URI?.trim() || "",
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() || "",
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
    aiApiTimeoutMs: parsePositiveInt(process.env.AI_API_TIMEOUT_MS, 25000),
};
