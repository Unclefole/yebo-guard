/**
 * @yebo/agent-guard — HTTP client
 *
 * Call a running yebo-guard server from Node.js (or generate equivalent code for Python/Go/etc.)
 */
import type { GuardRequest, GuardResponse } from "./types.js";
export declare class GuardClient {
    private baseUrl;
    constructor(baseUrl?: string);
    /**
     * Check if an action is authorized before executing it.
     */
    check(request: GuardRequest): Promise<GuardResponse>;
    /**
     * Check authorization and throw if not ALLOW.
     * Convenience method for agents that just want to block on non-ALLOW.
     */
    enforce(request: GuardRequest): Promise<GuardResponse>;
    health(): Promise<{
        status: string;
    }>;
}
