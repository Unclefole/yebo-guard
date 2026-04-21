"use strict";
/**
 * Yebo Protect — Main Entry Point
 *
 * yebo.protect() is the single function every AI agent must call
 * before executing any high-stakes action.
 *
 * Flow:
 *   Agent → yebo.protect(request) → Policy evaluation → Execute or Block
 *
 * The agent NEVER calls Stripe directly. Yebo decides.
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
exports.protectPayment = void 0;
exports.protect = protect;
exports.executeApproved = executeApproved;
const fs = __importStar(require("node:fs"));
const path = __importStar(require("node:path"));
const policy_js_1 = require("./policy.js");
const stripe_adapter_js_1 = require("./stripe-adapter.js");
const pending_store_js_1 = require("./pending-store.js");
const DEFAULT_POLICY_PATH = path.join(process.cwd(), "yebo.policy.json");
const FALLBACK_POLICY = {
    auto_approve_below: 500,
    deny_above: 10000,
    currency: "USD",
    version: "default-v1",
};
function loadPolicy(policyPath) {
    try {
        const raw = fs.readFileSync(policyPath, "utf-8");
        return JSON.parse(raw);
    }
    catch {
        return FALLBACK_POLICY;
    }
}
function resolveStripeKey(config) {
    const key = config.stripe_secret_key ?? process.env["STRIPE_SECRET_KEY"] ?? "";
    if (!key && !config.dry_run) {
        throw new Error([
            "BLOCKED: Stripe secret key not configured",
            "REASON:  STRIPE_SECRET_KEY is not set — cannot execute payment",
            "FIX:     Set STRIPE_SECRET_KEY in your environment, or in apps/yebo-gateway/.env",
            "         Or use dry_run: true for testing without Stripe",
        ].join("\n"));
    }
    return key;
}
/**
 * The core Yebo protection function.
 *
 * Usage:
 *   const result = await yebo.protect({ type: "payment", amount: 5000, vendor: "Acme" });
 *   if (result.decision === "ALLOW") {
 *     // payment already executed — check result.execution
 *   }
 */
async function protect(request, config = {}) {
    const policyPath = config.policy_path ?? DEFAULT_POLICY_PATH;
    const policy = loadPolicy(policyPath);
    const result = (0, policy_js_1.evaluatePolicy)(request, policy);
    if (result.decision === "DENY") {
        return {
            decision: "DENY",
            reason: result.reason,
            policy_rule: result.policy_rule,
            mandate_id: result.mandate_id,
            amount: result.amount,
            currency: result.currency,
            vendor: result.vendor,
            next_step: [
                `BLOCKED: Agent attempted payment of $${result.amount} to ${result.vendor}`,
                `REASON:  ${result.reason}`,
                `FIX:     Lower the amount, or update yebo.policy.json:`,
                `         "deny_above": ${result.amount + 10000}`,
            ].join("\n"),
        };
    }
    if (result.decision === "REQUIRE_APPROVAL") {
        const pending = (0, pending_store_js_1.createPending)(request, result.reason, result.policy_rule, config.pending_store_path);
        // If wait_for_approval is set, poll until the human acts or we time out
        if (config.wait_for_approval) {
            const pollMs = config.poll_interval_ms ?? 2000;
            const timeoutMs = config.approval_timeout_ms ?? 300_000;
            const deadline = Date.now() + timeoutMs;
            while (Date.now() < deadline) {
                await new Promise((resolve) => setTimeout(resolve, pollMs));
                const entry = (0, pending_store_js_1.findById)(pending.id, config.pending_store_path);
                if (!entry)
                    break;
                if (entry.status === "approved") {
                    return executeApproved(pending.id, config);
                }
                if (entry.status === "rejected") {
                    return {
                        decision: "DENY",
                        reason: "Human denied this payment",
                        policy_rule: result.policy_rule,
                        mandate_id: result.mandate_id,
                        amount: result.amount,
                        currency: result.currency,
                        vendor: result.vendor,
                        pending_id: pending.id,
                        next_step: "Payment rejected by human. Do not proceed.",
                    };
                }
            }
            // Timed out
            return {
                decision: "REQUIRE_APPROVAL",
                reason: result.reason,
                policy_rule: result.policy_rule,
                mandate_id: result.mandate_id,
                amount: result.amount,
                currency: result.currency,
                vendor: result.vendor,
                pending_id: pending.id,
                timed_out: true,
                next_step: `Approval timed out after ${timeoutMs / 1000}s — run: yebo approve ${pending.id}`,
            };
        }
        return {
            decision: "REQUIRE_APPROVAL",
            reason: result.reason,
            policy_rule: result.policy_rule,
            mandate_id: result.mandate_id,
            amount: result.amount,
            currency: result.currency,
            vendor: result.vendor,
            pending_id: pending.id,
            next_step: `Approval required for $${result.amount} to ${result.vendor} — run: yebo approve ${pending.id}`,
        };
    }
    // ALLOW — execute via Stripe
    const stripeKey = resolveStripeKey(config);
    let execution;
    let stripeError;
    try {
        execution = await (0, stripe_adapter_js_1.executeStripePayment)({
            amount: result.amount,
            currency: result.currency,
            vendor: result.vendor,
            description: request.description,
            idempotency_key: request.idempotency_key,
            stripe_secret_key: stripeKey,
            dry_run: config.dry_run,
        });
    }
    catch (err) {
        stripeError = err instanceof Error ? err.message : String(err);
    }
    if (stripeError) {
        return {
            decision: "ALLOW",
            reason: result.reason,
            policy_rule: result.policy_rule,
            mandate_id: result.mandate_id,
            amount: result.amount,
            currency: result.currency,
            vendor: result.vendor,
            next_step: [
                `Policy authorized this payment, but Stripe execution failed`,
                `REASON: ${stripeError}`,
                `FIX:    Check STRIPE_SECRET_KEY is valid and in test mode (sk_test_...)`,
            ].join("\n"),
        };
    }
    return {
        decision: "ALLOW",
        reason: result.reason,
        policy_rule: result.policy_rule,
        mandate_id: result.mandate_id,
        amount: result.amount,
        currency: result.currency,
        vendor: result.vendor,
        execution,
        next_step: `Payment executed via Stripe — ${execution?.stripe_payment_intent_id}`,
    };
}
/**
 * Execute a previously approved REQUIRE_APPROVAL payment.
 * Called after `yebo approve <id>` confirms human authorization.
 */
