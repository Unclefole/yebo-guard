/**
 * @yebo/agent-guard — Express route handlers
 *
 * POST /guard   — evaluate a single action against Yebo policy
 * GET  /health  — liveness check
 */
import type { Request, Response } from "express";
import type { GuardServerConfig } from "./types.js";
export declare function buildGuardHandler(config: GuardServerConfig): (req: Request, res: Response) => Promise<void>;
export declare function healthHandler(_req: Request, res: Response): void;
