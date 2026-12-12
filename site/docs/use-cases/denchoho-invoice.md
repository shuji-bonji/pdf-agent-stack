---
description: Invoice for Japan's e-bookkeeping rules (Denchōhō) — attach the detail CSV with attach_file, run ensure_pdfa(pdfa-3b) last, score with veraPDF and deliver. No legal-compliance diagnosis. Measured log included
---

# Invoice for Japan's e-Bookkeeping Rules (Denchōhō)

::: warning What this page covers
Only PDF-level operations: attaching a file, labelling the container as PDF/A-3b, and scoring it with veraPDF.
It does not diagnose whether the file satisfies the retention requirements of Japan's Electronic Books Preservation Act (電子帳簿保存法, "Denchōhō"),
and it never says the file "complies" with it. Neither PDF/A nor attachments is a requirement of the Act: for electronic transactions it asks for a timestamp, a system that records or prevents corrections, or internal rules against unjustified changes (Enforcement Regulation Art. 4(1)). Legal requirements are read from the primary text via the [houki MCPs](/guide/agents); the judgement is a human's.
:::

## Scenario

The request is: "Turn this invoice into a PDF that keeps for ten years, with the line-item CSV inside. Run the checks and deliver."
The pdf-publish Skill runs write → read-back → verify: the CSV goes in with `attach_file`, `ensure_pdfa` runs last, and the veraPDF verdict
goes into the Publish Report. "Keeps for ten years" is **not** stretched into PAdES long-term validation (LTV); nothing is signed.

Below is a **real measurement from 2026-09-15** (pdf-writer-mcp v0.21.0 / pdf-verify-mcp v0.26.0 / veraPDF 1.30.0; host Grok Build 1.0.30;
a fictitious invoice whose registration number `T0000000000000` is deliberately fake).

## Cast

| Actor | Role |
|---|---|
| [pdf-publish Skill](/skills/pdf-publish) | write → read-back → verify orchestration; Publish Report |
| [pdf-writer](/mcp/pdf-writer) | `create_markdown_pdf` (tagged) → `attach_file` (CSV, relationship: Data) → `ensure_pdfa` (pdfa-3b, **always last**) |
| [pdf-reader](/mcp/pdf-reader) | `inspect_structure` to read back the catalog's `AF` / `Names` |
| [pdf-verify](/mcp/pdf-verify) | `identify_conformance` (declaration) → `validate_conformance` (veraPDF score) |

## Sequence

```mermaid
sequenceDiagram
  actor U as User
  participant S as pdf-publish Skill
  participant W as pdf-writer
  participant R as pdf-reader
  participant V as pdf-verify (veraPDF)

  U->>S: Make it a ten-year PDF with the detail CSV inside
  S->>W: create_markdown_pdf(tagged: true, fontPath)
  S->>W: attach_file(invoice-detail.csv, relationship: Data)
  S->>W: ensure_pdfa(pdfa-3b) — after attaching, last
  W-->>S: warning: CLAIMS PDF/A-3b, NOT checked
  S->>R: inspect_structure
  R-->>S: catalog.Names / catalog.AF[1] / EmbeddedFile 1
  S->>V: identify_conformance
  V-->>S: declared: PDF/A-3B, PDF/UA-1
  S->>V: validate_conformance(pdfa-3b)
  V-->>S: veraPDF compliant 146/146
  S-->>U: delivered PDF + Publish Report (operations and verdicts only)
```

## Prompt examples

- "Turn this invoice into a PDF that keeps for ten years, with the line-item CSV inside. Run the checks and deliver. Don't sign it"
- "PDF/A-3b with the attachment. Include the veraPDF result"
- "Read it back and confirm the attachment is really in the catalog"

## Measured example — dummy invoice + detail CSV

| Step | Tool | Measured |
|---|---|---|
| 1 | `create_markdown_pdf` (tagged, fontPath given) | pageCount 1 |
| 2 | `attach_file` (`relationship: "Data"`) | `text/csv`, 151 bytes |
| 3 | `ensure_pdfa` (pdfa-3b, last) | warning: **CLAIMS PDF/A-3b … conformance was NOT checked**. Flavour stayed 3b (not downgraded to 1b) |
| 4 | `inspect_structure` | catalog has `Names` (dict) and `AF` (Array[1]); `EmbeddedFile` 1, `Filespec` 1 |
| 5 | `identify_conformance` | declared PDF/A part 3 conformance B and PDF/UA part 1 (a declaration, not a verdict) |
| 6 | `validate_conformance` (pdfa-3b) | engine `verapdf`, `compliant: true`, 146/146 |
| — | `detect_pades_level` | **not performed**: no signature, so not called. "Ten years" was not stretched into LTV |

::: details Calls — attach_file / ensure_pdfa / validate_conformance
Paths are relative to the folders set when the servers are started (pdf-writer 0.35.0 and pdf-verify 0.36.0 or later). `invoice-detail.csv` is in an input folder (`PDF_INPUT_DIRS`); the intermediate and final PDFs are in the output folder (`PDF_OUTPUT_DIR`). That these three calls work with relative paths was checked with pdf-writer 0.35.1 and pdf-verify 0.36.2 (the figures in the table above were measured with earlier versions).

```jsonc
{ "inputPath": "denshi-step1.pdf", "attachmentPath": "invoice-detail.csv",
  "relationship": "Data", "outputFile": "denshi-attached.pdf" }
```

```jsonc
{ "inputPath": "denshi-attached.pdf", "flavour": "pdfa-3b",
  "outputFile": "denshi-invoice.pdf" }
```

```jsonc
{ "file_path": "denshi-invoice.pdf", "flavour": "pdfa-3b", "response_format": "json" }
```

```jsonc
{ "engine": "verapdf", "flavour": "PDF/A-3b", "compliant": true,
  "checkedRules": 146, "passedRules": 146, "failedRules": 0 }
```
:::

**Closing line of the Publish Report** (quoted): the CSV was attached and veraPDF judged the file PDF/A-3b COMPLIANT (146/146). It does not say the file complies with Denchōhō.

## How to read the results

- **Only the operations performed and the veraPDF verdict may be written down.** "CSV attached as Data", "veraPDF judged PDF/A-3b COMPLIANT (146/146)" — never "Denchōhō-compliant" or "ISO 19005 conformant"
- The `ensure_pdfa` warning (CLAIMS … NOT checked) is never dropped. Writing the label and passing the score are two different things (→ [Long-term Archive (PDF/A)](/use-cases/pdfa-archive))
- The attachment is confirmed via `inspect_structure` using the **catalog's field names** (`Names`, `AF`, `EmbeddedFile`). A success return from the writer is not evidence that the attachment is there
- A request that says "ten years" does not license adding signatures or LTV on your own. `detect_pades_level` is not called on an unsigned file
- With an attachment, PDF/A-4 means **`pdfa-4f`**. Plain `pdfa-4` requires the attachment itself to be PDF/A

Evaluation kit and full report: [eval/hosts/grok-build/reports/UC08.md](https://github.com/shuji-bonji/pdf-agent-stack/blob/main/eval/hosts/grok-build/reports/UC08.md) (Japanese)
