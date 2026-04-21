"use strict";
/**
 * Yebo Protect — Policy Evaluation Engine
 *
 * Pure function. No I/O. No network.
 * Evaluates a payment request against a YeboPolicy and returns a structured decision.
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluatePolicy = evaluatePolicy;
const crypto = __importStar(require("node:crypto"));
function fmt(amount, currency = "USD") {
    const symbol = currency === "USD" ? "$" : currency + " ";
    return symbol + amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}
function evaluatePolicy(req, policy) {
    const mandate_id = `mnd_${crypto.randomBytes(6).toString("hex")}`;
    const currency = req.currency ?? policy.currency ?? "USD";
    const amount = req.amount;
    if (amount >= policy.deny_above) {
        return {
            decision: "DENY",
            reason: `Amount ${fmt(amount, currency)} equals or exceeds the maximum Policy threshold of ${fmt(policy.deny_above, currency)}`,
            policy_rule: "deny_above",
            mandate_id,
            amount,
            currency,
            vendor: req.vendor,
        };
    }
    if (amount < policy.auto_approve_below) {
        return {
            decision: "ALLOW",
            reason: `Amount ${fmt(amount, currency)} is below the auto-authorize threshold of ${fmt(policy.auto_approve_below, currency)}`,
            policy_rule: "auto_approve_below",
            mandate_id,
            amount,
            currency,
            vendor: req.vendor,
        };
    }
    return {
        decision: "REQUIRE_APPROVAL",
        reason: `Amount ${fmt(amount, currency)} is between the auto-authorize threshold (${fmt(policy.auto_approve_below, currency)}) and the deny threshold (${fmt(policy.deny_above, currency)}) — biometric authorization required`,
        policy_rule: "require_approval_range",
        mandate_id,
        amount,
        currency,
        vendor: req.vendor,
    };
}
