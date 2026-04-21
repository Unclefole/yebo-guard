/**
 * Yebo Protect — Core Types
 *
 * These are the canonical types for the Yebo execution control system.
 * Every AI agent action flows through these types.
 */
export type Decision = "ALLOW" | "REQUIRE_APPROVAL" | "DENY";
export interface YeboPolicy {
    /** Amounts strictly below this are automatically authorized */
    auto_approve_below: number;
    /** Amounts at or above this are denied outright */
    deny_above: number;
    currency: string;
    version: string;
}
export interface PaymentRequest {
    type: "payment";
    /** Amount in smallest currency unit (cents) or decimal dollars — detected automatically */
    amount: number;
    /** ISO 4217 currency code, default USD */
    currency?: string;
    /** Vendor / recipient identifier */
    vendor: string;
    /** Optional human-readable description */
    description?: string;
    /** Optional idempotency key for Stripe */
    idempotency_key?: string;
}
export interface ProtectDecision {
    decision: Decision;
    reason: string;
    policy_rule: string;
    mandate_id: string;
    amount: number;
    currency: string;
    vendor: string;
    /** Populated when decision === "ALLOW" and execution succeeded */
    execution?: ExecutionResult;
    /** Populated when decision === "REQUIRE_APPROVAL" */
    pending_id?: string;
    /** True when wait_for_approval timed out without a human response */
    timed_out?: boolean;
    /** What the agent/caller should do next */
    next_step: string;
}
export interface ExecutionResult {
    adapter: "stripe";
    stripe_payment_intent_id: string;
    stripe_status: string;
    amount_charged: number;
    currency: string;
    executed_at: string;
}
export interface PendingApproval {
    id: string;
    request: PaymentRequest;
    decision_reason: string;
    policy_rule: string;
    created_at: string;
    expires_at: string;
    status: "pending" | "approved" | "rejected" | "expired";
    approved_at?: string;
}
export interface YeboProtectConfig {
    /** Path to yebo.policy.json. Defaults to ./yebo.policy.json in cwd */
    policy_path?: string;
    /** Stripe secret key. Falls back to STRIPE_SECRET_KEY env var */
    stripe_secret_key?: string;
    /** Disable actual Stripe calls (useful for unit tests) */
    dry_run?: boolean;
    /** Path for storing pending approvals. Defaults to ./.yebo-pending.json */
    pending_store_path?: string;
    /**
     * When true and decision is REQUIRE_APPROVAL, poll until the human approves
     * or denies, then resolve automatically with the final execution result.
     * Default: false
     */
    wait_for_approval?: boolean;
    /** How often to poll the pending store while waiting. Default: 2000ms */
    poll_interval_ms?: number;
    /** How long to wait for approval before timing out. Default: 300000ms (5 min) */
    approval_timeout_ms?: number;
}
