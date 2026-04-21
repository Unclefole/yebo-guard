/**
 * Yebo Policy Templates — Task 6
 *
 * Pre-built policies for common enterprise scenarios.
 * Apply with: yebo policy apply <template>
 *
 * Available templates:
 *   startup_basic     — $500 auto, $5K approval, $50K deny
 *   cfo_control       — $0 auto (all payments need approval), $100K deny
 *   marketplace_flow  — $200 auto, $10K approval, $500K deny
 */
import type { YeboPolicy } from "./types.js";
export declare const POLICY_TEMPLATES: Record<string, YeboPolicy & {
    description: string;
    use_case: string;
}>;
/**
 * Apply a policy template to yebo.policy.json in the current directory.
 *
 * Usage: applyTemplate("cfo_control")
 */
export declare function applyTemplate(templateName: string, policyPath?: string): void;
