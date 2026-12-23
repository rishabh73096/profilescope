import type { NextFunction, Request, Response } from "express";
export declare function importLinkedInPdf(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function importLinkedInManual(req: Request, res: Response, next: NextFunction): void;
export declare function getLinkedInOAuthStatus(_req: Request, res: Response): void;
export declare function startLinkedInOAuth(_req: Request, res: Response, next: NextFunction): void;
export declare function handleLinkedInOAuthCallback(req: Request, res: Response, next: NextFunction): Promise<void>;
