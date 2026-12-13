# ARE developer reference and evidence toolkit
> v0.1.0 | 2026-12-13 | Status: bounded engineering pilot
> Language: English (canonical). Chinese reading aid: README.zh.md.

Two reference domains reuse a local evidence collector: [parts lookup](parts/README.md) (actual local MCP stdio plus native query) and [ticket resolution](ticket/README.md) (existing deterministic benchmark controller, not a new model benchmark). The second domain tests state, approval and reconciliation, not just lookup. Both are synthetic.

Run from the root after installing locked MCP dependencies:
```sh
node mcp/reference/parts/verify.mjs > /tmp/parts-local.json
node mcp/reference/ticket/verify.mjs > /tmp/ticket-local.json
node mcp/reference/assessment-handoff.mjs parts /tmp/parts-local.json
node mcp/reference/assessment-handoff.mjs ticket /tmp/ticket-local.json
node --test mcp/reference/evidence.test.mjs
```

The handoff reads the existing product catalogs, checks artifact hashes and maps selected local observations to **candidate evidence**. All 32 criterion verdicts remain UNKNOWN, including rows with local PASS. This is a planning view, not the active formal evidence contract, no submission or certification. Profile applicability, authorization, actual observations and oracle independence still require review. Fetch current scope and criteria from ARE; do not submit the handoff as an assessment.

Reuse the collector for a new domain only after defining scope, oracle, permitted effects, explicit case IDs and exclusions. Do not treat this collector as a general-purpose assessment SDK. Its hash checks show artifact integrity, not provenance or truth. The benchmark layer retains separate comparisons and existing study plans. Use S07 for confirmatory experiments, not these engineering pass counts.
