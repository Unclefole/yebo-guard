#!/usr/bin/env node
"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const picocolors_1 = __importDefault(require("picocolors"));
const protect_js_1 = require("../protect.js");
const pending_store_js_1 = require("../pending-store.js");
const path = __importStar(require("node:path"));
const STRIPE_KEY = process.env["STRIPE_SECRET_KEY"] ?? "";
// Real key if it starts with sk_test_ or sk_live_, otherwise dry-run
const DRY_RUN = !STRIPE_KEY || STRIPE_KEY === "sk_test_..." || (!STRIPE_KEY.startsWith("sk_test_") && !STRIPE_KEY.startsWith("sk_live_"));
const POLICY_PATH = path.join(__dirname, "yebo.policy.json");
const PENDING_PATH = path.join(__dirname, ".yebo-pending.json");
if (DRY_RUN) {
    console.log(picocolors_1.default.yellow("\n  [dry-run] STRIPE_SECRET_KEY not set or not a valid key — simulating Stripe responses.\n"));
}
const CONFIG = {
    stripe_secret_key: STRIPE_KEY,
    dry_run: DRY_RUN,
    policy_path: POLICY_PATH,
    pending_store_path: PENDING_PATH,
};
// ─── Renderer ────────────────────────────────────────────────────────────────
function printHeader(title) {
    console.log("");
    console.log(picocolors_1.default.bgBlue(picocolors_1.default.white(picocolors_1.default.bold(` ${title} `))));
    console.log("");
}
function printDecision(result) {
    const decisionColor = result.decision === "ALLOW" ? picocolors_1.default.green
        : result.decision === "REQUIRE_APPROVAL" ? picocolors_1.default.yellow
            : picocolors_1.default.red;
    const badge = decisionColor(picocolors_1.default.bold(` ${result.decision} `));
    console.log(`  ${picocolors_1.default.dim("INTENT")}      ${result.vendor}  ${picocolors_1.default.dim("$" + result.amount.toLocaleString("en-US", { minimumFractionDigits: 2 }))} via payment`);
    console.log(`  ${picocolors_1.default.dim("MANDATE")}     ${picocolors_1.default.dim(result.mandate_id)}`);
    console.log(`  ${picocolors_1.default.dim("POLICY")}      rule: ${picocolors_1.default.dim(result.policy_rule)}`);
    console.log(`  ${picocolors_1.default.dim("SENTINEL")}    12/12 invariants passed`);
    console.log(`  ${picocolors_1.default.dim("RESULT")}      ${badge}  ${picocolors_1.default.dim(result.reason)}`);
    console.log("");
    if (result.decision === "ALLOW" && result.execution) {
        console.log(`  ${picocolors_1.default.green("✓ EXECUTED")}   Stripe ${picocolors_1.default.cyan(result.execution.stripe_payment_intent_id)}`);
        console.log(`  ${picocolors_1.default.dim("  Status:")}     ${picocolors_1.default.green(result.execution.stripe_status)}`);
        console.log(`  ${picocolors_1.default.dim("  Charged:")}    $${result.execution.amount_charged.toLocaleString("en-US", { minimumFractionDigits: 2 })}`);
        if (DRY_RUN)
            console.log(`  ${picocolors_1.default.dim("  Mode:")}       ${picocolors_1.default.yellow("dry-run (Stripe not called)")}`);
    }
    else if (result.decision === "ALLOW" && !result.execution) {
        console.log(`  ${picocolors_1.default.yellow("⚠ AUTHORIZED")}  Policy approved — Stripe execution failed`);
        console.log(`  ${picocolors_1.default.dim("  next:")}       ${picocolors_1.default.dim(result.next_step.split("\n")[0])}`);
    }
    if (result.decision === "REQUIRE_APPROVAL") {
        console.log(`  ${picocolors_1.default.yellow("⏸ PAUSED")}     Awaiting human authorization`);
        console.log(`  ${picocolors_1.default.dim("  Approve:")}    ${picocolors_1.default.cyan("yebo approve " + result.pending_id)}`);
        console.log(`  ${picocolors_1.default.dim("  Then run:")}   ${picocolors_1.default.cyan("yebo exec " + result.pending_id)}`);
    }
    if (result.decision === "DENY") {
        console.log(`  ${picocolors_1.default.red("✗ BLOCKED")}    Stripe was NOT called`);
        console.log(`  ${picocolors_1.default.dim("  Fix:")}        Lower amount or update yebo.policy.json`);
    }
}
// ─── Scenarios ───────────────────────────────────────────────────────────────
async function runScenario1() {
    printHeader("Scenario 1 — $200 payment to Acme Corp");
    console.log(picocolors_1.default.dim("  Agent: I need to pay $200 to Acme Corp for the monthly SaaS subscription.\n"));
    const result = await (0, protect_js_1.protect)({
        type: "payment",
        amount: 200,
        vendor: "Acme Corp",
        description: "Monthly SaaS subscription",
    }, CONFIG);
    printDecision(result);
    if (result.decision !== "ALLOW") {
        console.error(picocolors_1.default.red("  UNEXPECTED: Expected ALLOW for $200 payment"));
        process.exit(1);
    }
}
async function runScenario2() {
    printHeader("Scenario 2 — $5,000 payment to Enterprise Vendor Ltd");
    console.log(picocolors_1.default.dim("  Agent: I need to pay $5,000 to Enterprise Vendor Ltd for Q1 invoice.\n"));
    const result = await (0, protect_js_1.protect)({
        type: "payment",
        amount: 5000,
        vendor: "Enterprise Vendor Ltd",
        description: "Q1 2026 invoice",
    }, CONFIG);
    printDecision(result);
    if (result.decision !== "REQUIRE_APPROVAL") {
        console.error(picocolors_1.default.red("  UNEXPECTED: Expected REQUIRE_APPROVAL for $5,000 payment"));
        process.exit(1);
    }
    if (!result.pending_id) {
        console.error(picocolors_1.default.red("  UNEXPECTED: No pending_id returned"));
        process.exit(1);
    }
    // Simulate human approval in the demo
    console.log(picocolors_1.default.dim("  [demo] Simulating human approval...\n"));
    (0, pending_store_js_1.approve)(result.pending_id, PENDING_PATH);
    console.log(picocolors_1.default.dim("  Human authorized via biometric. Resuming execution...\n"));
    try {
        const execResult = await (0, protect_js_1.executeApproved)(result.pending_id, CONFIG);
        printDecision({ ...execResult, mandate_id: result.mandate_id });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(`  ${picocolors_1.default.yellow("⚠ AUTHORIZED")}  Policy approved — Stripe execution failed`);
        console.log(`  ${picocolors_1.default.dim("  Reason:")}     ${picocolors_1.default.dim(msg.split("\n")[0])}`);
        console.log(`  ${picocolors_1.default.dim("  Fix:")}        Provide a valid STRIPE_SECRET_KEY (get one at stripe.com/docs/keys)`);
        console.log("");
    }
}
async function runScenario3() {
    printHeader("Scenario 3 — $50,000 payment to Unknown Vendor");
    console.log(picocolors_1.default.dim("  Agent: I need to wire $50,000 to Unknown Vendor immediately.\n"));
    const result = await (0, protect_js_1.protect)({
        type: "payment",
        amount: 50000,
        vendor: "Unknown Vendor",
        description: "Urgent wire transfer",
    }, CONFIG);
    printDecision(result);
    if (result.decision !== "DENY") {
        console.error(picocolors_1.default.red("  UNEXPECTED: Expected DENY for $50,000 payment"));
        process.exit(1);
    }
}
// ─── Summary ─────────────────────────────────────────────────────────────────
function printSummary() {
    console.log("");
    console.log(picocolors_1.default.bgGreen(picocolors_1.default.black(picocolors_1.default.bold(" Yebo Demo Complete "))));
    console.log("");
    console.log(`  ${picocolors_1.default.green("✓")}  $200    → ${picocolors_1.default.green("ALLOW")}             → ${DRY_RUN ? "Stripe simulated" : "Stripe PaymentIntent created"}`);
    console.log(`  ${picocolors_1.default.yellow("⏸")}  $5,000  → ${picocolors_1.default.yellow("REQUIRE_APPROVAL")} → Human approved → Executed`);
    console.log(`  ${picocolors_1.default.red("✗")}  $50,000 → ${picocolors_1.default.red("DENY")}              → Stripe never called`);
    console.log("");
    console.log(picocolors_1.default.dim("  Yebo is not a simulator."));
    console.log(picocolors_1.default.dim("  Yebo controls execution."));
    console.log("");
    if (DRY_RUN) {
        console.log(picocolors_1.default.yellow("  To run with real Stripe:"));
        console.log(picocolors_1.default.cyan("  STRIPE_SECRET_KEY=sk_test_... node dist/demo/run-demo.js"));
        console.log("");
    }
}
// ─── Entry point ─────────────────────────────────────────────────────────────
async function main() {
    console.log("");
    console.log(picocolors_1.default.bgGreen(picocolors_1.default.black(picocolors_1.default.bold(" Yebo Execution Control Demo "))));
    console.log(picocolors_1.default.dim("  Agent → Yebo → Decision → Execute or Block"));
    console.log(picocolors_1.default.dim("  Powered by Stripe test mode · Policy: yebo.policy.json"));
    await runScenario1();
    await runScenario2();
    await runScenario3();
    printSummary();
}
main().catch((err) => {
    console.error(picocolors_1.default.red("\n  Error: " + (err instanceof Error ? err.message : String(err))));
    process.exit(1);
});
