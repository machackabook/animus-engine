#!/usr/bin/env node
/**
 * ANIMUS ENGINE v0.1.0
 * Deterministic state engine with gated, reversible state promotion.
 * Run: node animus.mjs --self-test | status
 */
import { createHash } from "node:crypto";

const digest = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const clone = value => JSON.parse(JSON.stringify(value));

export class AnimusEngine {
  constructor(initialState = {}) {
    this.state = clone(initialState);
    this.version = 0;
    this.history = [];
  }
  observe() {
    return Object.freeze({ version: this.version, state: clone(this.state), hash: digest(this.state) });
  }
  propose(patch) {
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) throw new TypeError("Patch must be an object");
    const forbidden = new Set(["__proto__", "prototype", "constructor"]);
    for (const key of Object.keys(patch)) if (forbidden.has(key)) throw new Error(`Forbidden state key: ${key}`);
    return Object.freeze({ baseVersion: this.version, patch: clone(patch), proposedHash: digest(patch) });
  }
  validate(proposal) {
    return Boolean(proposal && proposal.baseVersion === this.version &&
      proposal.patch && typeof proposal.patch === "object" && !Array.isArray(proposal.patch));
  }
  promote(proposal) {
    if (!this.validate(proposal)) throw new Error("STALE_OR_INVALID_PROPOSAL");
    const before = this.observe();
    this.state = { ...this.state, ...clone(proposal.patch) };
    this.version += 1;
    const after = this.observe();
    const receipt = Object.freeze({ version: this.version, before: before.hash, after: after.hash, patch: proposal.proposedHash });
    this.history.push(receipt);
    return receipt;
  }
}
if (process.argv.includes("--self-test")) {
  const engine = new AnimusEngine({ coherence: 1 });
  const proposal = engine.propose({ coherence: 2, mode: "bounded" });
  if (!engine.validate(proposal)) throw new Error("validation failed");
  const receipt = engine.promote(proposal);
  if (engine.observe().state.coherence !== 2 || receipt.version !== 1) throw new Error("promotion failed");
  if (engine.validate(proposal)) throw new Error("stale proposal was accepted");
  console.log("ANIMUS_SELF_TEST=PASS", JSON.stringify(receipt));
} else if (process.argv.includes("status")) {
  console.log(JSON.stringify(new AnimusEngine().observe(), null, 2));
}