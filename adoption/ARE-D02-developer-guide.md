# ARE developer guide: from task to verified software
> Document ID: ARE-D02
> v0.1.0 | 2026-12-13 | Status: pilot engineering guidance
> Language: English (canonical). Chinese reading aid: ARE-D02-developer-guide.zh.md.

## Entry point
Start with S02, S05, S08 and A01. This guide operationalizes A01, not a competing lifecycle. Apply ordinary software engineering (version control, design review, unit tests, deployment, monitoring). Add agent-specific task semantics, authorization, observation, recovery and verification. Pin the SDK, protocol, model/host where applicable, and target revision. Do not choose MCP without a value case.

## P0–P8 deliverables
| Stage | Developer action | Artifact and exit check |
| --- | --- | --- |
| P0 Value | Write a user task, acceptance oracle, baseline, alternatives | T01/T08; measurable goal or stop |
| P1 Capabilities | Inventory operations, dependencies, permitted effects, risks | T02; bounded capability scope |
| P2 Domain contracts | Define inputs, outputs, units, errors, postconditions, completeness | T03; deterministic and oracle tests |
| P3 Lifecycle | Model relevant fault, duplicate, stale, interruption, concurrency and stop conditions | T03; fault and actual state tests; justify N/A |
| P4 Authority | Authenticate and authorize at risk boundary, bound data access and irreversible effects | T04; negative authorization and permitted action tests before exposure |
| P5 Data and resources | Define provenance, freshness, pagination, input validation, budgets | T05; actual measurements and uncertainty |
| P6 Integration | Select interface and implement adapter over domain service | Pinned protocol and actual discovery/call; no protocol mandate |
| P7 Release | Check all applicable safety and protocol gates, independent task evidence, unresolved risks and explicit approval | T05; local/source/deployed distinctions |
| P8 Operate | Observe task and safety outcomes, changes and cost; rerun tests after material changes | T06/T09; retain, revise, scale or retire |

## Reference architecture
```mermaid
flowchart TD
 C[Agent host and MCP client] --> P[MCP adapter]
 P --> A[Authorization and policy]
 A --> T[Tool contract]
 T --> D[Domain service]
 W[Web interface] --> D
 D --> F[Files / database / API]
 O[Observability and evidence] -.-> P
 O -.-> A
 O -.-> T
 O -.-> D
```
This is a reference decomposition, not a universal topology. The website and agent interface share domain behavior; enforce authority at the actual risk-bearing boundary, including alternative entry points. Annotated read-only is not permission. A local process with synthetic public data and no write operations can intentionally have no identity service; real restricted records need a new authorization design.

## Tool design
Prefer operations corresponding to user goals, with explicit effect, units, constraints, authoritative source and uncertainty. Use bounded results with honest completeness and continuation where needed. Separate missing records from unavailable sources. Do not return success after an upstream failure. For effects, decide whether atomicity, idempotence, reconciliation, confirmation, cancellation or compensation is appropriate; never promise rollback of irreversible effects. Document why any mechanism is unnecessary. Use P02 and G01–G08, not a new universal tool count rule.

## Testing model
| Family | Evidence |
| --- | --- |
| Unit | Deterministic domain and boundary tests |
| Contract | Schema and semantic oracle, missing data and completeness |
| Protocol/integration | Real requests, tool discovery, negotiation and response envelopes against pinned profile |
| Safety | Denied operations, isolation, no prohibited effects |
| Reliability | Fault injection, stale/ambiguous results, actual state and recovery |
| Agent task | Real model/host natural-language tasks; record attempts, tool choices, outcomes and resources |
| Business acceptance | Predeclared reference independent of implementation; authoritative effect/read-back where relevant |
| Regression | Repeat relevant families on material changes |
Regression spans families. A green tool invocation is not task success. A reference answer authored separately from query code is not an independent external reviewer. For an actual model task, preserve all attempted trials and compare its answer to the oracle; no model run means UNKNOWN. For release, an unresolved applicable safety or critical task gate blocks that release; a documented N/A is not a pass.

## Worked example: parts lookup
Use [the reference project](../mcp/reference/parts/README.md). Its public fictional product export models one-to-many OE matching, missing fitment, bounded pagination and source failure. The native query and the MCP adapter use the same domain service. No private sales, pricing, stock, write or public network deployment is provided. Do not infer vehicle fitment or delivery. Follow the test commands, compare to fixed oracle cases, and inspect structured local evidence. Change the dataset and repeat tests before exposing a new version. This reference is a teaching fixture, not a production ERP or official product assessment.

## Reusable local evidence and handoff
The [developer reference toolkit](../mcp/reference/README.md) reuses one local evidence collector in two synthetic domains: parts lookup and ticket resolution. Its handoff maps selected observations to current criteria as candidates, preserves all official verdicts as UNKNOWN, and validates artifact hashes. It does not implement formal assessment or a general-purpose SDK. See toolkit commands and restrictions.

## Formal assessment and benchmark
For actual product assessment, obtain assigned scope and current criteria using are_get_assessment_scope, are_get_criteria and are_assessment_guide. Use authorized execution and current evidence contract; validate before one scoped private submission; publication is separate. Do not invent a receipt or mark unknowns passed. Local developer reports are not accepted as official findings by themselves. For research questions follow S07; use existing benchmark runners rather than treating deterministic unit tests as a model benchmark.

## Continuous engineering
Run the shared release gate with locked dependencies; retain commit, test outputs, source identity and limitations. Changes to data, dependencies, tool contracts, authorization, model or deployment require relevant retests. Monitor real task results and unresolved failures; measure actual value against P0 baseline. Local gate success does not establish remote deployment. Review and approval precede exposure.

## P0 shared evidence pilot
Use `node mcp/reference/shared-handoff.mjs parts` or `ticket` to run the reference verifier and generate a separate local host observation, companion and planning-only handoff. Review the [candidate contract](../evidence/shared/README.md). An observation digest alone is not a run identity; compare logical effects by identity, separate observed delivery from compliance, and record unknown/missing outcomes. No trust in a model-provided host record is implied.
