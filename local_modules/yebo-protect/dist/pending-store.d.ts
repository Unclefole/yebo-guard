/**
 * Yebo Protect — Pending Approval Store
 *
 * Persists REQUIRE_APPROVAL mandates to a local JSON file.
 * In production this would be the Yebo gateway database.
 * For the demo it's a local file so `yebo approve <id>` works without a running server.
 */
import type { PendingApproval, PaymentRequest } from "./types.js";
export declare function createPending(request: PaymentRequest, reason: string, policy_rule: string, storePath?: string): PendingApproval;
export declare function getAll(storePath?: string): PendingApproval[];
export declare function findById(id: string, storePath?: string): PendingApproval | null;
export declare function approve(id: string, storePath?: string): PendingApproval | null;
export declare function reject(id: string, storePath?: string): PendingApproval | null;
