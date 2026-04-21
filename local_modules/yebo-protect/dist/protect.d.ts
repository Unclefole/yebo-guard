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
import type { PaymentRequest, ProtectDecision, YeboProtectConfig } from "./types.js";
/**
 * The core Yebo protection function.
 *
 * Usage:
 *   const result = await yebo.protect({ type: "payment", amount: 5000, vendor: "Acme" });
 *   if (result.decision === "ALLOW") {
 *     // payment already executed — check result.execution
 *   }
 */
export declare function protect(request: PaymentRequest, config?: YeboProtectConfig): Promise<ProtectDecision>;
/**
 * Execute a previously approved REQUIRE_APPROVAL payment.
 * Called after `yebo approve <id>` confirms human authorization.
 */
export declare function executeApproved(pendingId: string, config?: YeboProtectConfig): Promise<ProtectDecision>;
/**
 * Task 1: Named alias — yebo.protectPayment()
 * Identical to protect() but named for clarity.
 * This is the recommended entry point for payment authorization.
 *
 * await yebo.protectPayment({ amount: 5000, vendor: "acme" })
 */
export declare const protectPayment: typeof protect;
