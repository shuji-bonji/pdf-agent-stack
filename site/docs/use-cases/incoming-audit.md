---
description: Incoming PDF audit — how pdf-trust returns a Trust Report built on evaluate_policy's deterministic 4-value verdict, traced through a real audit of the Japanese official gazette
---

# Incoming PDF Audit

## Scenario

Before an incoming PDF (contract, invoice, government document, medical report) enters your
workflow, decide whether it is **genuine, untampered, and trustworthy**. The verdict is not an
LLM's impression — pdf-verify's deterministic rule engine (`evaluate_policy`) decides it: the
same file and the same profile always yield the same verdict.

Everything below is a **real measurement from 2026-09-04** (pdf-verify-mcp v0.26.0 /
pdf-reader-mcp v0.15.0; the Japanese official gazette, 2026-08-10 issue, and other
specimens under `docs/specimens/`).

## Cast

| Actor | Role |
|---|---|
| [pdf-trust Skill](/skills/pdf-trust) | Orchestration, explaining firedRules, recommending actions. **Never judges** |
| [pdf-verify](/mcp/pdf-verify) (required) | `evaluate_policy` (4-value verdict), signature verification, tamper detection, PAdES observation |
| [pdf-reader](/mcp/pdf-reader) (optional) | `locate_objects` — turns a changed object into "page + rectangle" |
| houki MCPs (optional) | Fetching the statutory grounds a profile requires |

## Sequence

```mermaid
sequenceDiagram
  actor U as User
  participant S as pdf-trust Skill
  participant V as pdf-verify
  participant R as pdf-reader
  participant H as houki-egov

  U->>S: Can I trust this PDF?
  S->>V: evaluate_policy(profile: government)
  Note over V: internally: verify_signatures /<br>verify_integrity / detect_pades_level
  V-->>S: verdict + firedRules + facts
  S->>V: verify_integrity(json) — identify post-signing changes
  V-->>S: revisions[].changes[] (object-level diff)
  S->>R: locate_objects([64, 65, 54])
  R-->>S: page + rect + basis
  S->>H: get_law(Public Records Management Act, Art. 6)
  H-->>S: statute text + source URL
  S-->>U: Trust Report (verdict, grounds, warnings, recommended actions)
```

## Prompt examples

- "Can I trust this PDF? Run an incoming audit: `/path/to/kanpo-20260810.pdf`"
- "Audit this contract from a counterparty. Their CA certificate is `/path/to/partner-ca.pem`" (→ profile: contract; the user sets the CA certificate in `PDF_VERIFY_TRUST_ANCHORS` or `trustAnchors` of the configuration file — it cannot be passed as an argument)
- "Check whether anything was written into it after signing" (→ the Phase 2.5 deep dive)

## Measured example — the official gazette (profile: government)

`evaluate_policy` returned **use_with_caution**. Two rules fired, on a server with no trust anchor set. On a server that has another CA set as an anchor, the first one becomes `POL-CAUTION-TRUST-UNTRUSTED` (checked with pdf-verify-mcp v0.36.2):

| Fired rule | Meaning |
|---|---|
| POL-CAUTION-TRUST-NOT-EVALUATED | Cryptographic integrity confirmed; **signer identity not evaluated** (no trust anchor is set) |
| POL-CAUTION-REVOCATION-UNKNOWN | No revocation data in the document — "not revoked" cannot be claimed |

Facts: `Signature1` (Cabinet Office) = **valid** / `e-timing EVIDENCE3161_1` (document timestamp) = **valid** / PAdES structure = B-B (T3 observation). The government profile's PDF/A check is recorded as "not performed" (the file is encrypted, so veraPDF cannot be given it).

`verify_integrity`: file 139,503 bytes, one incremental update. **+9,938 bytes** after `Signature1`'s signed range. The last signature (the document timestamp) covers the whole file, so `objectChangesAfterLastSignature` is empty. The +9,938-byte revision touched **six objects** (`changeCount: 6`), each carrying the `changeClass` that says what kind of change it is:

| Object | Change | `changeClass` | Role |
|---|---|---|---|
| 64 | added | form-fill | form field widget (`locate_objects`: p.1, `annotation-rect` 0×0) |
| 65 | added | signature | the signature dictionary itself — `role` is `document timestamp`, type **DocTimeStamp**; no place on any page |
| 54 | modified | form-fill | AcroForm dictionary (no place on any page) |
| 7 | modified | housekeeping | document catalog |
| 8 | modified | housekeeping | page object (its `/Annots` grew) |
| 5 | modified | housekeeping | type not readable |

This table was measured again with pdf-verify-mcp v0.36.2 (2026-12-13). With v0.26.0 the `changeClass` of object 65 was `unknown`; the other five rows, the file size, the number of incremental updates and the +9,938 bytes are the same.

The three housekeeping rows are what a permitted change necessarily drags along, which is why they are classified apart rather than counted as findings. The post-signing change is **the document timestamp itself**. Incremental updates are permitted in PDF (ISO 32000-2 §7.5.6). This table is what to look at, not proof of tampering.

::: details Call — evaluate_policy (government, no anchors)
- Measured: pdf-verify-mcp v0.26.0
- Specimen: `docs/specimens/kanpo-20260810-h01765-p1.pdf` (pass an absolute path)
- `profile`: `"government"`
- `response_format`: `"json"`

