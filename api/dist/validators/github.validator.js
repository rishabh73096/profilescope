import { z } from "zod";
const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
export const usernameParamSchema = z.object({
    username: z
        .string()
        .trim()
        .min(1, "GitHub username is required.")
        .max(39, "GitHub username cannot exceed 39 characters.")
        .regex(GITHUB_USERNAME_REGEX, "Invalid GitHub username format. Usernames may only contain alphanumeric characters or single hyphens."),
});
export const repositoriesQuerySchema = z.object({
    page: z.coerce.number().int().min(1).max(100).default(1),
    per_page: z.coerce.number().int().min(1).max(100).default(10),
    sort: z.enum(["updated", "created", "pushed", "full_name"]).default("updated"),
    direction: z.enum(["asc", "desc"]).default("desc"),
    include_forks: z
        .enum(["true", "false"])
        .optional()
        .transform((val) => val === "true"),
    refresh: z
        .enum(["true", "false"])
        .optional()
        .transform((val) => val === "true"),
});
export const eventsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).max(10).default(1),
    per_page: z.coerce.number().int().min(1).max(100).default(15),
});
export const languagesQuerySchema = z.object({
    repo_limit: z.coerce.number().int().min(1).max(15).default(6),
    include_forks: z
        .enum(["true", "false"])
        .optional()
        .transform((val) => val === "true"),
    refresh: z
        .enum(["true", "false"])
        .optional()
        .transform((val) => val === "true"),
});
