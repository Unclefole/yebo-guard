"use strict";
/**
 * @yebo/agent-guard — Express route handlers
 *
 * POST /guard   — evaluate a single action against Yebo policy
 * GET  /health  — liveness check
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildGuardHandler = buildGuardHandler;
exports.healthHandler = healthHandler;
const yebo_protect_1 = require("yebo-protect");
const APPROVE_BASE_URL = process.env["YEBO_APPROVE_URL"] ?? "https://yebo.dev/approve";
function buildGuardHandler(config) {
    return async (req, res) => {
        const body = req.body;
        if (!body || typeof body !== "object") {
            res.status(400).json({ error: "Request body must be a JSON object" });
            return;
        }
        if (!body.capability) {
            res.status(400).json({
                error: "MISSING_FIELD",
                message: "capability is required",
                example: { capability: "payment", amount: 5000, to: "Acme Corp", agent_id: "agent_xyz" },
            });
            return;
        }
        try {
            const result = await (0, yebo_protect_1.protectPayment)({
                type: "payment",
                amount: body.amount ?? 0,
                vendor: body.to ?? body.capability,
                description: body.description ?? `${body.capability} via agent-guard`,
                currency: body.currency ?? "USD",
            }, {
                policy_path: config.policy_path,
                pending_store_path: config.pending_store_path,
                dry_run: config.dry_run ?? true,
                wait_for_approval: config.wait_for_approval ?? false,
                poll_interval_ms: config.poll_interval_ms,
                approval_timeout_ms: config.approval_timeout_ms,
            });
            const response = {
                decision: result.decision,
                reason: result.reason,
                policy_rule: result.policy_rule,
                mandate_id: result.mandate_id,
                receipt_id: result.execution?.stripe_payment_intent_id,
                pending_id: result.pending_id,
                approve_url: result.pending_id ? `${APPROVE_BASE_URL}/${result.pending_id}` : undefined,
                timed_out: result.timed_out,
            };
            const httpStatus = result.decision === "ALLOW" ? 200
                : result.decision === "REQUIRE_APPROVAL" ? 202
                    : 403;
            res.status(httpStatus).json(response);
        }
        catch (err) {
            res.status(500).json({
                error: "GUARD_ERROR",
                message: err instanceof Error ? err.message : String(err),
            });
        }
    };
}
function healthHandler(_req, res) {
    res.json({ status: "ok", service: "@yebo/agent-guard", timestamp: new Date().toISOString() });
}
