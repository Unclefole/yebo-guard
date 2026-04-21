#!/usr/bin/env node
"use strict";
/**
 * @yebo/agent-guard — Standalone HTTP guard server
 *
 * Start with:
 *   npx yebo-guard
 *   node dist/server.js
 *   YEBO_GUARD_PORT=8080 node dist/server.js
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGuardApp = createGuardApp;
exports.startGuard = startGuard;
const express_1 = __importDefault(require("express"));
const routes_js_1 = require("./routes.js");
const path = __importStar(require("node:path"));
const DEFAULT_PORT = parseInt(process.env["YEBO_GUARD_PORT"] ?? "7890", 10);
function createGuardApp(config = {}) {
    const app = (0, express_1.default)();
    app.use(express_1.default.json());
    const guardHandler = (0, routes_js_1.buildGuardHandler)(config);
    app.get("/health", routes_js_1.healthHandler);
    app.post("/guard", guardHandler);
    return app;
}
function startGuard(config = {}) {
    const port = config.port ?? DEFAULT_PORT;
    const app = createGuardApp(config);
    app.listen(port, () => {
        console.log(`\n  @yebo/agent-guard running on http://localhost:${port}`);
        console.log(`  POST /guard { capability, amount, to, agent_id }`);
        console.log(`  GET  /health`);
        console.log(`  Policy: ${config.policy_path ?? path.join(process.cwd(), "yebo.policy.json")}`);
        console.log(`  Dry-run: ${config.dry_run ?? true}\n`);
    });
}
// Run if invoked directly
if (require.main === module) {
    startGuard({
        port: DEFAULT_PORT,
        dry_run: process.env["STRIPE_SECRET_KEY"] ? false : true,
        policy_path: process.env["YEBO_POLICY_PATH"],
        wait_for_approval: process.env["YEBO_WAIT_FOR_APPROVAL"] === "true",
    });
}
