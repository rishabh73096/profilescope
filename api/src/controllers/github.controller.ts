import type { NextFunction, Request, Response } from "express";
import { githubService } from "../services/github.service.js";
import { AppError, sendSuccess } from "../utils/api-response.js";
import {
  eventsQuerySchema,
  languagesQuerySchema,
  repositoriesQuerySchema,
  usernameParamSchema,
} from "../validators/github.validator.js";

function validateUsername(req: Request): string {
  const parsed = usernameParamSchema.safeParse(req.params);
  if (!parsed.success) {
    throw new AppError(
      400,
      "GITHUB_INVALID_USERNAME",
      parsed.error.issues[0]?.message ?? "Invalid GitHub username.",
      parsed.error.flatten().fieldErrors,
    );
  }
  return parsed.data.username;
}

export async function getGitHubProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username = validateUsername(req);
    const queryParsed = repositoriesQuerySchema.safeParse(req.query);
    if (!queryParsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Invalid repository query parameters.",
        queryParsed.error.flatten().fieldErrors,
      );
    }

    const analysis = await githubService.getProfileAnalysis(
      username,
      {
        page: queryParsed.data.page,
        perPage: queryParsed.data.per_page,
        sort: queryParsed.data.sort,
        direction: queryParsed.data.direction,
        includeForks: queryParsed.data.include_forks,
      },
      queryParsed.data.refresh,
    );

    sendSuccess(res, analysis);
  } catch (error) {
    next(error);
  }
}

export async function getGitHubRepositories(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username = validateUsername(req);
    const queryParsed = repositoriesQuerySchema.safeParse(req.query);
    if (!queryParsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Invalid repository query parameters.",
        queryParsed.error.flatten().fieldErrors,
      );
    }

    const result = await githubService.fetchUserRepositories(username, {
      page: queryParsed.data.page,
      perPage: queryParsed.data.per_page,
      sort: queryParsed.data.sort,
      direction: queryParsed.data.direction,
      includeForks: queryParsed.data.include_forks,
    });

    sendSuccess(res, {
      username,
      page: queryParsed.data.page,
      perPage: queryParsed.data.per_page,
      sort: queryParsed.data.sort,
      direction: queryParsed.data.direction,
      includeForks: queryParsed.data.include_forks,
      totalReturned: result.totalReturned,
      forksExcludedCount: result.forksExcludedCount,
      repositories: result.repositories,
      rateLimit: result.rateLimit,
    });
  } catch (error) {
    next(error);
  }
}

export async function getGitHubLanguages(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username = validateUsername(req);
    const queryParsed = languagesQuerySchema.safeParse(req.query);
    if (!queryParsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Invalid language query parameters.",
        queryParsed.error.flatten().fieldErrors,
      );
    }

    const repoResult = await githubService.fetchUserRepositories(username, {
      page: 1,
      perPage: queryParsed.data.repo_limit,
      sort: "updated",
      direction: "desc",
      includeForks: queryParsed.data.include_forks,
    });

    const langResult = await githubService.fetchLanguagesForRepositories(
      username,
      repoResult.repositories,
      queryParsed.data.repo_limit,
    );

    sendSuccess(res, {
      username,
      repositoriesInspected: repoResult.repositories.length,
      languages: langResult.languages,
      status: langResult.status,
      ...(langResult.warning ? { warning: langResult.warning } : {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function getGitHubEvents(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const username = validateUsername(req);
    const queryParsed = eventsQuerySchema.safeParse(req.query);
    if (!queryParsed.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Invalid events query parameters.",
        queryParsed.error.flatten().fieldErrors,
      );
    }

    const result = await githubService.fetchUserPublicEvents(
      username,
      queryParsed.data.page,
      queryParsed.data.per_page,
    );

    sendSuccess(res, {
      username,
      page: queryParsed.data.page,
      perPage: queryParsed.data.per_page,
      events: result.events,
      note: "Public events reflect recent accessible GitHub activity only and do not represent complete contribution history.",
      rateLimit: result.rateLimit,
    });
  } catch (error) {
    next(error);
  }
}
