#!/usr/bin/env node
/**
 * Yebo Protect — Full End-to-End Demo
 *
 * Demonstrates that Yebo is NOT a simulator.
 * Yebo controls execution — it decides if real money moves.
 *
 * Scenario 1: $200   → ALLOW        → Stripe executes (real PaymentIntent)
 * Scenario 2: $5,000 → REQUIRE_APPROVAL → paused, then approved, then executes
 * Scenario 3: $50,000 → DENY        → Stripe never called
 *
 * Run:
 *   STRIPE_SECRET_KEY=sk_test_... node dist/demo/run-demo.js
 *   or: npm run demo
 */
export {};
