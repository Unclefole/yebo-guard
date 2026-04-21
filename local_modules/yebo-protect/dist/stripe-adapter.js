"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeStripePayment = executeStripePayment;
const stripe_1 = __importDefault(require("stripe"));
// Convert human-friendly dollars to Stripe cents
function toCents(amount, currency) {
    const zeroCurrencies = ["jpy", "krw", "vnd"];
    if (zeroCurrencies.includes(currency.toLowerCase()))
        return Math.round(amount);
    return Math.round(amount * 100);
}
/**
 * Execute a real Stripe PaymentIntent.
 * Only call this AFTER yebo.protect() returns decision === "ALLOW".
 */
async function executeStripePayment(params) {
    const { amount, currency, vendor, description, idempotency_key, stripe_secret_key, dry_run } = params;
    if (dry_run) {
        // Simulate successful execution for testing without hitting Stripe API
        return {
            adapter: "stripe",
            stripe_payment_intent_id: `pi_dryrun_${Date.now()}`,
            stripe_status: "succeeded",
            amount_charged: amount,
            currency: currency.toUpperCase(),
            executed_at: new Date().toISOString(),
        };
    }
    const stripe = new stripe_1.default(stripe_secret_key);
    const amountInCents = toCents(amount, currency);
    const idempotencyKey = idempotency_key ?? `yebo_${vendor}_${amountInCents}_${Date.now()}`;
    const intent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: currency.toLowerCase(),
        payment_method_types: ["card"],
        // Auto-confirm with the Stripe test card in test mode
        confirm: true,
        payment_method: "pm_card_visa",
        description: description ?? `Yebo-authorized payment to ${vendor}`,
        metadata: {
            vendor,
            yebo_authorized: "true",
            executed_at: new Date().toISOString(),
        },
    }, { idempotencyKey });
    return {
        adapter: "stripe",
        stripe_payment_intent_id: intent.id,
        stripe_status: intent.status,
        amount_charged: amount,
        currency: currency.toUpperCase(),
        executed_at: new Date().toISOString(),
    };
}
