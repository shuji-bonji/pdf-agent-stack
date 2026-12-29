---
description: "Tools reference for pdf-writer-mcp v0.45.1 — parameters, types, defaults and returns of all 20 tools, generated from the server's tools/list."
---

# pdf-writer-mcp — Tools Reference

<!-- GENERATED FILE — do not edit. Parameters and returns: the server. Worked examples: scripts/reference-examples/. -->

::: info
Auto-generated from the `tools/list` handshake of **v0.45.1** (20 tools). Do not edit by hand — regenerate with `node scripts/generate-reference.mjs`.
:::

**This page is the generated reference** — every tool's parameters, types, defaults and returns, transcribed from the server's `tools/list` (the source of truth is the server itself). For the server's responsibilities, boundaries and how to use it, see the [guide page](/mcp/pdf-writer).

## Tools

| Tool | Summary |
|---|---|
| [`create_text_pdf`](#create-text-pdf) | Create a PDF from plain text. |
| [`create_markdown_pdf`](#create-markdown-pdf) | Create a PDF from Markdown. |
| [`create_table_pdf`](#create-table-pdf) | Create a ruled table PDF from headers and row data. |
| [`set_metadata`](#set-metadata) | Update an existing PDF's metadata (the Info dictionary). |
| [`merge_pdfs`](#merge-pdfs) | Merge multiple PDFs into one, in the given order. |
| [`split_pdf`](#split-pdf) | Split a PDF into multiple files by page range. |
| [`extract_pages`](#extract-pages) | Create a new PDF containing only the given pages. |
| [`delete_pages`](#delete-pages) | Create a new PDF with the given pages removed. |
| [`reorder_pages`](#reorder-pages) | Reorder pages. |
| [`add_bookmarks`](#add-bookmarks) | Set the bookmarks (outline) of a PDF. |
| [`add_annotation`](#add-annotation) | Add one annotation to a page: sticky note (text), highlight, or rectangle (square). |
| [`stamp_page_numbers`](#stamp-page-numbers) | Stamp a page number on each page. |
| [`add_watermark`](#add-watermark) | Overlay a diagonal watermark across the middle of each page ("社外秘" / "DRAFT" / "COPY", etc.). |
| [`fill_form`](#fill-form) | Fill field values into an existing PDF's interactive form (AcroForm). |
| [`flatten_form`](#flatten-form) | Flatten an existing PDF's interactive form (AcroForm), keeping the filled appearance while removing interactivity. |
| [`tag_form_fields`](#tag-form-fields) | Repair a tagged PDF's form to PDF/UA-1: enclose Widget annotations in Form structure elements (7.18.4-1), set /Tabs S on the affected pages (7.18.3-1), and give fields alternate names /TU (7.18.1-3). |
| [`ensure_tagged`](#ensure-tagged) | Put an existing PDF onto the PDF/UA "vessel". |
| [`ensure_pdfa`](#ensure-pdfa) | Declare PDF/A on an existing PDF and supply the missing document-level requirements. |
| [`attach_file`](#attach-file) | Embed (attach) a file into a PDF. |
| [`rotate_pages`](#rotate-pages) | Rotate pages clockwise (90/180/270 degrees). |

## create_text_pdf

**Create PDF from Plain Text**

Create a PDF from plain text. Honours line breaks (\n) and treats blank lines as paragraph breaks. Long lines wrap automatically.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `text` | string | **yes** |  | Body text. \n breaks lines; blank lines separate paragraphs. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `fontPath` | string (minLength 1) | no |  | Path of the font file to embed (.ttf / .otf): relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. Required for characters outside WinAnsiEncoding (Japanese, for example). .ttc (TrueType Collection) is not supported. Can also be set via the PDF_WRITER_FONT environment variable. |
| `fontSize` | number (4–96) | no |  | Body font size (pt). Default 11. Range 4-96. |
| `pageSize` | `"A4"` \| `"A3"` \| `"A5"` \| `"LETTER"` \| `"LEGAL"` | no |  | Page size. Default A4. |
| `margin` | number (0–300) | no |  | Margin on all sides (pt). Default 56 (about 20 mm). Range 0-300. |
| `title` | string | no |  | PDF title. Always set in the metadata, and drawn as a heading at the top of the body unless drawTitle is false. |
| `drawTitle` | boolean | no |  | Whether to draw title as a heading at the top of the body. Default true. Pass false when the body already starts with its own heading (e.g. a Markdown "# ..." line): the title then goes into the metadata only (Info /Title, and XMP dc:title when tagged), so tagged output keeps the dc:title PDF/UA requires (ISO 14289-1 7.1 / ISO 14289-2 8.11.1) without a duplicated heading. |
| `author` | string | no |  | PDF author (metadata). |
| `onMissingGlyph` | `"error"` \| `"replace"` \| `"ignore"` | no |  | What to do with characters the font lacks (e.g. ✔ U+2714, missing from Noto Sans JP). error (default) = fail, listing the missing characters / replace = substitute 〓 with a warning (? when the font lacks 〓, so always ? with the standard font) / ignore = render as blanks with a warning. |
| `tagged` | boolean | no |  | Generate as a tagged PDF (PDF/UA, ISO 14289). Default false. When true, a structure tree, the PDF/UA declaration, /Lang and DisplayDocTitle are added, making the document readable by screen readers. PDF/UA requires a title, so title becomes required. Which part is declared follows pdfVersion: PDF/UA-1 (ISO 14289-1) on the default 1.7, PDF/UA-2 (ISO 14289-2, pdfuaid:part 2 and rev 2024) with pdfVersion "2.0". Under PDF/UA-2 the drawn title is a Title element (not H1), Markdown headings keep their own level, and structure elements are placed in the PDF 2.0 namespace (BlockQuote and Code, which it lacks, stay in the PDF 1.7 one). |
| `lang` | string | no |  | Natural language of the document (BCP 47, e.g. "ja" / "en-US"). When omitted with tagged, it is inferred from the text and the guess is reported in warnings. A wrong language declaration makes screen readers misread — state it explicitly when you know it. |
| `pdfVersion` | `"1.7"` \| `"2.0"` | no |  | PDF version to output. Default "1.7". "2.0" (ISO 32000-2) satisfies not just the version claim but the duties bound to it: a trailer /ID is added (Required per Table 15), and the Info dictionary is trimmed to CreationDate / ModDate with title, author and Producer moved to XMP (§14.3.3). With tagged: true, "2.0" declares PDF/UA-2 instead of PDF/UA-1 (PDF/UA-1 allows only PDF 1.0 to 1.7, ISO 14289-1 §6.1). |

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: info `tagged: true` with `pdfVersion: "2.0"` declares PDF/UA-2
Without `pdfVersion` the document is PDF 1.7 and declares PDF/UA-1. With `pdfVersion: "2.0"` it declares PDF/UA-2. `output.declares.pdfua` in the result says which (`1` or `2`). Checked with pdf-writer-mcp 0.35.1.
:::

::: tip If it should be tagged, tag it from the start
Building with `tagged: true` beats applying `ensure_tagged` afterwards. PDF/UA requires a title, so `title` becomes required. Set `lang` explicitly when you know it.
:::

::: details Worked example — "Make a short tagged PDF"
- Measured: v0.21.0
- `tagged`: `true`
- `lang`: `"en"`
- `title`: `"Tagged sample"`
- Font: standard Helvetica (no `fontPath`)

**Parameters**

```jsonc
{
  "text": "This is a tagged sample.\n\nSecond paragraph.",
  "title": "Tagged sample",
  "tagged": true,
  "lang": "en",
  "outputFile": "output.pdf"
}
```

**Returned JSON**

```jsonc
{
  "pageCount": 1,
  "bytes": 4122,
  "font": "Helvetica",
  "path": "/absolute/path/to/output.pdf",
  "warnings": [
    "The standard font (Helvetica) is not embedded, but PDF/UA-1 (7.21.4.1) requires all fonts to be embedded — this tagged PDF will NOT pass conformance validation. Pass \"fontPath\" (or set PDF_WRITER_FONT) to embed a font."
  ]
}
```

The standard font is not embedded, so veraPDF will not pass PDF/UA-1 7.21.4.1. For Japanese or tagged delivery, pass `fontPath` (or `PDF_WRITER_FONT`).
:::

## create_markdown_pdf

**Create PDF from Markdown**

Create a PDF from Markdown. Supports headings, paragraphs, bullet/numbered lists, code blocks, quotes, horizontal rules and tables. Inline decoration markers are stripped and the text rendered plain (single font). Nested lists keep their nesting, and wrapped list text lines up after the bullet or number. With tagged: true each item is LI > Lbl (bullet/number) + LBody and each L states ListNumbering (Decimal or Disc) (v0.25.0). A nested list sits inside its parent LBody under PDF/UA-1, and directly in the parent L right after the item under PDF/UA-2 (pdfVersion "2.0"; ISO 32000-2 §14.8.4.8.2) (v0.27.0).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `markdown` | string | **yes** |  | Markdown string. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `fontPath` | string (minLength 1) | no |  | Path of the font file to embed (.ttf / .otf): relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. Required for characters outside WinAnsiEncoding (Japanese, for example). .ttc (TrueType Collection) is not supported. Can also be set via the PDF_WRITER_FONT environment variable. |
| `fontSize` | number (4–96) | no |  | Body font size (pt). Default 11. Range 4-96. |
| `pageSize` | `"A4"` \| `"A3"` \| `"A5"` \| `"LETTER"` \| `"LEGAL"` | no |  | Page size. Default A4. |
| `margin` | number (0–300) | no |  | Margin on all sides (pt). Default 56 (about 20 mm). Range 0-300. |
| `title` | string | no |  | PDF title. Always set in the metadata, and drawn as a heading at the top of the body unless drawTitle is false. |
| `drawTitle` | boolean | no |  | Whether to draw title as a heading at the top of the body. Default true. Pass false when the body already starts with its own heading (e.g. a Markdown "# ..." line): the title then goes into the metadata only (Info /Title, and XMP dc:title when tagged), so tagged output keeps the dc:title PDF/UA requires (ISO 14289-1 7.1 / ISO 14289-2 8.11.1) without a duplicated heading. |
| `author` | string | no |  | PDF author (metadata). |
| `onMissingGlyph` | `"error"` \| `"replace"` \| `"ignore"` | no |  | What to do with characters the font lacks (e.g. ✔ U+2714, missing from Noto Sans JP). error (default) = fail, listing the missing characters / replace = substitute 〓 with a warning (? when the font lacks 〓, so always ? with the standard font) / ignore = render as blanks with a warning. |
| `tagged` | boolean | no |  | Generate as a tagged PDF (PDF/UA, ISO 14289). Default false. When true, a structure tree, the PDF/UA declaration, /Lang and DisplayDocTitle are added, making the document readable by screen readers. PDF/UA requires a title, so title becomes required. Which part is declared follows pdfVersion: PDF/UA-1 (ISO 14289-1) on the default 1.7, PDF/UA-2 (ISO 14289-2, pdfuaid:part 2 and rev 2024) with pdfVersion "2.0". Under PDF/UA-2 the drawn title is a Title element (not H1), Markdown headings keep their own level, and structure elements are placed in the PDF 2.0 namespace (BlockQuote and Code, which it lacks, stay in the PDF 1.7 one). |
| `lang` | string | no |  | Natural language of the document (BCP 47, e.g. "ja" / "en-US"). When omitted with tagged, it is inferred from the text and the guess is reported in warnings. A wrong language declaration makes screen readers misread — state it explicitly when you know it. |
| `pdfVersion` | `"1.7"` \| `"2.0"` | no |  | PDF version to output. Default "1.7". "2.0" (ISO 32000-2) satisfies not just the version claim but the duties bound to it: a trailer /ID is added (Required per Table 15), and the Info dictionary is trimmed to CreationDate / ModDate with title, author and Producer moved to XMP (§14.3.3). With tagged: true, "2.0" declares PDF/UA-2 instead of PDF/UA-1 (PDF/UA-1 allows only PDF 1.0 to 1.7, ISO 14289-1 §6.1). |

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: info `tagged: true` with `pdfVersion: "2.0"` declares PDF/UA-2
Without `pdfVersion` the document is PDF 1.7 and declares PDF/UA-1. With `pdfVersion: "2.0"` it declares PDF/UA-2. `output.declares.pdfua` in the result says which (`1` or `2`). Checked with pdf-writer-mcp 0.35.1.
:::

::: tip If it should be tagged, tag it from the start
Building with `tagged: true` beats applying `ensure_tagged` afterwards. PDF/UA requires a title, so `title` becomes required. Set `lang` explicitly when you know it.
:::

The call shape matches [`create_text_pdf`](#create-text-pdf) (`markdown` instead of `text`).

## create_table_pdf

**Create Table PDF**

Create a ruled table PDF from headers and row data. Column widths are computed from the content, cells wrap, and the header row is redrawn after page breaks.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `headers` | string[] | **yes** |  | Header row (column titles). |
| `rows` | string[][] | **yes** |  | Data rows. Each row is an array of strings; the same column count as headers is recommended. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `fontPath` | string (minLength 1) | no |  | Path of the font file to embed (.ttf / .otf): relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. Required for characters outside WinAnsiEncoding (Japanese, for example). .ttc (TrueType Collection) is not supported. Can also be set via the PDF_WRITER_FONT environment variable. |
| `fontSize` | number (4–96) | no |  | Body font size (pt). Default 11. Range 4-96. |
| `pageSize` | `"A4"` \| `"A3"` \| `"A5"` \| `"LETTER"` \| `"LEGAL"` | no |  | Page size. Default A4. |
| `margin` | number (0–300) | no |  | Margin on all sides (pt). Default 56 (about 20 mm). Range 0-300. |
| `title` | string | no |  | PDF title. Always set in the metadata, and drawn as a heading at the top of the body unless drawTitle is false. |
| `drawTitle` | boolean | no |  | Whether to draw title as a heading at the top of the body. Default true. Pass false when the body already starts with its own heading (e.g. a Markdown "# ..." line): the title then goes into the metadata only (Info /Title, and XMP dc:title when tagged), so tagged output keeps the dc:title PDF/UA requires (ISO 14289-1 7.1 / ISO 14289-2 8.11.1) without a duplicated heading. |
| `author` | string | no |  | PDF author (metadata). |
| `onMissingGlyph` | `"error"` \| `"replace"` \| `"ignore"` | no |  | What to do with characters the font lacks (e.g. ✔ U+2714, missing from Noto Sans JP). error (default) = fail, listing the missing characters / replace = substitute 〓 with a warning (? when the font lacks 〓, so always ? with the standard font) / ignore = render as blanks with a warning. |
| `tagged` | boolean | no |  | Generate as a tagged PDF (PDF/UA, ISO 14289). Default false. When true, a structure tree, the PDF/UA declaration, /Lang and DisplayDocTitle are added, making the document readable by screen readers. PDF/UA requires a title, so title becomes required. Which part is declared follows pdfVersion: PDF/UA-1 (ISO 14289-1) on the default 1.7, PDF/UA-2 (ISO 14289-2, pdfuaid:part 2 and rev 2024) with pdfVersion "2.0". Under PDF/UA-2 the drawn title is a Title element (not H1), Markdown headings keep their own level, and structure elements are placed in the PDF 2.0 namespace (BlockQuote and Code, which it lacks, stay in the PDF 1.7 one). |
| `lang` | string | no |  | Natural language of the document (BCP 47, e.g. "ja" / "en-US"). When omitted with tagged, it is inferred from the text and the guess is reported in warnings. A wrong language declaration makes screen readers misread — state it explicitly when you know it. |
| `pdfVersion` | `"1.7"` \| `"2.0"` | no |  | PDF version to output. Default "1.7". "2.0" (ISO 32000-2) satisfies not just the version claim but the duties bound to it: a trailer /ID is added (Required per Table 15), and the Info dictionary is trimmed to CreationDate / ModDate with title, author and Producer moved to XMP (§14.3.3). With tagged: true, "2.0" declares PDF/UA-2 instead of PDF/UA-1 (PDF/UA-1 allows only PDF 1.0 to 1.7, ISO 14289-1 §6.1). |

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: info `tagged: true` with `pdfVersion: "2.0"` declares PDF/UA-2
Without `pdfVersion` the document is PDF 1.7 and declares PDF/UA-1. With `pdfVersion: "2.0"` it declares PDF/UA-2. `output.declares.pdfua` in the result says which (`1` or `2`). Checked with pdf-writer-mcp 0.35.1.
:::

::: tip If it should be tagged, tag it from the start
Building with `tagged: true` beats applying `ensure_tagged` afterwards. PDF/UA requires a title, so `title` becomes required. Set `lang` explicitly when you know it.
:::

The call shape matches [`create_text_pdf`](#create-text-pdf) (`headers` and `rows` instead of `text`).

## set_metadata

**Set PDF Metadata**

::: warning Deprecated
:::

Update an existing PDF's metadata (the Info dictionary). Only the given fields change; the rest are preserved. At least one of title / author / subject / keywords / creator / tdmReservation is required. In documents with XMP (/Metadata), dc:title etc. are synchronized to prevent divergence; XMP values you did not pass are carried over as written (other languages of dc:title, every dc:creator, unknown namespaces). On a PDF 2.0 input the values go to XMP and no new Info entries are added (ISO 32000-2 14.3.3 deprecates Info metadata); on a PDF/UA-2 input the existing Info entries are moved to XMP and removed. The output keeps the version of its input. tdmReservation (0 | 1) and tdmPolicy (URL) write the W3C TDM Reservation Protocol statement to XMP (tdm:reservation / tdm:policy, namespace http://www.w3.org/ns/tdmrep/); a document without XMP gets one. When the document declares PDF/A, the tdmrep schema is also described in pdfaExtension:schemas, so veraPDF does not fail ISO 19005-2 6.6.2.3 on it. For signed PDFs, preserveSignatures: true appends an incremental update that leaves the existing bytes unchanged.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `title` | string | no |  | Title. |
| `author` | string | no |  | Author. |
| `subject` | string | no |  | Subject. |
| `keywords` | string[] | no |  | Array of keywords. |
| `creator` | string | no |  | Creating application name. |
| `tdmReservation` | `0` \| `1` | no |  | W3C TDM Reservation Protocol (TDMRep) rights statement, written to XMP as tdm:reservation: 1 = text-and-data-mining rights are reserved, 0 = they are not. Not written unless given. In a PDF/A document the tdmrep schema is also described in pdfaExtension:schemas, which ISO 19005 requires for a non-predefined namespace. |
| `tdmPolicy` | string | no |  | URL of the TDM policy (tdm:policy). Requires tdmReservation. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: info Documents with XMP also sync dc:title and similar
Only the Info dictionary would otherwise diverge from XMP. At least one of `title` / `author` / `subject` / `keywords` / `creator` is required.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
To keep signatures, pass `preserveSignatures: true` (incremental update). Set `allowBreakingSignatures: true` only if invalidating them is acceptable. They are not invalidated unless stated.
:::

## merge_pdfs

**Merge PDFs**

Merge multiple PDFs into one, in the given order. Document metadata is carried over from the first file. The output keeps the version of the inputs; when they mix PDF 2.0 and PDF 1.x the call is refused unless pdfVersion is given — "2.0" is an explicit conversion, and versions are never lowered. Pages are copied into a new document. Attachments, /Lang, /ViewerPreferences and /OutputIntents are carried over; the tagged structure, AcroForm, bookmarks and page labels are not. Anything lost is reported in warnings, together with how to restore it.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPaths` | string (minLength 1)[] | **yes** |  | Paths of the PDFs to merge (in merge order, 2 or more), each relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `pdfVersion` | `"1.7"` \| `"2.0"` | no |  | Version of the merged file. Omit it to keep the version of the inputs (the first input decides among PDF 1.x versions). Required when the inputs mix PDF 2.0 and PDF 1.x: "2.0" converts the merged file to PDF 2.0 (trailer /ID, Info metadata moved to XMP). "1.7" is refused when any input is PDF 2.0 — versions are never lowered. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Document-level information is not carried over
Pages are copied into a new document, so tagged structure, XMP, AcroForm, bookmarks and similar are not carried over. What was lost is reported in warnings — follow up on the output with `attach_file` / `ensure_tagged` / `add_bookmarks` / `set_metadata` as needed.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
This is not a signature-preserving operation. Set `allowBreakingSignatures: true` only if invalidating signatures is acceptable. They are not invalidated unless stated.
:::

::: details Worked example — "Merge these two PDFs into one"
- Measured: v0.21.0
- Specimens: `docs/specimens/publish-demo.pdf` and `docs/specimens/selfmade-base.pdf` (pass absolute paths)

**Parameters**

```jsonc
{
  "inputPaths": [
    "/absolute/path/to/docs/specimens/publish-demo.pdf",
    "/absolute/path/to/docs/specimens/selfmade-base.pdf"
  ],
  "outputFile": "output.pdf"
}
```

**Returned JSON** (warnings abbreviated)

```jsonc
{
  "pageCount": 2,
  "bytes": 35552,
  "path": "/absolute/path/to/output.pdf",
  "warnings": [
    "The input XMP declares conformance (pdfuaid/pdfaid) that this output can no longer meet — the structure tree is not carried over yet — so it was dropped rather than copied. …",
    "merge_pdfs did not carry over the tagged structure (/StructTreeRoot, /MarkInfo) that the input had …",
    "merge_pdfs did not carry over the XMP metadata (/Metadata) that the input had …"
  ]
}
```

pdfaid / pdfuaid in XMP is dropped rather than copied. A file that still claims conformance without a structure tree is worse than one that claims nothing.
:::

## split_pdf

**Split PDF**

Split a PDF into multiple files by page range. Each element of ranges becomes one file, named "`<prefix>`1.pdf", "`<prefix>`2.pdf", and so on. Pages are copied into a new document. Attachments, /Lang, /ViewerPreferences and /OutputIntents are carried over; the tagged structure, AcroForm, bookmarks and page labels are not. Anything lost is reported in warnings, together with how to restore it.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `ranges` | string (minLength 1)[] | **yes** |  | Array of page ranges. Each element is "1-3" / "5" / "7-" / "-2" (1-based). Example: ["1-3", "4-"]. |
| `outputFolder` | string (minLength 1) | **yes** |  | Folder for the parts, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "parts" or "." for the output folder itself. Missing subfolders are created. Replaces outputDir (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `prefix` | string (minLength 1) | no |  | Output filename prefix (no folder separators). Default "<input name>-part". |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Document-level information is not carried over
Pages are copied into a new document, so tagged structure, XMP, AcroForm, bookmarks and similar are not carried over. What was lost is reported in warnings — follow up on each output with `attach_file` / `ensure_tagged` / `add_bookmarks` / `set_metadata` as needed.
:::

::: warning A signed PDF errors by default
This is not a signature-preserving operation. Set `allowBreakingSignatures: true` only if invalidating signatures is acceptable. They are not invalidated unless stated.
:::

## extract_pages

**Extract Pages**

Create a new PDF containing only the given pages. The given order is preserved, so extraction doubles as reordering. Pages are copied into a new document. Attachments, /Lang, /ViewerPreferences and /OutputIntents are carried over; the tagged structure, AcroForm, bookmarks and page labels are not. Anything lost is reported in warnings, together with how to restore it.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `pages` | string (minLength 1) | **yes** |  | Pages to extract, "1,3-5,8-" (1-based). The given order becomes the output order. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Document-level information is not carried over
Pages are copied into a new document, so tagged structure, XMP, AcroForm, bookmarks and similar are not carried over. What was lost is reported in warnings — follow up on the output with `attach_file` / `ensure_tagged` / `add_bookmarks` / `set_metadata` as needed.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: info `pages` is a string
`"1"` / `"1,3-5,8-"` — not an array. The given order becomes the output order.
:::

::: details Worked example — "Extract page 1 only"
- Measured: v0.21.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `pages`: `"1"`

**Parameters**

```jsonc
{
  "inputPath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "pages": "1",
  "outputFile": "output.pdf"
}
```

**Returned JSON** (warnings abbreviated)

```jsonc
{
  "pageCount": 1,
  "bytes": 26881,
  "path": "/absolute/path/to/output.pdf",
  "warnings": [
    "The input XMP declares conformance (pdfuaid/pdfaid) that this output can no longer meet — the structure tree is not carried over yet — so it was dropped rather than copied. …",
    "extract_pages did not carry over the tagged structure (/StructTreeRoot, /MarkInfo) that the input had …",
    "extract_pages did not carry over the XMP metadata (/Metadata) that the input had …"
  ]
}
```
:::

## delete_pages

**Delete Pages**

Create a new PDF with the given pages removed. Deleting every page is an error. Pages are copied into a new document. Attachments, /Lang, /ViewerPreferences and /OutputIntents are carried over; the tagged structure, AcroForm, bookmarks and page labels are not. Anything lost is reported in warnings, together with how to restore it.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `pages` | string (minLength 1) | **yes** |  | Pages to delete, "1,3-5,8-" (1-based). |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Document-level information is not carried over
Pages are copied into a new document, so tagged structure, XMP, AcroForm, bookmarks and similar are not carried over. What was lost is reported in warnings — follow up on the output with `attach_file` / `ensure_tagged` / `add_bookmarks` / `set_metadata` as needed.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
This is not a signature-preserving operation. Set `allowBreakingSignatures: true` only if invalidating signatures is acceptable. They are not invalidated unless stated.
:::

## reorder_pages

**Reorder Pages**

Reorder pages. order must list every page exactly once, in the new order. Pages are copied into a new document. Attachments, /Lang, /ViewerPreferences and /OutputIntents are carried over; the tagged structure, AcroForm, bookmarks and page labels are not. Anything lost is reported in warnings, together with how to restore it.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `order` | integer (-9007199254740991–9007199254740991)[] | **yes** |  | New page order (1-based). Example: [5,4,3,2,1] reverses a 5-page document. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Document-level information is not carried over
Pages are copied into a new document, so tagged structure, XMP, AcroForm, bookmarks and similar are not carried over. What was lost is reported in warnings — follow up on the output with `attach_file` / `ensure_tagged` / `add_bookmarks` / `set_metadata` as needed.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
This is not a signature-preserving operation. Set `allowBreakingSignatures: true` only if invalidating signatures is acceptable. They are not invalidated unless stated.
:::

## add_bookmarks

**Add Bookmarks (Outline)**

Set the bookmarks (outline) of a PDF. Existing bookmarks are replaced. Nest with children. For signed PDFs, preserveSignatures: true sets them in an incremental update that leaves the existing bytes unchanged. When the input declares PDF/UA-2, each bookmark goes to a structure destination as ISO 14289-2 §8.8 requires: a GoTo action whose SD names the structure element that starts on the target page, with D kept as the page destination for viewers that do not read SD. A page with no structure content gets a page destination and is named in warnings (v0.27.0).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `bookmarks` | any[] | **yes** |  | Array of bookmarks, each { title, page, open?, children? }. page is 1-based. Nest via children — up to 8 levels and 2000 entries in total. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Existing bookmarks are replaced
This is a replace, not an append.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
To keep signatures, pass `preserveSignatures: true` (incremental update). Set `allowBreakingSignatures: true` only if invalidating them is acceptable. They are not invalidated unless stated.
:::

## add_annotation

**Add Annotation**

Add one annotation to a page: sticky note (text), highlight, or rectangle (square). Coordinates are in PDF space (origin bottom-left, pt). For signed PDFs, preserveSignatures: true appends an incremental update that leaves the existing bytes unchanged (in tagged documents the enclosure in an Annot structure element rides the same update, preserving PDF/UA conformance).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `page` | integer (1–9007199254740991) | **yes** |  | Target page (1-based). |
| `type` | `"text"` \| `"highlight"` \| `"square"` | **yes** |  | text = sticky note icon / highlight = highlight / square = rectangle. |
| `rect` | object | **yes** |  | Annotation rectangle in PDF space (origin bottom-left, pt). Must satisfy x1<x2 and y1<y2. |
| `rect.x1` | number | **yes** |  |  |
| `rect.y1` | number | **yes** |  |  |
| `rect.x2` | number | **yes** |  |  |
| `rect.y2` | number | **yes** |  |  |
| `contents` | string | no |  | Annotation body text (CJK fine). |
| `author` | string | no |  | Author name. |
| `alt` | string | no |  | Alt text for assistive technology. In tagged PDFs the annotation is enclosed in an Annot structure element (PDF/UA 7.18.1-1) and this becomes that element's /Alt. Ignored in untagged documents. On a PDF/UA-2 document the annotation's Contents must equal the Alt (ISO 14289-2 §8.9.4.2): alt alone is also written as Contents, and a different contents is refused. |
| `color` | string | no |  | #rrggbb. Defaults per type (text=#ffd400 / highlight=#ffff00 / square=#ff0000). |
| `interiorColor` | string | no |  | Fill colour for square (#rrggbb). |
| `icon` | `"Note"` \| `"Comment"` \| `"Key"` \| `"Help"` \| `"NewParagraph"` \| `"Paragraph"` \| `"Insert"` | no |  | Icon for text notes. Default Note. |
| `open` | boolean | no |  | Whether the text note starts open. Default false. |
| `preserveSignatures` | boolean | no |  | Add the annotation to a signed PDF by appending an incremental update, which leaves the existing bytes unchanged (ISO 32000-2 §12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file. In tagged PDFs the enclosure in an Annot structure element rides the same update, preserving PDF/UA conformance. Under a certification signature (DocMDP), allowed only at P=3. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, and only when its permissions (/P) set bit 6 (and bit 4 in a tagged PDF); the annotation is encrypted with the key of the document. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: info Coordinates are PDF space
Origin bottom-left, pt. Pass the rectangles pdf-reader-mcp's `locate_objects` / `extract_structured_text` (`includeBbox`) return as-is. In tagged documents the annotation is enclosed in an Annot structure element (PDF/UA 7.18.1-1); alt text for assistive technology goes in `alt`.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
To keep signatures, pass `preserveSignatures: true` (incremental update; under DocMDP, allowed only at P=3). Set `allowBreakingSignatures: true` only if invalidating them is acceptable. They are not invalidated unless stated.
:::

::: details Worked example — "Put a square annotation on the H1 rectangle"
- Measured: v0.21.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `type`: `"square"`
- `rect`: the H1 bbox pdf-reader-mcp returned — (56, 766.306)–(375.194, 792.37)

**Parameters**

```jsonc
{
  "inputPath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "page": 1,
  "type": "square",
  "rect": { "x1": 56, "y1": 766.306, "x2": 375.194, "y2": 792.37 },
  "contents": "H1",
  "alt": "Heading highlight",
  "outputFile": "output.pdf"
}
```

**Returned JSON**

```jsonc
{
  "pageCount": 1,
  "bytes": 93486,
  "path": "/absolute/path/to/output.pdf"
}
```
:::

## stamp_page_numbers

**Stamp Page Numbers**

Stamp a page number on each page. In tagged PDFs the stamp is wrapped as an Artifact, preserving PDF/UA conformance. Formats containing CJK text need fontPath or the PDF_WRITER_FONT environment variable.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `format` | string (minLength 1) | no |  | Format. {n} = current page, {total} = total pages. Default "{n}". Examples: "- {n} -" / "{n} / {total}" / "Page {n}". Must contain {n}. |
| `position` | `"bottom-left"` \| `"bottom-center"` \| `"bottom-right"` \| `"top-left"` \| `"top-center"` \| `"top-right"` | no |  | Placement. Default bottom-center. Visual position, taking page /Rotate into account. |
| `margin` | number (0–300) | no |  | Margin from the edge (pt). Default 24. Range 0-300. |
| `fontSize` | number (4–96) | no |  | Font size (pt). Default 9. Range 4-96. |
| `color` | string (minLength 1) | no |  | #rrggbb. Default #666666. |
| `fontPath` | string (minLength 1) | no |  | Path of the font file to embed (.ttf / .otf): relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. Required for characters outside WinAnsiEncoding (Japanese, for example). .ttc (TrueType Collection) is not supported. Can also be set via the PDF_WRITER_FONT environment variable. |
| `pages` | string (minLength 1) | no |  | Pages to stamp, "1,3-5,8-" (1-based). All when omitted. Use "2-" to skip a cover page. |
| `startAt` | integer (-9007199254740991–9007199254740991) | no |  | First number to stamp. Default 1. Useful to start at 1 after skipping a cover page. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: tip Artifact in tagged PDFs
The stamp is wrapped as an Artifact, preserving PDF/UA conformance. Formats containing CJK text need a font.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
To keep signatures, pass `preserveSignatures: true` (incremental update). Set `allowBreakingSignatures: true` only if invalidating them is acceptable. They are not invalidated unless stated.
:::

## add_watermark

**Add Watermark**

Overlay a diagonal watermark across the middle of each page ("社外秘" / "DRAFT" / "COPY", etc.). Drawn faintly behind the content by default. In tagged PDFs it is wrapped as an Artifact, preserving PDF/UA conformance. CJK watermarks need fontPath or the PDF_WRITER_FONT environment variable.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `text` | string (minLength 1) | **yes** |  | Watermark text, e.g. "社外秘" / "DRAFT" / "COPY". |
| `fontSize` | number (4–96) | no |  | Font size (pt). Default 60. Range 4-96. |
| `color` | string (minLength 1) | no |  | #rrggbb. Default #808080 (grey). |
| `opacity` | number (0–1) | no |  | Opacity, 0 (transparent) to 1 (opaque). Default 0.15 — faint enough to keep the content readable. |
| `angle` | number | no |  | Counter-clockwise angle (degrees). Default 45. 0 = horizontal. |
| `behind` | boolean | no |  | Draw behind the content. Default true. false draws over it (to strengthen the tamper-deterrent claim). |
| `fontPath` | string (minLength 1) | no |  | Path of the font file to embed (.ttf / .otf): relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. Required for characters outside WinAnsiEncoding (Japanese, for example). .ttc (TrueType Collection) is not supported. Can also be set via the PDF_WRITER_FONT environment variable. |
| `pages` | string (minLength 1) | no |  | Target pages, "1,3-5,8-" (1-based). All when omitted. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: tip Artifact in tagged PDFs
The watermark is wrapped as an Artifact, preserving PDF/UA conformance. CJK strings need a font.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
To keep signatures, pass `preserveSignatures: true` (incremental update). Set `allowBreakingSignatures: true` only if invalidating them is acceptable. They are not invalidated unless stated.
:::

::: details Worked example — "Put a DRAFT watermark on every page"
- Measured: v0.21.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `text`: `"DRAFT"`

**Parameters**

```jsonc
{
  "inputPath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "text": "DRAFT",
  "outputFile": "output.pdf"
}
```

**Returned JSON**

```jsonc
{
  "pageCount": 1,
  "bytes": 93321,
  "path": "/absolute/path/to/output.pdf",
  "watermarked": 1,
  "artifact": true
}
```

`artifact: true` means the watermark was wrapped as an Artifact on a tagged input.
:::

## fill_form

**Fill Form (AcroForm)**

Fill field values into an existing PDF's interactive form (AcroForm). If you do not know the field names, pass a nonexistent one — the error lists every field name and type. CJK values need fontPath or the PDF_WRITER_FONT environment variable. flatten: true makes the form non-interactive after filling, but on a tagged PDF that breaks PDF/UA conformance and additionally requires allowBreakingTags: true. XFA forms are not supported.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `fields` | object | **yes** |  | Object of field name → value. Value type matches the field kind: text = string or number / checkbox = boolean / dropdown, optionlist = string or string array / radio = string. Example: {"user.name": "山田 太郎", "agree": true, "plan": "A"} |
| `fontPath` | string (minLength 1) | no |  | Path of the font file to embed (.ttf / .otf): relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. Required for characters outside WinAnsiEncoding (Japanese, for example). .ttc (TrueType Collection) is not supported. Can also be set via the PDF_WRITER_FONT environment variable. |
| `flatten` | boolean | no |  | Flatten to non-interactive after filling. Default false. When true, values can no longer be edited. |
| `allowBreakingTags` | boolean | no |  | Allow flattening even on a tagged PDF. Default false. When true, PDF/UA-1 conformance breaks. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: tip When you do not know the field names
Pass one nonexistent name — the error lists every field name and type. Branch on `code`; do not parse the message text.
:::

::: warning XFA is unsupported
AcroForm only. `flatten: true` on a tagged PDF breaks PDF/UA conformance and additionally requires `allowBreakingTags: true`.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: details Worked example — "Fill the form" (specimen with no AcroForm)
- Measured: v0.21.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path; no AcroForm)
- `fields`: `{ "dummy": "x" }`

**Parameters**

```jsonc
{
  "inputPath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "fields": { "dummy": "x" },
  "outputFile": "output.pdf"
}
```

**Returned JSON** (error)

```jsonc
{
  "error": "\"/absolute/path/to/docs/specimens/publish-demo.pdf\" has no AcroForm fields to fill.",
  "code": "INVALID_ARGUMENT"
}
```

No fields yields this `code`. A wrong name on a file that does have fields lists every name and type in the error body.
:::

## flatten_form

**Flatten Form**

Flatten an existing PDF's interactive form (AcroForm), keeping the filled appearance while removing interactivity. Use it to freeze values before distribution. If existing values contain CJK text, set fontPath or PDF_WRITER_FONT in case appearances must be regenerated. On tagged PDFs, Widget annotations disappear and Form structure elements are left dangling, so it refuses by default (allowBreakingTags: true to force).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `fontPath` | string (minLength 1) | no |  | Path of the font file to embed (.ttf / .otf): relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. Required for characters outside WinAnsiEncoding (Japanese, for example). .ttc (TrueType Collection) is not supported. Can also be set via the PDF_WRITER_FONT environment variable. |
| `allowBreakingTags` | boolean | no |  | Allow flattening even on a tagged PDF. Default false. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Tagged PDFs are refused by default
Widget annotations disappear and Form structure elements are left dangling. `allowBreakingTags: true` forces it, and the file is no longer PDF/UA-conformant.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
This is not a signature-preserving operation. Set `allowBreakingSignatures: true` only if invalidating signatures is acceptable. They are not invalidated unless stated.
:::

## tag_form_fields

**Tag Form Fields (PDF/UA repair)**

Repair a tagged PDF's form to PDF/UA-1: enclose Widget annotations in Form structure elements (7.18.4-1), set /Tabs S on the affected pages (7.18.3-1), and give fields alternate names /TU (7.18.1-3). Pass human-readable names for screen readers via labels. On a PDF/UA-2 document each newly bound widget without /Contents also gets one (ISO 14289-2 §8.10.2.3; no Lbl is created): the label, else the existing /TU, else the field name. Widgets already bound to the structure tree are skipped, so it is safe to run repeatedly. Untagged documents are out of scope (rebuild with the create tools' tagged: true, or run ensure_tagged first). For signed PDFs, preserveSignatures: true repairs in an incremental update that leaves the existing bytes unchanged (approval signatures only; certification signatures are refused).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `labels` | object | no |  | Field name → human-readable alternate name (/TU) — what a screen reader speaks. Example: {"user.name": "氏名", "agree": "利用規約に同意する"}. Omitted fields fall back to the field name as /TU, reported in warnings. A nonexistent field name errors, listing every field name. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: info Untagged documents are out of scope
This repairs a tagged PDF's form to PDF/UA-1 (Widgets enclosed in Form, `/Tabs S`, `/TU`). It is idempotent. For an untagged file, run `ensure_tagged` first or build with `tagged: true`.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
To keep signatures, pass `preserveSignatures: true` (approval signatures only; certification signatures are refused). Set `allowBreakingSignatures: true` only if invalidating them is acceptable. They are not invalidated unless stated.
:::

## ensure_tagged

**Ensure Tagged (PDF/UA scaffold & repair)**

Put an existing PDF onto the PDF/UA "vessel". If it is already tagged, the structure tree is untouched and only missing document-level requirements are supplied (MarkInfo / Lang / DisplayDocTitle / XMP pdfuaid and dc:title). For untagged documents, a minimal structure tree (each page = one P element) is created so the content becomes reachable by assistive technology. **IMPORTANT**: machines cannot infer meaning — headings, tables, lists, reading order and figure alt text are NOT created. The new tree is a scaffold, not an accessible document; it needs human review. If you can build the structure right from the start, use the create tools' tagged: true. For signed PDFs, preserveSignatures: true (approval signatures only; certification signatures are refused). The result separates addedRequirements (absent from the input) from replacedRequirements (present with a different value, rewritten); a requirement already present with the same value is neither rewritten nor listed. requirementsChanged is false when nothing was added, replaced or created — the output file is still written (v0.24.0). The declared part follows the input version (header or catalog /Version), which is never changed: PDF/UA-1 (pdfuaid:part 1) for PDF 1.0 to 1.7 (ISO 14289-1 §6.1), PDF/UA-2 (pdfuaid:part 2, rev 2024) for PDF 2.0 (ISO 14289-2 §6.1). For PDF 2.0, a new tree puts Document and P in the PDF 2.0 namespace; an existing tree whose root is not a single Document in that namespace (ISO 14289-2 §8.2.5.2) is left as it is and named in warnings (v0.27.0).

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `title` | string (minLength 1) | no |  | Document title (required by PDF/UA-1 7.1 / PDF/UA-2 8.11.1). Falls back to the existing Info Title, then the XMP dc:title. |
| `lang` | string | no |  | Natural language of the document (BCP 47, e.g. "ja"). Required by PDF/UA-1 7.2 / PDF/UA-2 8.4.4. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: danger This writes a declaration, not proof of conformance
It writes pdfuaid into XMP. Applied to a non-conforming document it produces a PDF claiming conformance it does not have. After writing, always measure with pdf-verify-mcp `validate_conformance` (`flavour: "pdfua-1"`). If you cannot measure it, do not write the declaration.
:::

::: warning Machines cannot infer meaning
The new tree is a scaffold (each page = one P element). Headings, tables, lists, reading order and figure alt text are not created. If you can build with `tagged: true` from the start, do that.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: details Worked example — "Put an existing PDF onto the PDF/UA-1 vessel"
- Measured: v0.21.2
- Specimen: `docs/specimens/selfmade-base.pdf` (pass an absolute path; already tagged)
- `title`: `"Selfmade base"`
- `lang`: `"en"`

**Parameters**

```jsonc
{
  "inputPath": "/absolute/path/to/docs/specimens/selfmade-base.pdf",
  "title": "Selfmade base",
  "lang": "en",
  "outputFile": "output.pdf"
}
```

**Returned JSON**

```jsonc
{
  "pageCount": 1,
  "bytes": 18406,
  "path": "/absolute/path/to/output.pdf",
  "wasTagged": true,
  "createdStructure": false,
  "wrappedPages": 0,
  "addedRequirements": [
    "Lang",
    "ViewerPreferences/DisplayDocTitle",
    "XMP(pdfuaid:part, dc:title)"
  ],
  "warnings": [
    "This file now CLAIMS PDF/UA-1 (pdfuaid:part=1), but conformance was NOT checked here. … Verify before relying on it: pdf-verify-mcp validate_conformance(flavour: \"pdfua-1\")."
  ]
}
```

Already tagged, so the structure tree was left untouched and only missing document-level requirements were supplied. After writing the declaration, measure with `validate_conformance` (`flavour: "pdfua-1"`).
:::

## ensure_pdfa

**Ensure PDF/A (archival conformance scaffold)**

Declare PDF/A on an existing PDF and supply the missing document-level requirements. 

| `flavour` | What it claims |
| --- | --- |
| `pdfa-3b` | Default. PDF 1.7 basis |
| `pdfa-4` | PDF 2.0. Every attachment must itself be PDF/A |
| `pdfa-4f` | PDF 2.0 with non-PDF/A attachments (CSV / JSON) |

 Supplies the trailer /ID (ISO 32000-1 14.4), an sRGB OutputIntent (GTS_PDFA1; an ICC profile is generated and embedded), and XMP pdfaid. **The -4 flavours also set the header to PDF 2.0 and delete the Info dictionary** (the explicit conversion to PDF 2.0; -4 forbids Info unless the catalog has /PieceInfo). **Content, structure tree and fonts are never touched.** **Documents with attachments must use "pdfa-4f"**: plain "pdfa-4" requires every attachment to be PDF/A itself, so a CSV or JSON attachment would not conform. Attach the files first, then call this. **IMPORTANT**: writing pdfaid is the document claiming "I am PDF/A"; it is not conformance. Unembedded fonts, encryption, JavaScript or LZW are not repaired, and on a non-conforming document the result is **a PDF that lies about itself**. A warning saying so is always returned, naming the check to run; the verdict is veraPDF's ("veraPDF judged it so", since ISO 19005 cannot be quoted). Refused (INVALID_ARGUMENT, with next_actions naming the flavour to use): "pdfa-3b" on a PDF 2.0 input or one declaring PDF/UA-2 (PDF/A-3 needs a %PDF-1.n header; versions are never lowered); the -4 flavours on an input declaring PDF/UA-1 (ISO 14289-1 §6.1 allows only 1.0 to 1.7). PDF/A-4 and PDF/UA-2 can both hold. For signed PDFs, preserveSignatures: true (approval signatures only; certification signatures are refused); with the -4 flavours this needs an input that is already PDF 2.0, because an incremental update cannot rewrite the file header. The result reports previousDeclaration: the PDF/A the input already claimed, { part, conformance } or null.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `flavour` | `"pdfa-3b"` \| `"pdfa-4"` \| `"pdfa-4f"` | no |  | The PDF/A to claim. Default `"pdfa-3b"`. See the flavour table above. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: danger This writes a declaration, not proof of conformance
It writes pdfaid into XMP. Unembedded fonts, encryption and JavaScript are not repaired. Applied to a non-conforming document it produces a PDF claiming conformance it does not have. After writing, always measure with pdf-verify-mcp `validate_conformance`, passing the same flavour string. If you cannot measure it, do not write the declaration. A PDF/A result stops at "veraPDF judged it COMPLIANT".
:::

::: warning With attachments, use `"pdfa-4f"`
Plain `"pdfa-4"` requires every attachment to be PDF/A itself (`6.9-3`). Bundling CSV or JSON means `"pdfa-4f"`. The PDF/A-4 flavours set the header to PDF 2.0 and delete the Info dictionary. Combining with `preserveSignatures` is refused unless the input is already PDF 2.0.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: details Worked example — "Put it onto the PDF/A-3b vessel"
- Measured: v0.21.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path; already declares PDF/A-3b)
- `flavour`: `"pdfa-3b"`

**Parameters**

```jsonc
{
  "inputPath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "flavour": "pdfa-3b",
  "outputFile": "output.pdf"
}
```

**Returned JSON** (warnings abbreviated)

```jsonc
{
  "pageCount": 1,
  "bytes": 92945,
  "path": "/absolute/path/to/output.pdf",
  "flavour": "3b",
  "addedRequirements": ["XMP pdfaid (part 3, conformance B)"],
  "wasDeclared": true,
  "warnings": [
    "The document already has a trailer /ID; it was left unchanged.",
    "The document already declares a GTS_PDFA1 output intent; it was left unchanged.",
    "This file now CLAIMS PDF/A-3b (pdfaid:part=3, conformance=B), but conformance was NOT checked here. … Verify before relying on it: pdf-verify-mcp validate_conformance(flavour: \"pdfa-3b\") …"
  ]
}
```

That warning is by design, not an anomaly — do not discard it. The verdict is veraPDF's `validate_conformance`.
:::

## attach_file

**Attach File (Embedded File)**

Embed (attach) a file into a PDF. Registers it under /Names /EmbeddedFiles and the catalog /AF, with an AFRelationship. For workflows that bundle "a human-readable invoice PDF + machine-readable data (CSV/XML)" into one file; PDF/A-3 (ISO 19005-3) and PDF/A-4f permit such attachments. On a document that declares PDF/UA-2, pass "description": without it the attachment has no /Desc, a PDF/UA-2 check fails (veraPDF rule 8.14.1-1), and the response carries a warning.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `attachmentPath` | string (minLength 1) | **yes** |  | Path of the file to embed: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `name` | string (minLength 1) | no |  | Display name inside the PDF. Defaults to the original filename. Must not duplicate an existing attachment. |
| `description` | string (minLength 1) | no |  | Description of the attachment (/Desc; CJK fine). |
| `mimeType` | string (minLength 1) | no |  | MIME type. Inferred from the extension when omitted (e.g. .csv → text/csv). |
| `relationship` | `"Source"` \| `"Data"` \| `"Alternative"` \| `"Supplement"` \| `"Unspecified"` | no |  | Relation to the document content (PDF/A-3 §6.8). Data = machine-readable data with the same content as the document (invoice XML/CSV etc.) / Source = the source data of the document / Alternative = an alternative representation / Supplement = supplementary material / Unspecified = unknown (default). PDF/A-3 requires a meaningful value, so omission warns. |
| `preserveSignatures` | boolean | no |  | Edit a signed PDF by appending an incremental update (ISO 32000-2 §7.5.6), which leaves the existing bytes unchanged (§12.8.1 NOTE 1). Default false. Refused when no /ByteRange array fits this file (it was rewritten after signing). Changes beyond the certification (DocMDP) permission level are refused. To check the signatures, use pdf-verify-mcp verify_signatures. An encrypted PDF (Standard handler, V 5, R 6, AESV3, empty user password) is edited only with this flag, signed or not: the added strings and streams are encrypted with the key of the document, and an edit that its permissions (/P) do not allow is refused with ENCRYPTION_PERMISSION_DENIED. ensure_pdfa refuses encrypted files. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning PDF/A-3 requires a meaningful `relationship`
Pass `Source` / `Data` / `Alternative` / `Supplement`. Omitting it warns and the value is `Unspecified` (ISO 19005-3 §6.8).
:::

::: warning With attachments, PDF/A-4 must be `"pdfa-4f"`
Plain `"pdfa-4"` requires every attachment to be PDF/A itself. Bundling CSV or JSON means `ensure_pdfa` flavour `"pdfa-4f"`. Apply `ensure_pdfa` **after** the attachment.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: details Worked example — "Embed a CSV as Data"
- Measured: v0.21.0
- Specimen: `docs/specimens/selfmade-base.pdf` (pass an absolute path)
- Attachment: `docs/specimens/publish-demo-data.csv`
- `name`: `"invoice-data.csv"` (a duplicate name is `INVALID_ARGUMENT`)
- `relationship`: `"Data"`

**Parameters**

```jsonc
{
  "inputPath": "/absolute/path/to/docs/specimens/selfmade-base.pdf",
  "attachmentPath": "/absolute/path/to/docs/specimens/publish-demo-data.csv",
  "name": "invoice-data.csv",
  "description": "Machine-readable invoice data",
  "relationship": "Data",
  "outputFile": "output.pdf"
}
```

**Returned JSON**

```jsonc
{
  "pageCount": 1,
  "bytes": 19070,
  "path": "/absolute/path/to/output.pdf",
  "attachment": {
    "name": "invoice-data.csv",
    "bytes": 114,
    "mimeType": "text/csv",
    "relationship": "Data"
  },
  "attachments": ["invoice-data.csv"]
}
```

A file that already has that name (e.g. `publish-demo.pdf` with `publish-demo-data.csv`) returns `INVALID_ARGUMENT`.
:::

## rotate_pages

**Rotate Pages**

Rotate pages clockwise (90/180/270 degrees). All pages when pages is omitted.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputPath` | string (minLength 1) | **yes** |  | Path of the PDF to read: relative to the input folders or the output folder set when the server was started (PDF_INPUT_DIRS / PDF_OUTPUT_DIR; a relative path is looked up in each), or an absolute path inside them. |
| `rotation` | `90` \| `180` \| `270` | **yes** |  | Clockwise rotation (degrees): 90 / 180 / 270. |
| `pages` | string (minLength 1) | no |  | Target pages, "1,3-5" (1-based). All pages when omitted. |
| `outputFile` | string (minLength 1) | no |  | Name of the PDF to write, relative to the output folder set when the server was started (PDF_OUTPUT_DIR), e.g. "report.pdf" or "2026/report.pdf". Must end with .pdf; missing subfolders are created; absolute paths and ".." are refused. When omitted, a base64 string is returned instead. Replaces outputPath (removed in 0.35.0). |
| `overwrite` | boolean | no |  | Replace an existing file. Default false: when the file already exists the call is refused (INVALID_ARGUMENT, detail.reason OUTPUT_EXISTS) and nothing is written. |
| `returnBase64` | boolean | no |  | When true, include a base64 string in the result in addition to saving. |
| `allowBreakingSignatures` | boolean | no |  | When the target holds a signature dictionary (a /ByteRange array), the default is an error. Set true to rewrite the whole file anyway, which invalidates the signatures: the signature dictionaries stay in the output, but the bytes their /ByteRange pointed to are rewritten. |
| `allowLargeFile` | boolean | no |  | true edits an input over the size limit (PDF_WRITER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_WRITER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the input. Ask the user first. Default false. |

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
This is not a signature-preserving operation. Set `allowBreakingSignatures: true` only if invalidating signatures is acceptable. They are not invalidated unless stated.
:::
