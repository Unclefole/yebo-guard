/**
 * Yebo Protect — Policy Evaluation Engine
 *
 * Pure function. No I/O. No network.
 * Evaluates a payment request against a YeboPolicy and returns a structured decision.
 */
import type { Decision, PaymentRequest, YeboPolicy } from "./types.js";
export interface PolicyResult {
    decision: Decision;
    reason: string;
    policy_rule: string;
    mandate_id: string;
    amount: number;
    currency: string;
    vendor: string;
}
export declare function evaluatePolicy(req: PaymentRequest, policy: YeboPolicy): PolicyResult;
