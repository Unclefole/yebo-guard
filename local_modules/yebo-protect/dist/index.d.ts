/**
 * @yebo/protect — The execution control layer for the agentic era.
 *
 * Primary API:
 *   yebo.protectPayment({ amount, vendor }) → decision + execution
 *   yebo.preview({ amount, vendor })        → decision preview (no execution)
 *   yebo.approve(pendingId)                 → execute approved payment
 *
 * Every payment goes through Yebo. Stripe is never called directly.
 */
export { protect, protectPayment, executeApproved } from "./protect.js";
export { preview } from "./preview.js";
export { evaluatePolicy } from "./policy.js";
export { createPending, getAll, findById, approve, reject } from "./pending-store.js";
export { POLICY_TEMPLATES, applyTemplate } from "./templates.js";
export type { Decision, YeboPolicy, PaymentRequest, ProtectDecision, ExecutionResult, PendingApproval, YeboProtectConfig, } from "./types.js";
