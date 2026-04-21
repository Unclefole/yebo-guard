/**
 * @yebo/agent-guard — Shared types for the HTTP guard protocol
 */
export interface GuardRequest {
    /** Type of action the agent wants to execute */
    capability: string;
    /** Amount in dollars (for financial actions) */
    amount?: number;
    /** Target: vendor, recipient, URL, table, etc. */
    to?: string;
    /** Optional agent identifier for audit trail */
    agent_id?: string;
    /** ISO 4217 currency code */
    currency?: string;
    /** Human-readable description */
    description?: string;
}
export type GuardDecision = "ALLOW" | "REQUIRE_APPROVAL" | "DENY";
export interface GuardResponse {
    decision: GuardDecision;
    reason: string;
    policy_rule: string;
    mandate_id: string;
    /** Populated when decision === "ALLOW" and Stripe executed */
    receipt_id?: string;
    /** Populated when decision === "REQUIRE_APPROVAL" */
    pending_id?: string;
    /** Deep link for human to approve */
    approve_url?: string;
    /** True when wait_for_approval timed out */
    timed_out?: boolean;
}
export interface GuardServerConfig {
    port?: number;
    policy_path?: string;
    pending_store_path?: string;
    /** If true, calls are not sent to Stripe (safe for Python CI) */
    dry_run?: boolean;
    /** Wait for human approval before returning (blocks until approved/denied/timeout) */
    wait_for_approval?: boolean;
    poll_interval_ms?: number;
    approval_timeout_ms?: number;
}
