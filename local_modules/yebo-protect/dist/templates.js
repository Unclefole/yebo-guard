"use strict";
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
exports.POLICY_TEMPLATES = void 0;
exports.applyTemplate = applyTemplate;
const fs = __importStar(require("node:fs"));
const path = __importStar(require("node:path"));
exports.POLICY_TEMPLATES = {
    startup_basic: {
        description: "Standard startup controls — balance speed with safety",
        use_case: "AI agents in early-stage companies processing vendor payments",
        auto_approve_below: 500,
        deny_above: 50000,
        currency: "USD",
        version: "startup_basic-v1",
    },
    cfo_control: {
        description: "Maximum financial control — all payments require CFO approval",
        use_case: "Finance teams requiring human oversight on every transaction",
        auto_approve_below: 0,
        deny_above: 100000,
        currency: "USD",
        version: "cfo_control-v1",
    },
    marketplace_flow: {
        description: "High-volume marketplace — auto-approve small payouts, flag large ones",
        use_case: "Platforms processing creator payouts, gig worker payments, or marketplace settlements",
        auto_approve_below: 200,
        deny_above: 500000,
        currency: "USD",
        version: "marketplace_flow-v1",
    },
};
/**
 * Apply a policy template to yebo.policy.json in the current directory.
 *
 * Usage: applyTemplate("cfo_control")
 */
function applyTemplate(templateName, policyPath = path.join(process.cwd(), "yebo.policy.json")) {
    const template = exports.POLICY_TEMPLATES[templateName];
    if (!template) {
        const available = Object.keys(exports.POLICY_TEMPLATES).join(", ");
        throw new Error([
            `BLOCKED: Unknown policy template "${templateName}"`,
            `REASON:  Template does not exist`,
            `FIX:     Available templates: ${available}`,
            `         Run 'yebo policy list' to see all templates`,
        ].join("\n"));
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { description, use_case, ...policy } = template;
    fs.writeFileSync(policyPath, JSON.stringify(policy, null, 2));
    console.log(`\n✓ Applied policy template: ${templateName}`);
    console.log(`  ${description}`);
    console.log(`  Auto-approve: $0–$${policy.auto_approve_below.toLocaleString()}`);
    console.log(`  Require approval: $${policy.auto_approve_below.toLocaleString()}–$${policy.deny_above.toLocaleString()}`);
    console.log(`  Deny above: $${policy.deny_above.toLocaleString()}`);
    console.log(`  Written to: ${policyPath}\n`);
}
