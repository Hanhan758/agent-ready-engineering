# ARE: two independent assessment tracks

## Track A — Official MCP protocol conformance profile
- Version pinned to **2026-07-28**, official primary authority: https://modelcontextprotocol.io/specification/2026-07-28/
- Machine-readable subset of MUST/SHOULD rules: [mcp-2026-07-28.rules.json](mcp-2026-07-28.rules.json).
- Real tests must inspect transport wire responses, including version negotiation, `server/discover`, per-request metadata, HTTP headers, result envelopes, list-cache metadata and Origin validation.
- Run `node mcp/conformance/probe.mjs https://are.world2.co/mcp`. It **never calls third-party tools**; it only reads protocol metadata and public lists. Local suite: `npm test --prefix mcp`.
- Rules marked UNKNOWN/NOT_APPLICABLE are **not passes**. Optional extensions and OAuth are not tested by the public anonymous profile. This is not a full official MCP certification.

## Track B — ARE engineering readiness
- Current authority: [S05 methodology](../specification/03-assessment/ARE-S05-methodology.md), [S08 engineering guidance](../specification/04-engineering/ARE-S08-engineering-guidelines.md) and [current assessment scope](../docs/standards/ARE-ASSESSMENT-SCOPE-v1.md). Use the assigned active profile (MCP_V55 or NATIVE_PILOT; adopter separately).
- The 39-check L0–L4 material and historical engineering rule catalog are reproducibility artifacts only, not current assessment or release gates. No score conversion.
- Require scenario-specific evidence: actual task result, authority, relevant failure/recovery behavior and declared oracle independence.
- Protocol conformance is not business readiness; an ARE recommendation is not a protocol MUST. Exploratory benchmarks are not certification.

## Reporting shape
```json
{
  "protocol": { "version": "2026-07-28", "profile": "public-readonly-streamable-http", "result": "PASS_WITH_UNTESTED_AREAS", "findings": [] },
  "engineering": { "scenarioId": null, "profile": null, "result": "NOT_ASSESSED", "evidence": [] },
  "sourceToDeploymentVerified": false,
  "officialCertification": false
}
```

## Evidence rules and provenance
- Distinguish **local source**, **local test**, and **deployed HTTP evidence**. A local test cannot prove production deployment.
- Use pinned commit SHA, protocol version, request/response evidence, client implementation and sample timestamps.
- Never certify third-party services without identity/ownership proof, maintainer consent for nontrivial tests, independent task results and reproducible artifacts.
- Reviewed using official MCP specs on November 15, 2026. Review after every official March/September release.
