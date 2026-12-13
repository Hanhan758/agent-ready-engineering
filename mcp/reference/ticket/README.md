# Ticket resolution: second ARE developer reference
> v0.1.0 | 2026-12-13 | Status: synthetic deterministic teaching fixture
> Language: English (canonical). Chinese reading aid: README.zh.md.

This domain exercises state, authorization, stale writes and ambiguous acknowledgement, unlike the public read-only parts catalog. It reuses the existing [agent-tool-design experiment](../../../benchmark/agent-tool-design/README.md), without changing published results. The direct controller uses an in-memory synthetic ticket, no real notifications or production data.

P0: resolve a ticket once under authorized conditions. Real value baseline not measured. P1: inspect, prepare, authorized confirm, operation status. P2: enforce expected revision, bound request and operation receipt. P3: reconcile lost acknowledgement and preserve concurrent edits. P4: missing approval must leave state untouched. P5: observe state and tool calls; model token cost unknown. P6: this verifier is native deterministic controller only; separate existing SDK tests cover the fixture transport. P7: compare predeclared expected state against fixture oracle. P8: rerun after changes.

From root: `node mcp/reference/ticket/verify.mjs`. It shares the local evidence collector with parts. This tests reuse across two synthetic domains, not general applicability or model effectiveness. It does not turn a fixture result into a formal ARE finding. For research, the original experiment separately retains all control and treatment outcomes.

## Actual local MCP reference (P0 extension)
`node --test mcp/reference/ticket/interop.test.mjs` runs four isolated stdio cases (normal, lost acknowledgment, denied, revoked before commit). The adapter uses a new bounded synthetic domain service implementing the existing operation-contract semantics; it does not replace the historical controller. The independently read fixture state records logical effects. No external write, actual notification or production identity. The approval and fault modes are chosen by the local harness, not the agent.