async function executeApproved(pendingId, config = {}) {
    const { findById, approve } = await Promise.resolve().then(() => __importStar(require("./pending-store.js")));
    const entry = findById(pendingId, config.pending_store_path);
    if (!entry) {
        throw new Error([
            `BLOCKED: Pending approval ${pendingId} not found`,
            `REASON:  The approval ID does not exist or has already been processed`,
            `FIX:     Run 'yebo list' to see pending approvals`,
        ].join("\n"));
    }
    if (entry.status === "expired") {
        throw new Error([
            `BLOCKED: Approval ${pendingId} has expired`,
            `REASON:  Approvals expire after 24 hours for security`,
            `FIX:     Re-submit the payment request to generate a new approval ID`,
        ].join("\n"));
    }
    if (entry.status === "rejected") {
        throw new Error([
            `BLOCKED: Approval ${pendingId} was rejected`,
            `REASON:  A human explicitly rejected this payment`,
            `FIX:     If this was in error, re-submit the payment request`,
        ].join("\n"));
    }
    if (entry.status !== "approved") {
        throw new Error([
            `BLOCKED: Approval ${pendingId} has not been approved yet`,
            `REASON:  Current status: ${entry.status}`,
            `FIX:     Run 'yebo approve ${pendingId}' to authorize this payment`,
        ].join("\n"));
    }
    // Approved — execute via Stripe
    const stripeKey = resolveStripeKey(config);
    const req = entry.request;
    const execution = await (0, stripe_adapter_js_1.executeStripePayment)({
        amount: req.amount,
        currency: req.currency ?? "USD",
        vendor: req.vendor,
        description: req.description,
        idempotency_key: req.idempotency_key,
        stripe_secret_key: stripeKey,
        dry_run: config.dry_run,
    });
    // Mark the entry as used by approving it internally
    approve(pendingId, config.pending_store_path);
    const policyPath = config.policy_path ?? DEFAULT_POLICY_PATH;
    const policy = loadPolicy(policyPath);
    const result = (0, policy_js_1.evaluatePolicy)(req, policy);
    return {
        decision: "ALLOW",
        reason: `Payment approved by human — Mandate ${pendingId} authorized`,
        policy_rule: result.policy_rule,
        mandate_id: pendingId,
        amount: req.amount,
        currency: req.currency ?? "USD",
        vendor: req.vendor,
        execution,
        next_step: `Payment executed via Stripe — ${execution.stripe_payment_intent_id}`,
    };
}
/**
 * Task 1: Named alias — yebo.protectPayment()
 * Identical to protect() but named for clarity.
 * This is the recommended entry point for payment authorization.
 *
 * await yebo.protectPayment({ amount: 5000, vendor: "acme" })
 */
exports.protectPayment = protect;
