"use strict";
/**
 * Yebo Preview — Task 2: Real-time decision preview
 *
 * Run BEFORE execution to show what WOULD happen.
 * Zero side effects. Zero Stripe calls. Instant.
 *
 * Usage:
 *   const preview = await yebo.preview({ amount: 5000, vendor: "acme" });
 *   console.log(preview.decision); // "ALLOW" | "REQUIRE_APPROVAL" | "DENY"
 *   console.log(preview.human_readable); // plain English explanation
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.preview = preview;
const fs = __importStar(require("node:fs"));
const path = __importStar(require("node:path"));
const policy_js_1 = require("./policy.js");
const DEFAULT_POLICY_PATH = path.join(process.cwd(), "yebo.policy.json");
const FALLBACK_POLICY = {
    auto_approve_below: 500,
    deny_above: 10000,
    currency: "USD",
    version: "default-v1",
};
function loadPolicy(policyPath) {
    try {
        return JSON.parse(fs.readFileSync(policyPath, "utf-8"));
    }
    catch {
        return FALLBACK_POLICY;
    }
}
/**
 * Preview what Yebo WOULD do — without executing anything.
 *
 * This payment will be:
 *   ALLOW             → "Executed automatically ($200 to acme)"
 *   REQUIRE_APPROVAL  → "Held for human approval ($5,000 to vendor)"
 *   DENY              → "Blocked — exceeds $10,000 threshold"
 */
function preview(request, config = {}) {
    const policyPath = config.policy_path ?? DEFAULT_POLICY_PATH;
    const policy = loadPolicy(policyPath);
    const result = (0, policy_js_1.evaluatePolicy)(request, policy);
    const fmt = (n) => `$${n.toLocaleString()}`;
    const withoutYebo = `Without Yebo, this ${fmt(result.amount)} payment to ${result.vendor} would have executed immediately without any policy check.`;
    let human_readable;
    let fix;
    switch (result.decision) {
        case "ALLOW":
            human_readable = `This payment will be ALLOWED and executed automatically. ${fmt(result.amount)} to ${result.vendor} is within policy limits (auto-approve below ${fmt(policy.auto_approve_below)}).`;
            break;
        case "REQUIRE_APPROVAL":
            human_readable = `This payment REQUIRES HUMAN APPROVAL before execution. ${fmt(result.amount)} to ${result.vendor} is above the auto-approve threshold (${fmt(policy.auto_approve_below)}) but below the deny limit (${fmt(policy.deny_above)}). A human must approve via 'yebo approve <id>' or the iOS app.`;
            break;
        case "DENY":
            human_readable = `This payment will be BLOCKED. ${fmt(result.amount)} to ${result.vendor} exceeds the maximum policy threshold of ${fmt(policy.deny_above)}.`;
            fix = `To allow this payment: increase "deny_above" in yebo.policy.json to at least ${result.amount + 1}, or split into smaller transactions.`;
            break;
    }
    return {
        decision: result.decision,
        reason: result.reason,
        policy_rule: result.policy_rule,
        amount: result.amount,
        currency: result.currency,
        vendor: result.vendor,
        human_readable: human_readable,
        without_yebo: withoutYebo,
        ...(fix && { fix }),
    };
}
