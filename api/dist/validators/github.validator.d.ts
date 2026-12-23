import { z } from "zod";
export declare const usernameParamSchema: z.ZodObject<{
    username: z.ZodString;
}, "strip", z.ZodTypeAny, {
    username: string;
}, {
    username: string;
}>;
export declare const repositoriesQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    per_page: z.ZodDefault<z.ZodNumber>;
    sort: z.ZodDefault<z.ZodEnum<["updated", "created", "pushed", "full_name"]>>;
    direction: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    include_forks: z.ZodEffects<z.ZodOptional<z.ZodEnum<["true", "false"]>>, boolean, "true" | "false" | undefined>;
    refresh: z.ZodEffects<z.ZodOptional<z.ZodEnum<["true", "false"]>>, boolean, "true" | "false" | undefined>;
}, "strip", z.ZodTypeAny, {
    sort: "updated" | "created" | "pushed" | "full_name";
    direction: "asc" | "desc";
    page: number;
    per_page: number;
    include_forks: boolean;
    refresh: boolean;
}, {
    sort?: "updated" | "created" | "pushed" | "full_name" | undefined;
    direction?: "asc" | "desc" | undefined;
    page?: number | undefined;
    per_page?: number | undefined;
    include_forks?: "true" | "false" | undefined;
    refresh?: "true" | "false" | undefined;
}>;
export declare const eventsQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    per_page: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page: number;
    per_page: number;
}, {
    page?: number | undefined;
    per_page?: number | undefined;
}>;
export declare const languagesQuerySchema: z.ZodObject<{
    repo_limit: z.ZodDefault<z.ZodNumber>;
    include_forks: z.ZodEffects<z.ZodOptional<z.ZodEnum<["true", "false"]>>, boolean, "true" | "false" | undefined>;
    refresh: z.ZodEffects<z.ZodOptional<z.ZodEnum<["true", "false"]>>, boolean, "true" | "false" | undefined>;
}, "strip", z.ZodTypeAny, {
    include_forks: boolean;
    refresh: boolean;
    repo_limit: number;
}, {
    include_forks?: "true" | "false" | undefined;
    refresh?: "true" | "false" | undefined;
    repo_limit?: number | undefined;
}>;
