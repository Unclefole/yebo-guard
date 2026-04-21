/**
 * @yebo/agent-guard — Yebo HTTP guard server for cross-language agent authorization
 *
 * Quick start (Node):
 *   import { startGuard } from "@yebo/agent-guard";
 *   startGuard({ port: 7890 });
 *
 * Quick start (CLI):
 *   npx yebo-guard
 *
 * Then from Python/Go/any language:
 *   POST http://localhost:7890/guard
 *   { "capability": "payment", "amount": 5000, "to": "Acme", "agent_id": "my_agent" }
 */
export { startGuard, createGuardApp } from "./server.js";
export { GuardClient } from "./client.js";
export { buildGuardHandler, healthHandler } from "./routes.js";
export type { GuardRequest, GuardResponse, GuardDecision, GuardServerConfig } from "./types.js";
