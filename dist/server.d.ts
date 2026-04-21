#!/usr/bin/env node
/**
 * @yebo/agent-guard — Standalone HTTP guard server
 *
 * Start with:
 *   npx yebo-guard
 *   node dist/server.js
 *   YEBO_GUARD_PORT=8080 node dist/server.js
 */
import express from "express";
import type { GuardServerConfig } from "./types.js";
export declare function createGuardApp(config?: GuardServerConfig): express.Application;
export declare function startGuard(config?: GuardServerConfig): void;
