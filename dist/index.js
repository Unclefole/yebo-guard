"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthHandler = exports.buildGuardHandler = exports.GuardClient = exports.createGuardApp = exports.startGuard = void 0;
var server_js_1 = require("./server.js");
Object.defineProperty(exports, "startGuard", { enumerable: true, get: function () { return server_js_1.startGuard; } });
Object.defineProperty(exports, "createGuardApp", { enumerable: true, get: function () { return server_js_1.createGuardApp; } });
var client_js_1 = require("./client.js");
Object.defineProperty(exports, "GuardClient", { enumerable: true, get: function () { return client_js_1.GuardClient; } });
var routes_js_1 = require("./routes.js");
Object.defineProperty(exports, "buildGuardHandler", { enumerable: true, get: function () { return routes_js_1.buildGuardHandler; } });
Object.defineProperty(exports, "healthHandler", { enumerable: true, get: function () { return routes_js_1.healthHandler; } });
