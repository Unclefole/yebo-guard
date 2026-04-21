"use strict";
/**
 * @yebo/agent-guard — HTTP client
 *
 * Call a running yebo-guard server from Node.js (or generate equivalent code for Python/Go/etc.)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.GuardClient = void 0;
class GuardClient {
    baseUrl;
    constructor(baseUrl = "http://localhost:7890") {
        this.baseUrl = baseUrl.replace(/\/$/, "");
    }
    /**
     * Check if an action is authorized before executing it.
     */
    async check(request) {
        const res = await fetch(`${this.baseUrl}/guard`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(request),
        });
        const data = await res.json();
        return data;
    }
    /**
     * Check authorization and throw if not ALLOW.
     * Convenience method for agents that just want to block on non-ALLOW.
     */
    async enforce(request) {
        const result = await this.check(request);
        if (result.decision === "DENY") {
            throw new Error([
                `BLOCKED: ${request.capability} of $${request.amount} to ${request.to}`,
                `REASON:  ${result.reason}`,
                `RULE:    ${result.policy_rule}`,
            ].join("\n"));
        }
        if (result.decision === "REQUIRE_APPROVAL" && result.timed_out) {
            throw new Error([
                `BLOCKED: Approval timed out for ${request.capability}`,
                `REASON:  Human did not approve within the allowed window`,
                `FIX:     Approve at ${result.approve_url ?? "yebo.dev/approve/" + (result.pending_id ?? "")}`,
            ].join("\n"));
        }
        return result;
    }
    async health() {
        const res = await fetch(`${this.baseUrl}/health`);
        return res.json();
    }
}
exports.GuardClient = GuardClient;
