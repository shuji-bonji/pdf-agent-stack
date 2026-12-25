---
description: "Tools reference for pdf-verify-mcp v0.48.1 — parameters, types, defaults and returns of all 7 tools, generated from the server's tools/list."
---

# pdf-verify-mcp — Tools Reference

<!-- GENERATED FILE — do not edit. Parameters and returns: the server. Worked examples: scripts/reference-examples/. -->

::: info
Auto-generated from the `tools/list` handshake of **v0.48.1** (7 tools). Do not edit by hand — regenerate with `node scripts/generate-reference.mjs`.
:::

**This page is the generated reference** — every tool's parameters, types, defaults and returns, transcribed from the server's `tools/list` (the source of truth is the server itself). For the server's responsibilities, boundaries and how to use it, see the [guide page](/mcp/pdf-verify).

::: info `scope` is not a verdict
Every report begins with `scope`: whether the cross-reference chain could be walked to the end (`chainStop`), and whether this tool rebuilt the cross-reference table (`reconstructed`). When `reconstructed` is true, the table is this tool's reconstruction, not the one the file carries. Read it before the verdict — "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.
:::

## Tools

| Tool | Summary |
|---|---|
| [`verify_signatures`](#verify-signatures) | Cryptographically verify the digital signatures in a PDF document. |
| [`verify_integrity`](#verify-integrity) | Verify the integrity of a signed PDF: detect tampering and modifications after signing (incremental updates, DocMDP certification violations). |
| [`detect_pades_level`](#detect-pades-level) | Detect (observe) which PAdES baseline level (ETSI EN 319 142) the structure of each signature matches. |
| [`identify_conformance`](#identify-conformance) | Identify declared PDF/A (pdfaid) and PDF/UA (pdfuaid) conformance in a PDF's XMP metadata. |
| [`validate_conformance`](#validate-conformance) | Validate a PDF against a PDF/A flavour (ISO 19005, archiving) or a PDF/UA flavour (ISO 14289, accessibility). |
| [`validate_clauses`](#validate-clauses) | Validate a PDF against ISO 32000-1/-2 clauses: checks constraints mapped from those clauses — the body of the PDF specification itself, not PDF/A or PDF/UA. |
| [`evaluate_policy`](#evaluate-policy) | Evaluate a trust policy over the verification facts and produce a deterministic 4-value trust verdict (trust_and_use / use_with_caution / human_review_required / reject) for a PDF. |

## verify_signatures

**Verify PDF Digital Signatures (cryptographic)**

Cryptographically verify the digital signatures in a PDF document.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true checks a file over the size limit (PDF_VERIFY_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_VERIFY_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |
| `checkRevocation` | `"none"` \| `"embedded"` \| `"online"` | no | `"embedded"` | Revocation checking: "none", "embedded" (OCSP/CRL data inside the PDF/CMS, default), or "online" (additionally query OCSP responders and CRL distribution points over HTTP). |
| `revocationFreshness` | integer (0–9007199254740991) | no | `86400` | Seconds before the validation time that a CRL / OCSP response may have been issued (thisUpdate) and still support "good". Default 86400 (24 h); 0 accepts only data issued at or after the validation time. Older data gives "unknown". |
| `password` | string | no |  | Password for an encrypted PDF. Omit for permission-encrypted PDFs (an empty user password is tried automatically). |

### Returns

When `scope.reconstructed` is true, a signature the rebuild did not reach is absent from the list. A short or empty list is not proof that the file carries no other signatures.

An object of the form { scope, signatures: [...] }. The top level changed from an array to an object in v0.21.0 - read .signatures for the list. signatures is null - not [] - when the document is encrypted and the key could not be derived (supply password); note then says why. [] means the fields were looked for and none is signed (v0.35.0). signatures is also null when object definitions follow the last %%EOF marker (scope.afterEof.objects of 1 or more) and no signature was found: an incremental update was probably cut short and only the revision before it was read. When signatures were found in such a file they are listed, and note says a later signature or change may be missing.

Size (v0.29.0): a JSON response is never cut by length. At most 32 signature fields are verified (file order); when the file has more, signaturesTruncated = { returned, total } is set and the remaining fields are NOT verified — evaluate_policy verifies every field. A markdown response is cut at 50,000 characters with a visible marker.

Every report begins with file_path (the path as received, so answers to side-by-side calls can be matched to their inputs; markdown shows it as "File:" under the heading), then a "scope" object - how far the reading got, not a verdict: whether the cross-reference chain could be walked to the end (chainStop), whether this tool had to rebuild the cross-reference table itself (reconstructed - when true, the table is this tool's reconstruction and not the one the file carries), how many objects and sections were read, and whether an encrypted document could be opened. Read it before the verdict: "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.

Per-signature verdict ('valid' / 'invalid' / 'indeterminate'), trust status ('trusted' / 'untrusted' / 'not_evaluated' with certificate path), revocation status ('good' / 'revoked' / 'revoked_after_validation_time' / 'unknown' / 'not_checked'; 'not_checked' when checkRevocation is 'none') with source, origin ('dss' / 'cms_signed_data' / 'cms_revocation_info_archival'), revocationTime, thisUpdate and nextUpdate, per-intermediate-CA results in trust.chainRevocation, validationTime ({ time, source: 'signature_timestamp' | 'document_timestamp' | 'current_time' }), and signature timestamp verification.

Validation time: a verified timestamp (the signature's own, else the earliest document timestamp covering it) or, without one, the current time. The CMS signingTime attribute is written by the signer and is never used. A revoked signer certificate makes the verdict 'indeterminate' unless a timestamp proves the signature predates the revocation (then the status is 'revoked_after_validation_time' and the verdict is unchanged). CRLs and OCSP responses whose signatures cannot be verified, that expired before the validation time, or that were issued more than revocationFreshness seconds before it give 'unknown'.

Note: without trust anchors configured by the user, trust is reported as not_evaluated — a 'valid' verdict then means cryptographic integrity, not signer identity assurance.

Complements pdf-reader-mcp's inspect_signatures, which inspects structure only.

::: warning `valid` is not identity
`verdict` (cryptographic match), `trust` (certificate chain) and revocation are independent. With no trust anchor set on the server (`PDF_VERIFY_TRUST_ANCHORS`, or `trustAnchors` in the configuration file; since 0.36.0 they cannot be passed as an argument), `trust` stays `not_evaluated`. That `valid` means the digest matched; it does not prove the signer is who they claim to be.
:::

::: details Worked example — "Is this signature cryptographically valid?" (on a server with a trust anchor set)
- Measured: v0.26.0 (the argument shape, and `trust`, `revocation` and `bytesAfterSignedRange` below, were checked with v0.36.2)
- Specimen: `docs/specimens/selfmade-pades-lta.pdf` (pass an absolute path)
- Trust anchor: `docs/specimens/selfmade-ca.pem` (set with `PDF_VERIFY_TRUST_ANCHORS` when the server is started)
- `responseFormat`: `"json"`
- `checkRevocation`: `"embedded"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/selfmade-pades-lta.pdf",
  "checkRevocation": "embedded",
  "responseFormat": "json"
}
```

**Returned JSON** (`cms` detail and the document-timestamp signature omitted)

```jsonc
{
  "scope": { "chainStop": { "kind": "complete" }, "reconstructed": false, "objects": 38 },
  "signatures": [
    {
      "fieldName": "Sig1",
      "subFilter": "ETSI.CAdES.detached",
      "verdict": "valid",
      "trust": {
        "status": "trusted",
        "certificatePath": [
          "C=JP, O=PDF Agent Stack Test, CN=Test TSA",
          "C=JP, O=PDF Agent Stack Test, CN=Test Root CA"
        ]
      },
      "revocation": {
        "status": "unknown",
        "detail": "No embedded revocation information found …"
      },
      "coversEntireFile": false,
      "bytesAfterSignedRange": 17188
    }
  ]
}
```

If `revocation.status` is `unknown`, you cannot say the certificate is not revoked.
:::

## verify_integrity

**Verify PDF Integrity (tamper detection)**

Verify the integrity of a signed PDF: detect tampering and modifications after signing (incremental updates, DocMDP certification violations).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true checks a file over the size limit (PDF_VERIFY_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_VERIFY_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Every report begins with file_path (the path as received, so answers to side-by-side calls can be matched to their inputs; markdown shows it as "File:" under the heading), then a "scope" object - how far the reading got, not a verdict: whether the cross-reference chain could be walked to the end (chainStop), whether this tool had to rebuild the cross-reference table itself (reconstructed - when true, the table is this tool's reconstruction and not the one the file carries), how many objects and sections were read, and whether an encrypted document could be opened. Read it before the verdict: "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.

Size (v0.29.0): revisions lists at most 32 revisions (newest first) and 25 changes per revision; revisionsTruncated / changesTruncated say when a list was cut. revisionCount and revisionChain cover the whole walk. JSON is never cut by length.

signatureCount counts signatures and leaves out document timestamps, which are counted in documentTimestampCount (v0.35.0: the same meaning as evaluate_policy facts.signatureCount).

Integrity report, including revisionChain: { status, missing } — read it before treating the revision list as the file's whole history — and revisionCountAgreement: { status, causes } — read it before quoting revisionCount as the number of times the file was saved. Note that incremental updates after signing are legal in PDF (adding signatures, DSS/LTV data) — findings indicate what to review, not automatically tampering.

::: warning An incremental update is not tampering
Adding a signature, DSS or a document timestamp is legal in PDF. What comes back is what to review, not an automatic finding of tampering.
:::

::: warning Not walking the xref chain is not the same as nothing having changed
When the chain cannot be walked the result is `null`, not an empty array. Reading "could not walk" as "unchanged" states as settled a fact that was never established.
:::

::: details Worked example — "What was written after signing?"
- Measured: v0.26.0
- Specimen: `docs/specimens/selfmade-pades-lta.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/selfmade-pades-lta.pdf",
  "responseFormat": "json"
}
```

**Returned JSON** (`revisions` omitted)

```jsonc
{
  "scope": { "chainStop": { "kind": "complete" }, "reconstructed": false },
  "revisionCount": 4,
  "incrementalUpdateCount": 3,
  "signatureCount": 2,
  "lastSignatureCoversFile": false,
  "hasDss": true,
  "objectChangesAfterLastSignature": [
    { "objectNumber": 2, "change": "modified", "type": "Catalog", "changeClass": "housekeeping" },
    { "objectNumber": 34, "change": "modified", "role": "DSS / validation-related data", "changeClass": "signature" }
  ],
  "notes": [
    "Bytes exist after the last signed range. Incremental updates after signing are legal in PDF …"
  ]
}
```

Changed object numbers can be passed to pdf-reader-mcp's `locate_objects`.
:::

## detect_pades_level

**Detect PAdES Baseline Level**

Detect (observe) which PAdES baseline level (ETSI EN 319 142) the structure of each signature matches.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true checks a file over the size limit (PDF_VERIFY_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_VERIFY_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

An object of the form { scope, levels: [...] }. The top level changed from an array to an object in v0.21.0 - read .levels for the list.

Size (v0.29.0): at most 32 signatures are listed; levelsTruncated = { returned, total } says when the list was cut. JSON is never cut by length.

Every report begins with file_path (the path as received, so answers to side-by-side calls can be matched to their inputs; markdown shows it as "File:" under the heading), then a "scope" object - how far the reading got, not a verdict: whether the cross-reference chain could be walked to the end (chainStop), whether this tool had to rebuild the cross-reference table itself (reconstructed - when true, the table is this tool's reconstruction and not the one the file carries), how many objects and sections were read, and whether an encrypted document could be opened. Read it before the verdict: "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.

Per-signature level with evidence (signature timestamp, DSS, VRI, document timestamp presence).

Note: B-LT / B-LTA additionally require that the DSS revocation data actually covers the signer certificate (content-level LTV validation); otherwise the level is capped at B-T.

::: warning T3 — do not write "conforms"
ETSI EN 319 142 is not in the corpus, and there is no third-party validator. The result is "the structure matches B-T", never "conforms to PAdES B-T". Every report carries `normativeBasis: "T3"`.
:::

::: details Worked example — "Which PAdES level does the structure match?"
- Measured: v0.26.0
- Specimen: `docs/specimens/selfmade-pades-lta.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/selfmade-pades-lta.pdf",
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "levels": [
    {
      "fieldName": "Sig1",
      "subFilter": "ETSI.CAdES.detached",
      "isPades": true,
      "level": "B-T",
      "normativeBasis": "T3",
      "evidence": {
        "hasSignatureTimestamp": true,
        "hasDss": true,
        "hasVri": true,
        "hasDocumentTimestamp": true
      },
      "ltv": { "revocationDataCoversSigner": false },
      "notes": [
        "DSS is present but its revocation data does not cover the signer certificate — level capped at B-T."
      ]
    }
  ]
}
```

DSS without revocation data that covers the signer certificate does not raise the level to B-LT.
:::

## identify_conformance

**Identify PDF/A / PDF/UA Declarations**

Identify declared PDF/A (pdfaid) and PDF/UA (pdfuaid) conformance in a PDF's XMP metadata.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true checks a file over the size limit (PDF_VERIFY_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_VERIFY_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Every report begins with file_path (the path as received, so answers to side-by-side calls can be matched to their inputs; markdown shows it as "File:" under the heading), then a "scope" object - how far the reading got, not a verdict: whether the cross-reference chain could be walked to the end (chainStop), whether this tool had to rebuild the cross-reference table itself (reconstructed - when true, the table is this tool's reconstruction and not the one the file carries), how many objects and sections were read, and whether an encrypted document could be opened. Read it before the verdict: "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.

Declared PDF/A part/conformance level and PDF/UA part, plus the PDF version.

xmpNamespaces (v0.31.0): every namespace the packet declares, each marked predefined (XMP Specification / ISO 19005), describedByExtensionSchema (a pdfaSchema:namespaceURI in the packet names it), and known (what this family can say it is — e.g. the W3C TDMRep namespace, or pdfuaid). A PDF/A declaration together with a namespace that is neither predefined nor described is what a PDF/A validator reports under ISO 19005-2 6.6.2.3 (19005-1 6.7.8); the note says so, as a declaration-level observation, not a validation result.

IMPORTANT: This tool only IDENTIFIES the declared conformance — a declaration does not guarantee actual conformance. For real PDF/A rule checking use the validate_conformance tool (native rule subset, or veraPDF when installed).

::: warning A declaration is not evidence
This tool **reads** pdfaid / pdfuaid in XMP. "I am PDF/A" written in the file is not the same as meeting the standard. Rule checking is [`validate_conformance`](#validate-conformance).
:::

::: details Worked example — "Does it claim PDF/A or PDF/UA?"
- Measured: v0.26.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "hasXmp": true,
  "pdfA": { "part": "3", "conformance": "B" },
  "pdfUa": { "part": "1" },
  "pdfVersion": "1.7",
  "notes": [
    "This tool identifies declared conformance only; it does not validate actual conformance.",
    "Document declares PDF/A-3b.",
    "Document declares PDF/UA-1."
  ]
}
```
:::

## validate_conformance

**Validate PDF/A and PDF/UA Conformance**

Validate a PDF against a PDF/A flavour (ISO 19005, archiving) or a PDF/UA flavour (ISO 14289, accessibility).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true checks a file over the size limit (PDF_VERIFY_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_VERIFY_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |
| `flavour` | string | no |  | Flavour to validate against. PDF/A: "pdfa-1b", "pdfa-1a", "pdfa-2b", "pdfa-2u", "pdfa-3b", etc. PDF/A-4 takes no conformance level — use "pdfa-4", or "pdfa-4e" / "pdfa-4f" for the variants ("pdfa-4b" does not exist). PDF/UA: "pdfua-1", "pdfua-2". Omit to use the document's XMP declaration (PDF/A takes precedence when both are declared; falls back to pdfa-2b). |
| `engine` | `"auto"` \| `"native"` \| `"verapdf"` | no | `"auto"` | Validation engine: "auto" (veraPDF when installed, else native subset), "verapdf" (require veraPDF), "native" (built-in rule subset). |
| `password` | string | no |  | Password for an encrypted PDF. Omit for permission-encrypted PDFs (an empty user password is tried automatically). PDF/UA: the decrypted document is judged; without a derivable key the structure-dependent rules are reported as not checked. PDF/A: encryption itself is a violation, so the file as received is never judged by veraPDF; without a derivable key the call returns ENCRYPTED_PDF whatever the engine (detail.keyDerived: false). |

### Returns

Every report begins with file_path (the path as received, so answers to side-by-side calls can be matched to their inputs; markdown shows it as "File:" under the heading), then a "scope" object - how far the reading got, not a verdict: whether the cross-reference chain could be walked to the end (chainStop), whether this tool had to rebuild the cross-reference table itself (reconstructed - when true, the table is this tool's reconstruction and not the one the file carries), how many objects and sections were read, and whether an encrypted document could be opened. Read it before the verdict: "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.

Size (v0.29.0): violations lists at most 200 entries; failedRules and compliant are computed over all of them and violationsTruncated = { returned, total } says when the list was cut. JSON is never cut by length.

Per-rule results with ISO clause references.

| Engine | `compliant` |
| --- | --- |
| veraPDF | `true` / `false` |
| native | `false` = a decisive violation; `null` = no violation in the checked subset (not certification) |

| PDF/UA native `severity` | Meaning |
| --- | --- |
| `error` | proves non-conformance |
| `warning` | needs human review |

For an encrypted PDF that cannot be decrypted, structure-dependent PDF/UA rules are reported in skippedRules (not checked) rather than as violations. The PDF/A font-embedding rule looks at fonts that are actually rendered (text rendering mode 3 is invisible and needs no embedded program, ISO 32000-2 9.3.6); when the content streams cannot be read far enough to tell, that rule is reported in skippedRules instead of guessing.

Note: PDF/UA cannot be fully decided by machine — whether alt text is *present* is checkable, whether it is *meaningful* is not. Use pdf-reader-mcp's inspect_tags to examine the structure tree itself.

::: warning T2 (PDF/A) — stop at "veraPDF judged it COMPLIANT"
ISO 19005 is not in the corpus. A PDF/A result is veraPDF's judgment. Do not write "conforms to ISO 19005".
:::

::: warning Machines cannot judge whether PDF/UA alt text means anything
Whether alt text **exists** can be checked. Whether it **means** something needs a human.
:::

::: details Worked example — "How did veraPDF judge PDF/UA-1?"
- Measured: v0.26.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `flavour`: `"pdfua-1"`
- `responseFormat`: `"json"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "flavour": "pdfua-1",
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "engine": "verapdf",
  "authoritativeValidation": { "performed": true, "validator": "verapdf", "version": "1.30.0" },
  "flavour": "PDF/UA-1",
  "compliant": true,
  "checkedRules": 106,
  "passedRules": 106,
  "failedRules": 0,
  "violations": [],
  "notes": [
    "Validated by veraPDF … — authoritative result.",
    "Machine validation cannot judge whether alt text and reading order are semantically appropriate; human review remains necessary."
  ]
}
```

The same specimen with `flavour: "pdfa-3b"` was 146/146, `compliant: true`, veraPDF 1.30.0. For PDF/A write "veraPDF judged it COMPLIANT".
:::

## validate_clauses

**Check ISO 32000 Clause Constraints**

Validate a PDF against ISO 32000-1/-2 clauses: checks constraints mapped from those clauses — the body of the PDF specification itself, not PDF/A or PDF/UA.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true checks a file over the size limit (PDF_VERIFY_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_VERIFY_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |
| `domains` | string[] | no |  | Constraint domains to apply. Omit to apply all bundled domains (font-embedding, document-metadata, annotation, logical-structure). |
| `given` | object | no |  | Facts that are NOT in the file but are needed to decide some clauses, e.g. { "isSubset": true }. A clause whose applicability depends on a missing fact is reported as needs_external_fact — it is never defaulted into a pass. |

### Returns

Every report begins with file_path (the path as received, so answers to side-by-side calls can be matched to their inputs; markdown shows it as "File:" under the heading), then a "scope" object - how far the reading got, not a verdict: whether the cross-reference chain could be walked to the end (chainStop), whether this tool had to rebuild the cross-reference table itself (reconstructed - when true, the table is this tool's reconstruction and not the one the file carries), how many objects and sections were read, and whether an encrypted document could be opened. Read it before the verdict: "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.

Size (v0.29.0): results lists at most 200 entries (file order); violations and notDecided are counted over all of them and resultsTruncated = { returned, total } says when the list was cut. JSON is never cut by length.

Per-constraint results with the clause IDs they come from.

| Status | Meaning |
| --- | --- |
| `pass` | nothing in this constraint could be disproved |
| `fail` | disproved, with the fact and its measured value |
| `not_applicable` | the clause does not apply to this document |
| `needs_external_fact` | a fact outside the file was not supplied, so it was not decided (never defaulted to pass) |

Because these are T1 clauses, a failure can be stated plainly and the clause ID quoted — retrieve the wording with pdf-spec-mcp's get_requirements. Failures marked as traces are different: the clause addresses the PDF *processor*, so the file only shows that someone broke it, not that the last writer did.

Some failures carry a Context note. Those clauses are real and the failure is real, but the industry deviates from them deliberately — text markup QuadPoints are written in Z order by nearly every writer because following the clause literally breaks rendering in major viewers. Pass the context on; a failure reported without it reads as a defect.

Every result also carries `observation` — how far the reading got: whether the revision chain could be walked to the end, how many objects the cross-reference tables list, and whether the page tree was reached. **This is the scope of the verdict, not a verdict.** A subject count of zero means "not looked at" when the page tree was not reached; a chain that stopped early means the constraints were applied to part of the file. Read it before the numbers.

**A result with no failures is not proof of conformance** — only that nothing in the bundled constraints could be disproved.

::: warning No failures ≠ conformance
Only the bundled constraints are looked at. Absence of failures is not proof of conformance.
:::

::: details Worked example — "Can ISO 32000 metadata clauses be disproved?"
- Measured: v0.26.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `domains`: `["document-metadata"]`
- `responseFormat`: `"json"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "domains": ["document-metadata"],
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "constraintsVersion": "0.6.1",
  "tables": [{ "name": "document-metadata", "version": "1" }],
  "results": [
    { "constraintId": "CT-META-1", "target": "(document)", "status": "pass" },
    { "constraintId": "CT-META-6", "target": "(document)", "status": "not_applicable" }
  ],
  "violations": 0,
  "notDecided": 0,
  "notes": [
    "Checked against the constraints bundled in @shuji-bonji/pdf-constraints — nothing else. The absence of failures is not proof of conformance."
  ]
}
```
:::

## evaluate_policy

**Evaluate Trust Policy (deterministic verdict)**

Evaluate a trust policy over the verification facts and produce a deterministic 4-value trust verdict (trust_and_use / use_with_caution / human_review_required / reject) for a PDF.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true checks a file over the size limit (PDF_VERIFY_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_VERIFY_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |
| `profile` | `"general"` \| `"contract"` \| `"financial"` \| `"legal"` \| `"medical"` \| `"government"` | no | `"general"` | Judgment profile: "general" (default thresholds), "contract" (signature required, identity-focused), "financial" (long-term preservation checks), "legal", "medical" (most conservative; caution escalates to review), "government" (long-term checks, unsigned tolerated). |
| `checkRevocation` | `"none"` \| `"embedded"` \| `"online"` | no | `"embedded"` | Revocation checking: "none", "embedded" (default), or "online" (queries OCSP/CRL endpoints over HTTP). |
| `revocationFreshness` | integer (0–9007199254740991) | no | `86400` | Seconds before the validation time that a CRL / OCSP response may have been issued (thisUpdate) and still support "good". Default 86400 (24 h); 0 accepts only data issued at or after the validation time. Older data gives "unknown". |
| `password` | string | no |  | Password for an encrypted PDF. Omit for permission-encrypted PDFs (an empty user password is tried automatically). |

### Returns

Every report begins with file_path (the path as received, so answers to side-by-side calls can be matched to their inputs; markdown shows it as "File:" under the heading), then a "scope" object - how far the reading got, not a verdict: whether the cross-reference chain could be walked to the end (chainStop), whether this tool had to rebuild the cross-reference table itself (reconstructed - when true, the table is this tool's reconstruction and not the one the file carries), how many objects and sections were read, and whether an encrypted document could be opened. Read it before the verdict: "no violations" over a rebuilt table is not the same statement as "no violations" over the file's own table.

Size (v0.29.0): the verdict is computed over EVERY signature; facts.signatures lists at most 32 of them and facts.signaturesTruncated = { returned, total } says when it was cut. JSON is never cut by length.

facts.signatureCount counts signatures and leaves out document timestamps (facts.documentTimestampCount); facts.signatures lists both, so its length can be larger. When the document is encrypted and the key could not be derived, the three are null with facts.note (so are facts.hasDss and facts.padesLevels, and facts.content when not one object could be read), POL-CAUTION-UNSIGNED does not fire, and POL-REVIEW-SIGNATURES-NOT-READ (human_review_required) does instead (v0.35.0): "could not look" is not "unsigned". The same rule fires when object definitions follow the last %%EOF marker (scope.afterEof.objects of 1 or more): an incremental update was probably cut short and what was read is the revision before it. With no signature found the three facts are null; with signatures found they are listed and facts.note says a later signature or change may be missing.

| Field | Content |
| --- | --- |
| `verdict` | one of the four values above |
| `firedRules` | rule IDs with per-rule verdict and reason |
| `advisories` | recommendations that do not affect the verdict |
| facts | underlying facts summary |

Content inventory (v0.30.0): facts.content counts what the document carries that acts or is unfinished, the way ISO 32000-2 §12.8.7 Table 264 does — JavaScriptActions, LaunchActions, URIActions, GoToRemoteActions, HideAnnotationActions, MovieActions, SoundActions, plus SubmitFormActions — with the JavaScript byte total, URI hosts, whether /OpenAction or a document /AA is present, the annotation count, and the number of /Subtype /Redact annotations still in the file. Two rules read it: POL-CAUTION-REDACT-PENDING (a redaction annotation is still present, so per ISO 32000-2 §12.5.6.23 the content it marks was never removed) and POL-CAUTION-ACTIVE-CONTENT (ECMAScript, Launch, remote go-to or SubmitForm/ImportData actions present). Both are use_with_caution. URI actions never change the verdict; their hosts go to an advisory. facts.content is null when the inventory could not be taken, and the advisories then say "not counted" — never 0.

PDF/A and XMP extension schemas (v0.31.0): when the long-term check finds the ISO 19005 extension-schema rule failing (19005-2/-3/-4 6.6.2.3, 19005-1 6.7.8), the violation detail and an advisory name the namespace behind it — e.g. the W3C TDMRep namespace, which PDF/A accepts only when pdfaExtension:schemas describes it.

::: warning The verdict is what `evaluate_policy` returns. The LLM writes the explanation only
Use `firedRules` / `advisories` to explain the outcome, never to override it. Do not read an advisory as a failure. Do not read the absence of advisories as a pass.
:::

::: warning Without trust anchors the verdict stops at `use_with_caution`
With no trust anchor set on the server, signer identity stays `not_evaluated`. The verdict cannot be `trust_and_use`. Trust anchors cannot be passed as an argument (since 0.36.0); the user sets them in `PDF_VERIFY_TRUST_ANCHORS` or in `trustAnchors` of the configuration file.
:::

::: details Worked example — "May it be used in the business process? (general, no anchors)"
- Measured: v0.26.0
- Specimen: `docs/specimens/selfmade-pades-lta.pdf` (pass an absolute path)
- `profile`: `"general"`
- `responseFormat`: `"json"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/selfmade-pades-lta.pdf",
  "profile": "general",
  "responseFormat": "json"
}
```

**Returned JSON** (`facts` omitted)

```jsonc
{
  "profile": "general",
  "verdict": "use_with_caution",
  "firedRules": [
    {
      "ruleId": "POL-CAUTION-TRUST-NOT-EVALUATED",
      "verdict": "use_with_caution",
      "reason": "Cryptographic integrity confirmed but signer identity NOT evaluated (no trust anchors): Sig1"
    },
    {
      "ruleId": "POL-CAUTION-REVOCATION-UNKNOWN",
      "verdict": "use_with_caution",
      "reason": "Revocation status could not be confirmed …"
    }
  ],
  "advisories": [
    "Content was added after signing (incremental update): … — incremental updates are permitted in PDF …"
  ]
}
```

The same facts and the same `profile` always yield the same verdict.
:::
