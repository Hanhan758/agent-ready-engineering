# Parts lookup: ARE reference project
> v0.1.0 | 2026-12-13 | Status: local synthetic teaching fixture
> Language: English (canonical). Chinese reading aid: README.zh.md.

## Scope and task
Find all fictional catalog products matching a supplied exact OE number; inspect details without inferring fitment. No real automotive compatibility, price, stock, sales, customer data, write actions, network listener or production deployment. The fixture is JSON representing a normalized spreadsheet export, not an Excel reader. It deliberately rejects non-synthetic classification and uses a fixed local file, not user-provided paths. This is not a security sandbox for an arbitrary local operator.

## Build from scratch
1. P0: write a value card with manual lookup time and accuracy as the future baseline (not measured here). Compare a plain website/CLI to MCP; stop if the latter adds no value.
2. P1: inventory two read operations, find_by_oe_number and get_part_details. No sales or write tool.
3. P2: define exact identifiers, one-to-many matches, nullable fitment, stable sort, explicit total and next_offset. Predeclare oracle.json before implementing query logic. Create catalog.json from a synthetic normalized export; domain.mjs validates schema, category and duplicates. No automatic Excel import.
4. P3: make missing data distinct from source unavailable/invalid; bind continuation to source revision. On SOURCE_CHANGED restart lookup. No mutation, rollback or external transaction is applicable.
5. P4: scope to public synthetic local data only; no identity service. Reject undisclosed operations. A real enterprise integration needs authenticated identity, server-side authorization and privacy review before exposure.
6. P5: max page 2, dataset max 100, revision = SHA-256 of source bytes; limit and continuation are explicit. No freshness guarantee for actual products.
7. P6: use domain.mjs as shared business service; server.mjs exposes two tool contracts over the locked MCP SDK already used by ARE.
8. P7: run verifier, inspect attempted outcomes and exact data/evidence. It tests real MCP stdio, native logic, negative and failure paths. Real agent task success and official assessment are not established.
9. P8: update the fictional data and independent expected cases deliberately; rerun tests. Compare measured real usage against P0 only when authorized and available.

## Reproduce
Prerequisites: Node version supported by mcp/package.json; install the existing lockfile from repository root.
```sh
npm ci --prefix mcp --ignore-scripts --no-audit --no-fund
node mcp/reference/parts/verify.mjs > /tmp/are-parts-local-evidence.json
```
The verifier exits nonzero for observed failures and emits all case outcomes, observations, source hashes, commit/dirty status and exclusions. It is a deterministic controller, not a real language model. No formal ARE receipt is generated. For a client that supports local stdio, command: absolute Node executable; args: absolute path to mcp/reference/parts/server.mjs; no credentials. A server in stdio mode is a child process, not an HTTP endpoint.
For a real-agent extension, provide the natural-language task "Find every fictional part matching DEMO-OE-100; report unknown fitment as unknown." Record agent/host/version, all attempted trials, calls and answer; compare with oracle.json separately. Do not provide the oracle to the agent. Report UNKNOWN until actually run.

## Contract example
find_by_oe_number with oe DEMO-OE-100, limit 1 returns DEMO-AX-01, total 3, next_offset 1 and revision. Continue with the same OE and revision until next_offset is null. Expected IDs are fixed in oracle.json, not calculated by the search function. An empty successful result is different from SOURCE_UNAVAILABLE. Invalid input returns an error. All data are fictional.

## Evidence and limits
The oracle was authored separately from implementation but has no independent external reviewer. The verifier checks absence/rejection of unexposed sales/write operations, not private identity isolation or all possible attacks. Production deployment and actual agent evaluation require separate evidence. Use [D02](../../../adoption/ARE-D02-developer-guide.md) and [current assessment scope](../../../docs/standards/ARE-ASSESSMENT-SCOPE-v1.md) for formal evaluation. This report cannot bypass scoped tokens, evidence validation or publication review.
