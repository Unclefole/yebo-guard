"use strict";
/**
 * @yebo/protect — The execution control layer for the agentic era.
 *
 * Primary API:
 *   yebo.protectPayment({ amount, vendor }) → decision + execution
 *   yebo.preview({ amount, vendor })        → decision preview (no execution)
 *   yebo.approve(pendingId)                 → execute approved payment
 *
 * Every payment goes through Yebo. Stripe is never called directly.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyTemplate = exports.POLICY_TEMPLATES = exports.reject = exports.approve = exports.findById = exports.getAll = exports.createPending = exports.evaluatePolicy = exports.preview = exports.executeApproved = exports.protectPayment = exports.protect = void 0;
var protect_js_1 = require("./protect.js");
Object.defineProperty(exports, "protect", { enumerable: true, get: function () { return protect_js_1.protect; } });
Object.defineProperty(exports, "protectPayment", { enumerable: true, get: function () { return protect_js_1.protectPayment; } });
Object.defineProperty(exports, "executeApproved", { enumerable: true, get: function () { return protect_js_1.executeApproved; } });
var preview_js_1 = require("./preview.js");
Object.defineProperty(exports, "preview", { enumerable: true, get: function () { return preview_js_1.preview; } });
var policy_js_1 = require("./policy.js");
Object.defineProperty(exports, "evaluatePolicy", { enumerable: true, get: function () { return policy_js_1.evaluatePolicy; } });
var pending_store_js_1 = require("./pending-store.js");
Object.defineProperty(exports, "createPending", { enumerable: true, get: function () { return pending_store_js_1.createPending; } });
Object.defineProperty(exports, "getAll", { enumerable: true, get: function () { return pending_store_js_1.getAll; } });
Object.defineProperty(exports, "findById", { enumerable: true, get: function () { return pending_store_js_1.findById; } });
Object.defineProperty(exports, "approve", { enumerable: true, get: function () { return pending_store_js_1.approve; } });
Object.defineProperty(exports, "reject", { enumerable: true, get: function () { return pending_store_js_1.reject; } });
var templates_js_1 = require("./templates.js");
Object.defineProperty(exports, "POLICY_TEMPLATES", { enumerable: true, get: function () { return templates_js_1.POLICY_TEMPLATES; } });
Object.defineProperty(exports, "applyTemplate", { enumerable: true, get: function () { return templates_js_1.applyTemplate; } });
