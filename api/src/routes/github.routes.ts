import { Router } from "express";
import {
  getGitHubEvents,
  getGitHubLanguages,
  getGitHubProfile,
  getGitHubRepositories,
} from "../controllers/github.controller.js";

const githubRouter = Router();

githubRouter.get("/:username", getGitHubProfile);
githubRouter.get("/:username/repositories", getGitHubRepositories);
githubRouter.get("/:username/languages", getGitHubLanguages);
githubRouter.get("/:username/events", getGitHubEvents);

export { githubRouter };
