# ARE multilayer strategic architecture
> Document ID: ARE-D01
> v0.1.0 | 2026-12-13 | Status: WORKING_DRAFT / engineering guidance
> Language: English (canonical). Chinese reading aid: ARE-D01-strategic-architecture.zh.md.

## Purpose and authority
ARE extends, rather than replaces, software engineering. Its focus is software-side support for authorized, reliable and externally verifiable task completion. MCP is the first implementation profile, not the scope of ARE. A protocol-conformant tool can still fail a business task. A non-MCP interface can satisfy the same scoped outcome. S01–S10 and assigned active assessment profiles retain their authority; this document neither creates a new profile nor promotes a candidate research construct. Read [S10](../specification/05-governance/ARE-S10-specification-governance.md) for governance.

## Four layers, one evidence loop
| Layer | Responsibility | Existing authority | Outputs |
| --- | --- | --- | --- |
| Methodology | Conditional propositions, candidate quality model, scope, engineering guidance and falsification | S01–S10, P01/P02 | Versioned claims, requirements and applicability |
| Developer Framework | Design, implement, test, release, operate | A01 P0–P8, A03, T01–T06/T08/T09, D02 | Task contracts, implementation, test plans, native evidence |
| Assessment | Judge a declared target/task with evidence and review | S05, current scope, MCP_V55, NATIVE_PILOT, adopter pilot | Scoped findings, coverage, unknowns, remediation |
| Benchmark | Test mechanisms and hypotheses against credible controls | S07, agent-tool-design, failure-detection | Reproducible runs, effect estimates, uncertainty, counterexamples |

```mermaid
flowchart TD
 M[Methodology] --> D[Developer Framework]
 M --> A[Assessment]
 M --> B[Benchmark]
 D --> A
 D --> B
 A --> E[Scoped evidence and failures]
 B --> E
 E --> R[Independent review]
 R --> M
 R --> D
```
Do not prove a claim using its own criterion pass rate. Assessment judges scoped performance; benchmark studies mechanisms and incremental value. A benchmark condition, test, and independent system are different units. Do not merge unlike profiles or translate historical scores.

## Starting baseline and maturity
Baseline repository observed: 4ccc0f3dbca52cb2e4266443a6c61c22cf6e8ac3. The specification is a working draft, not a validated universal theory. A01 and templates already support adoption but need a coherent developer path. Assessment has executable product pilot rules (32 MCP, 32 native; 23 adopter separately), evidence workflow and protocol probing; evidence reliability, applicability, coverage and reviewer agreement still need study. Benchmarks include tool-design and failure detection v0.1/v0.2 (22 conditions: 12 retrieval, 4 simulated intent, 6 simulated fallback). These are exploratory, not independent confirmation. No percentage of overall completion is claimed.

## Minimum methodology baseline (M0)
Use S02 F1–F6 as scoped conditional propositions; do not treat the six candidate readiness attributes or resource efficiency as necessary, sufficient, independent or complete. Maintain the [claim ledger](methodology-baseline.json): assumptions, counterexamples, observable implications, source, status, owner and review disposition. Keep protocol requirements, risk-conditioned engineering invariants, implementation recommendations and experimental options separate. Equivalent mechanisms may satisfy the same invariant. No automatic authorization or release by score. A finding of UNKNOWN or BLOCKED is not a pass.

M0 is sufficient to start a bounded engineering pilot when language, terms, task, authority, risk, evidence and oracle are explicit and recommendations are linked to source status. It is not scientific validation. Advancement requires evidence and review under S10.

## Research programme
| S07 question | Method and decision |
| --- | --- |
| Necessity | Matched ablation; successful counterexample narrows the claim |
| Sufficiency | Hidden tasks and faults against systems meeting applicable constructs; residual failures challenge sufficiency |
| Independence | Factorial design, correlations and overlapping observations |
| Completeness | Independent failure taxonomy with unmapped failures preserved |
| Generalization | Replication across independent systems, agents, transports, tasks, risks and budgets |
| Incremental validity | Compare against credible ordinary engineering, not deliberately poor baselines only |
Preregister population, hypothesis, unit, matched conditions, allocation, seed, endpoints, effect size, sample justification, missingness/exclusions, stopping and negative-result policy. Primary outcomes: externally verified task success and severity-stratified unauthorized effects. Secondary: recovery, resources, human intervention, evidence coverage. Include all attempted runs, uncertainty and conflicts; independent review may retain, narrow, revise, reject or mark evidence insufficient.

## Engineering and assessment integration
D02 uses existing P0–P8 without mandating waterfall. Test from design onward; authorization precedes exposure. Apply protocol and business gates independently. Use current scope and criteria from the ARE MCP service for formal assessment; do not treat local development evidence as a submitted finding. Separate source, local runtime and deployed observations. Owner approval and safe redaction precede public publication; hashes show integrity, not truth.

## Roadmap and exit conditions
| Package | Gate |
| --- | --- |
| M0 baseline | Versioned ledger and scope; unresolved hypotheses remain visible; editorial alignment with active profiles |
| D0 developer guide and reference | From empty project to running local MCP, business oracle, negative tests, reproducible instructions, separate deployment/agent unknowns |
| A0 assessment integration | Current profile read at evaluation time, evidence validation and reviewed report; do not duplicate rules or publish automatically |
| B0 benchmark research | Preregistration, credible control, held-out data, multiple pinned configurations, independent replication and negative results |
| D1 reusable testing tooling | At least two different domains reuse test/evidence contracts; local and CI runs; nonzero failure exit; no false official findings |
| D2 continuous engineering | Regression on material changes; risk gates, explicit release, retest and traceability |
| v1.0 review | Independent reproduction, scoped review, unresolved risks, documented exclusions and approved release |
D0/A0/B0 may proceed in parallel after minimum M0. CLI and additional automation follow evidence of reuse rather than speculative command proliferation. The current increment is v0.1 guidance and a bounded reference, not completion of the research programme.

## Repository and language
Specification remains in specification/, adoption guides and claim ledger in adoption/, profile catalogs in data/, protocol probes in conformance/ and mcp/conformance/, studies in benchmark/, formal assessment in existing service and operations. Developer examples live in mcp/reference/. Use stable IDs, English as sole canonical language, version-tracked Chinese aids, no new legacy scoring fallback and no changes to immutable historical evidence.

## Verification boundaries
This architecture originates in the 2026-12-13 strategic discussion and S02/S05/S07/S08/A01, current scope, and failure detection documentation. It is an engineering plan, not a scientific result or certification. Runtime, deployment and independent model evidence must be reported separately. Public service and product profile changes require their own review.

## P0 evidence loop (candidate extension, 2026-12-13)
The [shared evidence contract](../evidence/shared/README.md) and [methodology evidence links](methodology-evidence-ledger.json) connect F1/F3/F4/F5 to controlled counterexamples and attributed external reports without revising the baseline's claim statuses. The [developer host-bound handoff](../mcp/reference/shared-handoff.mjs) demonstrates candidate evidence for two domains; all formal findings remain UNKNOWN. The benchmark separates claim/outcome matrices and decision delivery from answer correctness. This is a scoped pilot, not a validated security mechanism or formal assessment schema.
