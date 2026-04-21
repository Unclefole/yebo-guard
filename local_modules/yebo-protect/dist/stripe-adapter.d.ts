/**
 * Yebo Protect — Stripe Execution Adapter
 *
 * This adapter is the "right side of the gate" — it only runs AFTER
 * Yebo has issued an ALLOW decision. It never makes a Stripe call if
 * Yebo returns DENY or REQUIRE_APPROVAL.
 *
 * In test mode, uses Stripe test API keys (sk_test_...).
 * All amounts are in USD cents internally (Stripe convention).
 */
import type { ExecutionResult } from "./types.js";
/**
 * Execute a real Stripe PaymentIntent.
 * Only call this AFTER yebo.protect() returns decision === "ALLOW".
 */
export declare function executeStripePayment(params: {
    amount: number;
    currency: string;
    vendor: string;
    description?: string;
    idempotency_key?: string;
    stripe_secret_key: string;
    dry_run?: boolean;
}): Promise<ExecutionResult>;
