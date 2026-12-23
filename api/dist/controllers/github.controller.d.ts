import type { NextFunction, Request, Response } from "express";
export declare function getGitHubProfile(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getGitHubRepositories(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getGitHubLanguages(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getGitHubEvents(req: Request, res: Response, next: NextFunction): Promise<void>;
