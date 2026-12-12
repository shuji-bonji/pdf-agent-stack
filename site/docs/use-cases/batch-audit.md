---
description: Batch audit — run evaluate_policy over many PDFs for a deterministic triage, then deep-dive only the problem files. Measured on 5 specimens producing all 4 verdicts
---

# Batch Audit

## Scenario

Audit a whole folder of received PDFs and spend human attention **only on the problem files**.
First run `evaluate_policy` over everything to triage; deep-dive only reject /
human_review_required — deep-diving everything wastes time and context.

Below is a **real measurement from 2026-09-04** (pdf-verify-mcp v0.26.0; 5 specimens, producing all four verdicts).

## Cast

| Actor | Role |
|---|---|
| [pdf-trust Skill](/skills/pdf-trust) | Batch orchestration, summary table, per-file sheets only for problems |
| [pdf-verify](/mcp/pdf-verify) | `evaluate_policy` over every file (deterministic = reproducible) |

## Sequence

```mermaid
sequenceDiagram
  actor U as User
  participant S as pdf-trust Skill
  participant V as pdf-verify

  U->>S: Audit every PDF in this folder
  loop every file
    S->>V: evaluate_policy(profile)
    V-->>S: verdict + firedRules
  end
  S-->>U: summary table (all files)
  Note over S: only reject / human_review_required
  S->>V: verify_signatures / verify_integrity (deep dive)
  S-->>U: per-file sheets + recommended actions
```

## Prompt examples

- "Run an incoming audit on every PDF under `/received/2026-08/`. Invoices as financial"
- "These 30 from partner A — here's their CA certificate. Judge them all"
- "For the rejects only: what exactly is broken?"

## Measured example — the 5-specimen summary

| Specimen | Profile | Verdict |
|---|---|---|
| `selfmade-pades-crl.pdf` | general | `trust_and_use` (no rules fired; revocation `good`; structure B-LTA) |
| `kanpo-20260810-h01765-p1.pdf` | government | `use_with_caution` (`POL-CAUTION-TRUST-UNTRUSTED`, `POL-CAUTION-REVOCATION-UNKNOWN`; its chain reaches neither of the two anchors that were set) |
| `selfmade-pades-lta.pdf` | general | `use_with_caution` (`POL-CAUTION-REVOCATION-UNKNOWN`; structure B-T) |
| `publish-demo-invoice.pdf` (unsigned) | contract | `human_review_required` (`POL-REVIEW-UNSIGNED-REQUIRED`) |
| `selfmade-tampered.pdf` | general | `reject` (`POL-REJECT-INVALID`; both Sig1 and the document timestamp `invalid`) |

This table was measured again with pdf-verify-mcp v0.36.2 (2026-12-13), with `PDF_VERIFY_TRUST_ANCHORS` set to a folder holding `selfmade-ca.pem` and `selfmade-ca2.pem`. Trust anchors are not a tool argument: the person who starts the server sets them (pdf-verify-mcp 0.36.0 or later; the environment variable `PDF_VERIFY_TRUST_ANCHORS`, or `trustAnchors` in the configuration file). The `trust_anchors` argument of 0.35.1 and earlier is not accepted (passing it returns `Unrecognized key: "trust_anchors"`). **The anchors that are set apply to every call of that server.** With no anchor at all, every document is `trust: "not_evaluated"`. With even one, a document whose chain does not reach it becomes `"untrusted"`, and `POL-CAUTION-TRUST-UNTRUSTED` fires in place of `POL-CAUTION-TRUST-NOT-EVALUATED`.

With other settings the same five specimens give:

| Specimen | No anchors | `selfmade-ca2.pem` only | `selfmade-ca.pem` only |
|---|---|---|---|
| `selfmade-pades-crl.pdf` | `use_with_caution` (TRUST-NOT-EVALUATED) | `trust_and_use` | `use_with_caution` (TRUST-UNTRUSTED, REVOCATION-UNKNOWN) |
| `kanpo-20260810-h01765-p1.pdf` | `use_with_caution` (TRUST-NOT-EVALUATED, REVOCATION-UNKNOWN) | `use_with_caution` (TRUST-UNTRUSTED, REVOCATION-UNKNOWN) | same |
| `selfmade-pades-lta.pdf` | `use_with_caution` (TRUST-NOT-EVALUATED, REVOCATION-UNKNOWN) | `use_with_caution` (TRUST-UNTRUSTED, REVOCATION-UNKNOWN) | `use_with_caution` (REVOCATION-UNKNOWN) |
| `publish-demo-invoice.pdf` | `human_review_required` | same | same |
| `selfmade-tampered.pdf` | `reject` | same | same |

The CRL specimen reaches `trust_and_use` only when `selfmade-ca2.pem` is among the anchors.

Only 2 of 5 files need a deep dive (review / reject). On reject, facts show both Sig1 and the document timestamp as `invalid`.

::: details Call — evaluate_policy × 5
Specimens under `docs/specimens/` (pass absolute paths). `response_format`: `"json"`. The server was started with `PDF_VERIFY_TRUST_ANCHORS` set to a folder holding the two CA certificates; no call carries an anchor argument.

```jsonc
// trust_and_use
{ "file_path": "…/selfmade-pades-crl.pdf", "profile": "general", "response_format": "json" }

// use_with_caution (gazette)
{ "file_path": "…/kanpo-20260810-h01765-p1.pdf", "profile": "government", "response_format": "json" }

// use_with_caution (no CRL)
{ "file_path": "…/selfmade-pades-lta.pdf", "profile": "general", "response_format": "json" }

// human_review_required
{ "file_path": "…/publish-demo-invoice.pdf", "profile": "contract", "response_format": "json" }

// reject
{ "file_path": "…/selfmade-tampered.pdf", "profile": "general", "response_format": "json" }
```

Returned `verdict` values match the table. The same file, the same `profile` and the same anchor setting always yield the same verdict.
:::

## How to read the results

- **Same file + same profile = same verdict, always.** Independent of the model and the day —
  reproducibility lives in the rule engine
- Sort by the summary verdicts; **attach per-file sheets only to problems** (kinder to the reader too)
- Profiles can vary per file type (invoices = financial, contracts = contract)
- When everything clusters at `use_with_caution`, the usual cause is that no trust anchor is set —
  obtain the CA certificate and set it on the server, and documents whose chain reaches it gain
  identity evaluation. Documents whose chain does not reach it become `untrusted`, which is a
  different answer from "not evaluated"

## Re-run on a second host (2026-09-15, Grok Build 1.0.30)

With pdf-verify-mcp v0.26.0, `evaluate_policy` ran over 5 specimens (unsigned contract / unsigned invoice / unsigned report / gazette / tampered specimen) and produced all four verdicts: 1 `human_review_required`, 3 `use_with_caution` (`POL-CAUTION-UNSIGNED`, or TRUST-NOT-EVALUATED + REVOCATION-UNKNOWN) and 1 `reject` (`POL-REJECT-INVALID`). Per-file sheets were written for the review and reject files only. Report: [UC06.md](https://github.com/shuji-bonji/pdf-agent-stack/blob/main/eval/hosts/grok-build/reports/UC06.md) (Japanese)
