#!/usr/bin/env node
"use strict";
/**
 * Yebo CLI — Authorization control commands
 *
 * Commands:
 *   yebo approve <id>     Approve a pending payment mandate
 *   yebo reject <id>      Reject a pending payment mandate
 *   yebo list             List all pending approvals
 *   yebo exec <id>        Execute an approved mandate (run the Stripe payment)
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
const path = __importStar(require("node:path"));
const pending_store_js_1 = require("./pending-store.js");
const protect_js_1 = require("./protect.js");
const argv = process.argv.slice(2);
const command = argv[0];
const arg = argv[1];
const PENDING_PATH = path.join(process.cwd(), ".yebo-pending.json");
function fmt(amount, currency = "USD") {
    return (currency === "USD" ? "$" : currency + " ") +
        amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function printPending(item) {
    if (!item)
        return;
    const status = item.status === "pending" ? picocolors_1.default.yellow("PENDING")
        : item.status === "approved" ? picocolors_1.default.green("APPROVED")
            : item.status === "rejected" ? picocolors_1.default.red("REJECTED")
                : picocolors_1.default.dim("EXPIRED");
    console.log(`  ${picocolors_1.default.bold(item.id)}  ${status}`);
    console.log(`    Amount:  ${picocolors_1.default.white(fmt(item.request.amount, item.request.currency))}`);
    console.log(`    Vendor:  ${item.request.vendor}`);
    console.log(`    Reason:  ${picocolors_1.default.dim(item.decision_reason)}`);
    console.log(`    Created: ${picocolors_1.default.dim(new Date(item.created_at).toLocaleString())}`);
    console.log(`    Expires: ${picocolors_1.default.dim(new Date(item.expires_at).toLocaleString())}`);
    console.log("");
}
async function main() {
    if (!command || command === "help" || command === "--help") {
        console.log("");
        console.log(picocolors_1.default.bold("Yebo Authorization CLI"));
        console.log("");
        console.log("  " + picocolors_1.default.cyan("yebo list") + picocolors_1.default.dim("            List pending approvals"));
        console.log("  " + picocolors_1.default.cyan("yebo approve <id>") + picocolors_1.default.dim("    Approve a pending mandate"));
        console.log("  " + picocolors_1.default.cyan("yebo reject <id>") + picocolors_1.default.dim("     Reject a pending mandate"));
        console.log("  " + picocolors_1.default.cyan("yebo exec <id>") + picocolors_1.default.dim("       Execute an approved mandate via Stripe"));
        console.log("");
        return;
    }
    if (command === "list") {
        const pending = (0, pending_store_js_1.getAll)(PENDING_PATH);
        if (pending.length === 0) {
            console.log(picocolors_1.default.dim("\n  No pending approvals.\n"));
            return;
        }
        console.log("");
        console.log(picocolors_1.default.bold(`  ${pending.length} pending approval${pending.length !== 1 ? "s" : ""}:`));
        console.log("");
        for (const item of pending)
            printPending(item);
        console.log(picocolors_1.default.dim("  To approve: ") + picocolors_1.default.cyan("yebo approve <id>"));
        console.log(picocolors_1.default.dim("  To reject:  ") + picocolors_1.default.cyan("yebo reject <id>"));
        console.log("");
        return;
    }
    if (command === "approve") {
        if (!arg) {
            console.error(picocolors_1.default.red("  Error: approval ID required. Usage: yebo approve <id>"));
            process.exit(1);
        }
        const entry = (0, pending_store_js_1.approve)(arg, PENDING_PATH);
        if (!entry) {
            console.error(picocolors_1.default.red(`  Error: Approval ${arg} not found.`));
            process.exit(1);
        }
        if (entry.status === "expired") {
            console.error(picocolors_1.default.red(`  Approval ${arg} has expired. Re-submit the payment request.`));
            process.exit(1);
        }
        console.log("");
        console.log(picocolors_1.default.green(picocolors_1.default.bold("  Approved!")));
        console.log(`  Mandate ${picocolors_1.default.cyan(entry.id)} is now authorized.`);
        console.log(`  Amount:  ${picocolors_1.default.white(fmt(entry.request.amount, entry.request.currency))}`);
        console.log(`  Vendor:  ${entry.request.vendor}`);
        console.log("");
        console.log(picocolors_1.default.dim("  To execute the payment now, run:"));
        console.log("  " + picocolors_1.default.cyan(`yebo exec ${entry.id}`));
        console.log("");
        return;
    }
    if (command === "reject") {
        if (!arg) {
            console.error(picocolors_1.default.red("  Error: approval ID required. Usage: yebo reject <id>"));
            process.exit(1);
        }
        const entry = (0, pending_store_js_1.reject)(arg, PENDING_PATH);
        if (!entry) {
            console.error(picocolors_1.default.red(`  Error: Approval ${arg} not found.`));
            process.exit(1);
        }
        console.log("");
        console.log(picocolors_1.default.red(picocolors_1.default.bold("  Rejected.")));
        console.log(`  Mandate ${picocolors_1.default.cyan(entry.id)} has been rejected.`);
        console.log(`  Amount: ${fmt(entry.request.amount, entry.request.currency)} to ${entry.request.vendor} will NOT be charged.`);
        console.log("");
        return;
    }
    if (command === "exec") {
        if (!arg) {
            console.error(picocolors_1.default.red("  Error: approval ID required. Usage: yebo exec <id>"));
            process.exit(1);
        }
        const entry = (0, pending_store_js_1.findById)(arg, PENDING_PATH);
        if (!entry) {
            console.error(picocolors_1.default.red(`  Error: Mandate ${arg} not found.`));
            process.exit(1);
        }
        if (entry.status !== "approved") {
            console.error(picocolors_1.default.red(`  Error: Mandate ${arg} has status '${entry.status}'. Run 'yebo approve ${arg}' first.`));
            process.exit(1);
        }
        console.log("");
        console.log(picocolors_1.default.dim(`  Executing approved mandate ${arg}...`));
        console.log(`  Amount: ${picocolors_1.default.white(fmt(entry.request.amount, entry.request.currency))}`);
        console.log(`  Vendor: ${entry.request.vendor}`);
        console.log("");
        try {
            const result = await (0, protect_js_1.executeApproved)(arg, {
                pending_store_path: PENDING_PATH,
                dry_run: !process.env["STRIPE_SECRET_KEY"],
            });
            if (result.execution) {
                console.log(picocolors_1.default.green(picocolors_1.default.bold("  Payment executed!")));
                console.log(`  Stripe ID: ${picocolors_1.default.cyan(result.execution.stripe_payment_intent_id)}`);
                console.log(`  Status:    ${picocolors_1.default.green(result.execution.stripe_status)}`);
                console.log(`  Amount:    ${fmt(result.execution.amount_charged, result.execution.currency)}`);
                console.log(`  At:        ${picocolors_1.default.dim(result.execution.executed_at)}`);
            }
            else {
                console.log(picocolors_1.default.yellow("  Authorized but execution skipped (no Stripe key set)."));
            }
            console.log("");
        }
        catch (err) {
            console.error(picocolors_1.default.red("  " + (err instanceof Error ? err.message : String(err))));
            process.exit(1);
        }
        return;
    }
    console.error(picocolors_1.default.red(`  Unknown command: ${command}. Run 'yebo help' for usage.`));
    process.exit(1);
}
main().catch((err) => {
    console.error(picocolors_1.default.red("Error: " + (err instanceof Error ? err.message : String(err))));
    process.exit(1);
});
