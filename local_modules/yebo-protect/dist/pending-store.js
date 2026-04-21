"use strict";
/**
 * Yebo Protect — Pending Approval Store
 *
 * Persists REQUIRE_APPROVAL mandates to a local JSON file.
 * In production this would be the Yebo gateway database.
 * For the demo it's a local file so `yebo approve <id>` works without a running server.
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
exports.createPending = createPending;
exports.getAll = getAll;
exports.findById = findById;
exports.approve = approve;
exports.reject = reject;
const fs = __importStar(require("node:fs"));
const path = __importStar(require("node:path"));
const crypto = __importStar(require("node:crypto"));
const DEFAULT_PATH = path.join(process.cwd(), ".yebo-pending.json");
const EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours
function load(storePath) {
    try {
        if (!fs.existsSync(storePath))
            return [];
        return JSON.parse(fs.readFileSync(storePath, "utf-8"));
    }
    catch {
        return [];
    }
}
function save(storePath, items) {
    fs.writeFileSync(storePath, JSON.stringify(items, null, 2), "utf-8");
}
function createPending(request, reason, policy_rule, storePath = DEFAULT_PATH) {
    const items = load(storePath);
    const id = `pnd_${crypto.randomBytes(5).toString("hex")}`;
    const now = new Date();
    const entry = {
        id,
        request,
        decision_reason: reason,
        policy_rule,
        created_at: now.toISOString(),
        expires_at: new Date(now.getTime() + EXPIRY_MS).toISOString(),
        status: "pending",
    };
    items.push(entry);
    save(storePath, items);
    return entry;
}
function getAll(storePath = DEFAULT_PATH) {
    return load(storePath).filter((p) => p.status === "pending" && new Date(p.expires_at) > new Date());
}
function findById(id, storePath = DEFAULT_PATH) {
    return load(storePath).find((p) => p.id === id) ?? null;
}
function approve(id, storePath = DEFAULT_PATH) {
    const items = load(storePath);
    const idx = items.findIndex((p) => p.id === id);
    if (idx === -1)
        return null;
    const entry = items[idx];
    if (!entry)
        return null;
    if (entry.status !== "pending")
        return entry;
    if (new Date(entry.expires_at) < new Date()) {
        entry.status = "expired";
        save(storePath, items);
        return entry;
    }
    entry.status = "approved";
    entry.approved_at = new Date().toISOString();
    save(storePath, items);
    return entry;
}
function reject(id, storePath = DEFAULT_PATH) {
    const items = load(storePath);
    const idx = items.findIndex((p) => p.id === id);
    if (idx === -1)
        return null;
    const entry = items[idx];
    if (!entry)
        return null;
    entry.status = "rejected";
    save(storePath, items);
    return entry;
}
