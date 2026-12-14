# ANIMUS ENGINE

`node animus.mjs --self-test` verifies observation, proposal validation, versioned promotion, and stale-proposal rejection. Import `AnimusEngine` from `animus.mjs` to embed the deterministic state engine. Runtime mutation is gated; arbitrary code is never evaluated.

## Runtime requirements

- Node.js 20 or newer
- No third-party runtime dependencies

## Scope and safety

This repository starts with a small executable baseline. Integrations must be added behind explicit interfaces, validated inputs, least-privilege credentials, and reproducible tests. No secrets belong in source control.
