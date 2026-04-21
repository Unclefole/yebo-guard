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
import type { PaymentRequest, YeboProtectConfig } from "./types.js";
export interface PreviewResult {
    decision: "ALLOW" | "REQUIRE_APPROVAL" | "DENY";
    reason: string;
    policy_rule: string;
    amount: number;
    currency: string;
    vendor: string;
    /** Plain English: what WILL happen when protect() is called */
    human_readable: string;
    /** Task 5: What would have happened without Yebo */
    without_yebo: string;
    /** Suggested fix if DENY */
    fix?: string;
}
/**
 * Preview what Yebo WOULD do — without executing anything.
 *
 * This payment will be:
 *   ALLOW             → "Executed automatically ($200 to acme)"
 *   REQUIRE_APPROVAL  → "Held for human approval ($5,000 to vendor)"
 *   DENY              → "Blocked — exceeds $10,000 threshold"
 */
export declare function preview(request: PaymentRequest, config?: YeboProtectConfig): PreviewResult;