**Parameters**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/kanpo-20260810-h01765-p1.pdf",
  "profile": "government",
  "response_format": "json"
}
```

**Returned JSON** (`scope` and `notes` omitted)

```jsonc
{
  "profile": "government",
  "verdict": "use_with_caution",
  "firedRules": [
    { "ruleId": "POL-CAUTION-TRUST-NOT-EVALUATED", "verdict": "use_with_caution" },
    { "ruleId": "POL-CAUTION-REVOCATION-UNKNOWN", "verdict": "use_with_caution" }
  ],
  "facts": {
    "signatureCount": 1,
    "signatures": [
      { "fieldName": "Signature1", "verdict": "valid", "trust": "not_evaluated", "revocation": "unknown" },
      { "fieldName": "e-timing EVIDENCE3161_1", "verdict": "valid", "isDocumentTimestamp": true }
    ],
    "padesLevels": [{ "fieldName": "Signature1", "level": "B-B", "normativeBasis": "T3" }]
  }
}
```
:::

::: details Call — verify_integrity then locate_objects
Take object numbers from `verify_integrity`'s `revisions[1].changes` and pass them to `locate_objects`.

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/kanpo-20260810-h01765-p1.pdf",
  "object_numbers": [64, 65, 54],
  "response_format": "json"
}
```

```jsonc
{
  "objects": [
    { "objectNumber": 64, "found": true, "type": "Annot", "subtype": "Widget",
      "locations": [{ "page": 1, "rect": { "x1": 0, "y1": 0, "x2": 0, "y2": 0 }, "basis": "annotation-rect" }] },
    { "objectNumber": 65, "found": true, "type": "DocTimeStamp", "locations": [],
      "reason": "No page references this object, so it has no place on any page." },
    { "objectNumber": 54, "found": true, "locations": [],
      "reason": "No page references this object, so it has no place on any page." }
  ],
  "isEncrypted": true
}
```

The file is encrypted, so coordinates and types come back but field names are `null` (ISO 32000-1 §7.6.2).
:::

## Measured example — an encrypted PDF: what was measured vs. "not performed" (2026-09-16, second host)

The same gazette was audited from another host (Grok Build 1.0.30) with pdf-verify-mcp **v0.26.1**. In v0.26.0, `validate_conformance` on an encrypted PDF returned `INTERNAL_ERROR`; in v0.26.1 it returns `ENCRYPTED_PDF`, which reads as "not scored".

**What could be measured**

| Tool | Measured |
|---|---|
| `summarize` | `isEncrypted: true`; the key was derived from the empty user password. `textExtractability: "not_extractable"` (font `DFHSMinchoRPro6N-W3-Identity-V`, no ToUnicode) |
| `evaluate_policy` (government) | `use_with_caution`. `scope.encrypted: true`, `scope.authenticated: true`. `facts.conformance: null`. Advisory: PDF/A conformance could not be completed — **record it as "not performed", not as passed** |
| `validate_conformance` (pdfa-3b, default engine auto) | `code: "ENCRYPTED_PDF"`. Message: Document is encrypted; veraPDF cannot validate PDF/A against the file as received. No `compliant` field is returned |
| `validate_conformance` (same, `engine: "native"`) | `authoritativeValidation.performed: false` (reason `native_engine_requested`). `compliant: false`, 3 failed rules (no-encryption / xmp-declaration / output-intent). An observation by the built-in subset, not a veraPDF verdict |
| `set_metadata` (writer) | `code: "SIGNED_PDF"` (/ByteRange present). next_actions: preserveSignatures / allowBreakingSignatures. No file was written |

**Not performed (never recorded as passed)**

- The veraPDF PDF/A-3b score. It was refused with `ENCRYPTED_PDF`, so veraPDF did not run
- Unicode extraction of the body text: `not_extractable`. An empty extraction is not reported as "no text"

`facts.conformance: null` and `compliant: false` are different things. The former is "not observed"; the latter is "observed and failed".

Full report: [eval/hosts/grok-build/reports/UC10.md](https://github.com/shuji-bonji/pdf-agent-stack/blob/main/eval/hosts/grok-build/reports/UC10.md) (Japanese)

## How to read the results

- **Code decides the verdict.** `use_with_caution` does not mean "suspicious" — integrity is
  confirmed; identity evaluation and revocation are simply not done yet. Set the CA on the server as a
  trust anchor and get revocation to good, and the verdict rises to `trust_and_use`
  ([measured: a pair of specimens differing only in a CRL](/skills/pdf-trust))
- **Never mix "absent" with "unknown".** revocation: unknown is not "not revoked". A check that
  could not be measured is recorded as "not performed" — never as passed
- A PAdES level is a **structural observation** (T3): "the structure matches B-B", never "PAdES-conformant"
- Statutory grounds are quoted from the houki MCPs' **original text**, never from memory

## Re-run on a second host (2026-09-15, Grok Build 1.0.30)

With pdf-verify-mcp v0.26.0 / pdf-reader-mcp v0.15.1, three specimens were audited: an unsigned contract (`human_review_required`, `POL-REVIEW-UNSIGNED-REQUIRED`), a self-signed PAdES specimen (`use_with_caution`, structure B-T) and the gazette above (`use_with_caution`, structure B-B). Calling the same file with the same profile twice returned identical `verdict` and `firedRules`. Report: [UC01.md](https://github.com/shuji-bonji/pdf-agent-stack/blob/main/eval/hosts/grok-build/reports/UC01.md) (Japanese)
