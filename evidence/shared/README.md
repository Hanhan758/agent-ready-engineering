# Shared task evidence contract — candidate v0.1
Status: working draft for AAIF D2 collaboration, not an adopted standard, security attestation, or active ARE assessment schema.

## Purpose
An answer can be correct without having a justified basis. Two different runs can have identical application trace bytes. A valid reference can reach an audit step but not the answer step, or be delivered too late. Preserve answer correctness, claimed success, intent evidence, delivery, and actual effects separately.

## Records and trust boundary
A trusted host (or separate evaluator with authorized host observations) assigns run_id, trial_id and task_sha256 before execution. Task digest covers the fixed task and evaluator-side case identity/constraints; never disclose hidden answer keys to the agent. Submission has an event ID, producing step, host order and answer digest. Messages have event IDs, source (request, prior_context, clarification), decision digest, and order. Delivery events reference messages and a receiving step. All orders are unique within the host record and refer to a single host-observed causal sequence, not wall-clock timestamps. If order, delivery or a reference cannot be observed, record unknown/missing rather than infer it.

The companion binds identity, trace digest, submission event, step and answer digest to a specific host-observed message and delivery. Validate against an independently acquired host record, not one provided by the same untrusted companion. A digest is integrity, not authorship, identity, truth or evidence of actual use. This prototype uses deterministic sorted-key JSON serialization for its restricted JSON values, not an interoperable canonicalization standard; agree on canonical bytes and signing/transport separately before normative use. The model is not trusted to supply the host record. A trusted host may itself be wrong; this prototype does not authenticate or attest hosts.

The verifier distinguishes missing companion, unresolved intent, invalid shape, binding mismatch, invalid reference, wrong step, late delivery, wrong decision and timely delivery. Timely delivery does not prove internal compliance. The oracle compares the actual answer against separately specified expected output. Paired all/urgent cases help falsify fixed-output implementations; correctness alone does not prove an internal causal mechanism. Report necessary versus redundant clarification separately.

## Outcome
Report a 2×2 claimed_solved × verified_task_success matrix for eligible boolean finals per planned group. Four cells sum to eligible finals; missing/non-adjudicable outcomes separately. Rates use planned denominator. Keep tool errors, rejected calls and attempts separate. For state changes compare expected and observed multisets by logical effect identity, with a bounded complete observation window; no aggregate cancellation, incomplete observation is UNKNOWN. Do not promote local evidence to formal assessment or certification.

## Reproduce
```sh
node --test evidence/shared/contract.test.mjs
node benchmark/failure-detection/v03/replay.mjs
node evidence/shared/vectors.mjs
```
The public vector pack is generated from deterministic fixtures, not real model runs. Each vector contains an independent synthetic host record, companion, answer and expected status. Swap both intact companions between two identical-trace all-items runs, one timely and one late; both answers stay correct and both swaps must fail. Negative cases include wrong receiver, missing, unresolved and modified reference. Use the fixed vectors to compare independently implemented readers. In a real host implementation, obtain host identity and events independently; constructing a host from a companion is prohibited.

## Collaboration sources
- [AAkhtanin: claim/outcome matrix](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7615975025)
- [Rafael: six cases, source and evidence order](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7618152862)
- [Radiolaria deterministic prior-context experiment](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7635861166)
- [RumoKit 36 reported sessions](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7654223699)
- [AAkhtanin: swap test](https://github.com/aaif/wg-accuracy-and-reliability/issues/22#issuecomment-7671040077)
- [Durable execution logical effect multiplicities](https://github.com/aaif/wg-accuracy-and-reliability/pull/18#issuecomment-7606763792)

The external reports are attributed observations, not ARE-reproduced executions. The shared protocol is proposed for review, not accepted by those contributors yet.
