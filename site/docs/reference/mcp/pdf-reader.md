---
description: "Tools reference for pdf-reader-mcp v0.54.0 — parameters, types, defaults and returns of all 20 tools, generated from the server's tools/list."
---

# pdf-reader-mcp — Tools Reference

<!-- GENERATED FILE — do not edit. Parameters and returns: the server. Worked examples: scripts/reference-examples/. -->

::: info
Auto-generated from the `tools/list` handshake of **v0.54.0** (20 tools). Do not edit by hand — regenerate with `node scripts/generate-reference.mjs`.
:::

**This page is the generated reference** — every tool's parameters, types, defaults and returns, transcribed from the server's `tools/list` (the source of truth is the server itself). For the server's responsibilities, boundaries and how to use it, see the [guide page](/mcp/pdf-reader).

## Tools

| Tool | Summary |
|---|---|
| [`get_page_count`](#get-page-count) | Get the total number of pages in a PDF document. |
| [`get_metadata`](#get-metadata) | Extract metadata from a PDF document including title, author, creation date, page count, PDF version, and structural information. |
| [`read_text`](#read-text) | Extract text content from a PDF document with Y-coordinate-based reading order preservation. |
| [`search_text`](#search-text) | Search for text within a PDF document. |
| [`read_images`](#read-images) | Extract embedded images from a PDF document as PNG or JPEG files. |
| [`read_url`](#read-url) | Fetch a PDF from a URL and extract its text content. |
| [`render_page`](#render-page) | Rasterise pages of a PDF to PNG or JPEG images, returned as MCP image content blocks. |
| [`summarize`](#summarize) | Generate a quick overview report of a PDF document. |
| [`inspect_structure`](#inspect-structure) | Examine PDF internal object structure including catalog entries, page tree, and object statistics. |
| [`inspect_catalog`](#inspect-catalog) | List a PDF's attachments (embedded files: name, MIME type, size, /AFRelationship), bookmarks (outline), layers, XMP declarations and open actions — the document-level components hanging off the catalog dictionary (ISO 32000-2 §7.7.2, Table 29) that page-oriented readers drop. |
| [`inspect_tags`](#inspect-tags) | Analyze the Tagged PDF structure tree for accessibility assessment. |
| [`inspect_struct_parents`](#inspect-struct-parents) | Count what links page content back to structure elements in a Tagged PDF: the structural parent tree (/ParentTree, ISO 32000-2 §14.7.5.4) and the pages, annotations and XObjects whose StructParents / StructParent key points into it. |
| [`inspect_fonts`](#inspect-fonts) | List all fonts used in a PDF document with their properties. |
| [`inspect_annotations`](#inspect-annotations) | Extract and categorize all annotations in a PDF document, including annotations whose annotation flags (the annotation dictionary's F, ISO 32000-2 Table 167) hide them from the screen. |
| [`inspect_signatures`](#inspect-signatures) | Examine digital signature fields in a PDF document. |
| [`inspect_form`](#inspect-form) | Read the fields of a PDF interactive form (AcroForm): name, kind, and value. |
| [`extract_tables`](#extract-tables) | Extract every `<Table>` subtree from a Tagged PDF as a structured row/cell list, optionally rendered as Markdown tables. |
| [`extract_structured_text`](#extract-structured-text) | Extract a tagged PDF's text in logical content order, with each piece labelled by its structure type. |
| [`locate_objects`](#locate-objects) | Report where the given objects sit on the page. |
| [`compare_structure`](#compare-structure) | Compare the internal structures of two PDF documents and identify differences. |

## get_page_count

**Get PDF Page Count**

Get the total number of pages in a PDF document.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

markdown (default) — the page count as a bare number, e.g. "126". This is the number the
pages arguments of the other tools are checked against.
json — { pageCount, scope }. scope.declaredCount is the /Count the root page tree node
declares (ISO 32000-2 §7.7.3.2), scope.pagesReached is the number of pages reached by
walking the page tree, and scope.pageTree says whether that walk could be done. The two
numbers can differ in a file whose writer got /Count wrong; this server reports both and
does not judge which is right. A value that could not be read is null, not 0.

Examples:
- Quick check before deciding which pages to extract
- Validate a PDF file is readable

::: details Worked example — "Just the page count"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)

Lightweight: header only.

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf"
}
```

**Returned value**

```jsonc
1
```
:::

## get_metadata

**Get PDF Metadata**

::: warning Deprecated
:::

Extract metadata from a PDF document including title, author, creation date, page count, PDF version, and structural information.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Metadata including: title, author, subject, keywords, creator, producer, creation/modification dates, page count, PDF version, linearized/encrypted/tagged/signature flags, file size.

The eight document-level fields are read from both the document information dictionary (ISO 32000-2 §14.3.3) and the XMP metadata stream (§14.3.2: dc:title, dc:creator, dc:description, pdf:Keywords, xmp:CreatorTool, pdf:Producer, xmp:CreateDate, xmp:ModifyDate). When both hold a value, PDF 2.0 and later use the XMP value (§14.3.3 deprecates the dictionary for this in PDF 2.0) and earlier versions use the dictionary — except the two dates, which use the dictionary in every version: §14.3.3 does not deprecate CreationDate and ModDate, and §14.5 compares PieceInfo's LastModified with the dictionary's ModDate. Values are returned as written: dictionary dates look like "D:20260915100000+09'00'", XMP dates like "2026-09-15T10:00:00+09:00".
metadataSources names the source of each field ("info", "xmp" or null). metadataConflicts lists fields where the two sources differ (dates compared as instants) — this server does not say which one is right. xmpMetadata says whether the stream was read, is absent, or is present but could not be read; "could not be read" is not "absent".

Examples:
- Get document properties for cataloging
- Check if a PDF is tagged (accessibility)
- Verify PDF version compatibility

::: details Worked example — "Title, and is it tagged?"
- Measured: v0.15.0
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
  "title": "請求書（サンプル）— pdf-publish デモ",
  "author": "PDF Agent Stack",
  "pageCount": 1,
  "pdfVersion": "1.7",
  "isEncrypted": false,
  "isTagged": true,
  "hasSignatures": false,
  "fileSize": 88943
}
```

`isTagged` is an observation. It is not a PDF/UA verdict.
:::

## read_text

**Read PDF Text**

Extract text content from a PDF document with Y-coordinate-based reading order preservation.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | no |  | Page range to process. Format: "1-5", "3", or "1,3,5-7". Omit for all pages. |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `splitColumns` | integer (1–3) | no |  | Number of columns to use when reordering text. 1 (default) = existing Y-sort. 2 or 3 = bucket by X-coordinate left-to-right. Use for untagged 新旧対照表 / two-column PDFs where Y-sort would interleave columns. Tagged PDFs with proper `<Table>` markup should use extract_tables instead. |
| `compactWhitespace` | boolean | no |  | When true, collapse runs of whitespace (incl. fullwidth space U+3000) to a single ASCII space and trim each line. Reduces token consumption on Japanese form-style PDFs. Default: false (no whitespace normalization). |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

`{ scope, pages }`. `scope.actualText.method` says how structure-element /ActualText was looked up: `parentTree` (only the pages asked for), `fullWalk` (whole structure tree; `reason` says why when `pages` was given) or `none`. `pages` is the extracted text organized by page number, preceded by the extractability tally. With `splitColumns >= 2`, columns are separated by a blank line so a downstream LLM can tell them apart.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Extract all text: { filePath: "/path/to/doc.pdf" }
- Untagged 新旧対照表: { filePath: "/path/to/older-shinkyu.pdf", splitColumns: 2 }
- Japanese form template: { filePath: "/path/to/form.pdf", compactWhitespace: true }

::: details Worked example — "The text of page 1"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `pages`: `"1"`
- `responseFormat`: `"json"`

This specimen is tagged, so when order matters call [`extract_structured_text`](#extract-structured-text) first.

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "pages": "1",
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "scope": {
    "textExtraction": { "status": "read" },
    "extractabilityObservation": { "status": "read" }
  },
  "pages": [
    {
      "page": 1,
      "text": "請求書（サンプル）— pdf-publish デモ\n請求書（サンプル）\n株式会社サンプル商事 御中\n…",
      "extractability": {
        "page": 1,
        "unmappableFonts": [],
        "state": "extracted"
      }
    }
  ]
}
```

If `extractability.state` is `no_text_layer` or `not_extractable`, the next call is [`render_page`](#render-page).
:::

## search_text

**Search PDF Text**

Search for text within a PDF document. Returns matching locations with surrounding context.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `query` | string (minLength 1) | **yes** |  | Text to search for (case-insensitive) |
| `pages` | string | no |  | Page range to process. Format: "1-5", "3", or "1,3,5-7". Omit for all pages. |
| `contextChars` | integer (0–500) | no | `80` | Number of characters to show before and after each match |
| `maxResults` | integer (1–100) | no | `20` | Maximum number of matches to return |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Search matches with page number, matched text, and surrounding context, plus `scope` — which of the two readings behind the answer were done: searching the characters on the page, and observing whether those characters have a route to Unicode (ISO 32000-2 §9.10.1). When the search itself could not run, `totalMatches` and `matches` are `null` rather than `0` and `[]`: "could not search" and "searched and found nothing" are different answers. `scope.actualText` says how structure-element /ActualText was looked up, as in read_text.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

When more matches were found than maxResults, `truncated` is `true` and the JSON `hint` says how to get the rest (narrow `pages`, or raise maxResults).

Examples:
- Search entire PDF: { filePath: "/path/to/doc.pdf", query: "digital signature" }
- Search specific pages: { filePath: "/path/to/doc.pdf", query: "error", pages: "1-10" }

::: details Worked example — "Which page is 『請求明細』 on?"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `query`: `"請求明細"`
- `responseFormat`: `"json"`

The search runs over the same text `read_text` returns.

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "query": "請求明細",
  "maxResults": 3,
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "scope": {
    "textExtraction": { "status": "read" },
    "extractabilityObservation": { "status": "read" }
  },
  "query": "請求明細",
  "totalMatches": 1,
  "matches": [
    {
      "page": 1,
      "lineIndex": 5,
      "text": "請求明細",
      "contextBefore": "",
      "contextAfter": ""
    }
  ],
  "truncated": false
}
```
:::

## read_images

**Read PDF Images**

Extract embedded images from a PDF document as PNG or JPEG files.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | no |  | Page range to process. Format: "1-5", "3", or "1,3,5-7". Omit for all pages. |
| `format` | `"png"` \| `"jpeg"` | no |  | Encoding of the returned images. png (default) is lossless; jpeg is smaller and drops alpha (composited over white). |
| `quality` | integer (1–100) | no |  | JPEG quality 1-100 (default 80). Ignored when format is png. |
| `maxWidth` | integer (1–10000) | no |  | Downscale images wider than this, averaging over the source pixels. Images are never enlarged. Omit to return each image at its own size. |
| `maxHeight` | integer (1–10000) | no |  | Downscale images taller than this. Never enlarges. |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

A text block with the metadata table and any omissions, then one image content block per returned image.

Examples:
- Extract all images: { filePath: "/path/to/doc.pdf" }
- A scanned page, small enough to look at: { filePath: "/path/to/scan.pdf", pages: "1", maxWidth: 1200, format: "jpeg" }

## read_url

**Read PDF from URL**

Fetch a PDF from a URL and extract its text content. Text is ALL this tool returns — see the scope note below.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `url` | string | **yes** |  | URL pointing to a PDF file (HTTP or HTTPS) |
| `pages` | string | no |  | Page range to process. Format: "1-5", "3", or "1,3,5-7". Omit for all pages. |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `splitColumns` | integer (1–3) | no |  | Number of columns to use when reordering text. 1 (default) = existing Y-sort. 2 or 3 = bucket by X-coordinate left-to-right. Use for untagged 新旧対照表 / two-column PDFs where Y-sort would interleave columns. Tagged PDFs with proper `<Table>` markup should use extract_tables instead. |
| `compactWhitespace` | boolean | no |  | When true, collapse runs of whitespace (incl. fullwidth space U+3000) to a single ASCII space and trim each line. Reduces token consumption on Japanese form-style PDFs. Default: false (no whitespace normalization). |

### Returns

`{ scope, pages }`: `pages` is the extracted text by page number, and `scope` says which of the two readings behind it were done — taking the characters off the page, and observing whether those characters have a route to Unicode (ISO 32000-2 §9.10.1). Either can fail on its own; only when neither could be done is this an error, and it then names both reasons.

Examples:
- Read remote PDF: { url: "https://example.com/document.pdf" }
- Untagged 2-column PDF: { url: "https://...", splitColumns: 2 }
- Japanese form: { url: "https://...", compactWhitespace: true }

## render_page

**Render PDF Page**

Rasterise pages of a PDF to PNG or JPEG images, returned as MCP image content blocks.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string (minLength 1) | **yes** |  | Page range to render. Required: rendering all pages is never implicit. |
| `dpi` | integer (36–600) | no |  | Rasterisation density (default 150). PDF points are 1/72 inch. |
| `maxWidth` | integer (1–10000) | no |  | Cap on the rendered width in pixels; wins over dpi when smaller. |
| `format` | `"png"` \| `"jpeg"` | no |  | png (default, lossless) or jpeg (smaller — usually right for scans). |
| `quality` | integer (1–100) | no |  | JPEG quality 1-100 (default 80). Ignored for png. |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

A text block that starts with "## Scope of this reading" (the pages requested, the pages rendered, and each page not rendered with the reason — present even when every page was rendered), then per-page metadata (point size, pixel size, effective dpi, bytes) and any omissions, then one image content block per rendered page.

Rasterising a page can take unbounded time — a function-based shading (ISO 32000-2 §8.7.4.5.2) evaluates its function for every pixel, and a PostScript calculator function (§7.10.5) has no length limit in the clause. Each page therefore gets 20 seconds (`PDF_READER_RENDER_TIMEOUT_MS` overrides it); the rendering runs off the main thread, so a page that does not finish is stopped and named in the omissions rather than taking the server down with it. The pages rendered before it are still returned, and the pages after it are reported separately as not attempted — "could not be rendered" and "never started" are different answers.

A rendered page is not proof that everything on it was drawn. The renderer may skip a tiling pattern (ISO 32000-2 §8.7.3.1) whose cell is so small that filling the area would take an extremely large number of tiles: the page is returned as rendered, with that area left unpainted, and nothing in the response says so. Measured: a pattern with `/YStep` 0.01 over a 500-point square was drawn, one with 0.001 or smaller was not. When a page looks emptier than its content suggests, inspect its resources with `inspect_structure` or `locate_objects`.

Examples:
- A scanned page: { filePath: "/path/to/scan.pdf", pages: "1", format: "jpeg" }
- A diagram at high detail: { filePath: "/path/to/doc.pdf", pages: "3", dpi: 300 }

## summarize

**Summarize PDF**

Generate a quick overview report of a PDF document.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Summary including: page count, PDF version, file size, tagged/encrypted/signature flags, text presence, per-document text extractability, the pages that are not fully extractable, image count, a text preview from page 1, and the `next` suggestions.

Five separate readings produce that summary — the document information, the text of page 1, the image count, the extractability observation, and the XMP declarations — and any of them can fail on its own. `scope` says which were done. A field whose reading did not happen is `null`, never `0`, `false` or `""`: "not read" and "read and found nothing" are different answers, and `next` stays silent about any premise that was not observed.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Quick overview: { filePath: "/path/to/doc.pdf" }
- Machine-readable: { filePath: "/path/to/doc.pdf", responseFormat: "json" }

::: details Worked example — "Give me an overview of this PDF"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
}
```

**Returned JSON** (`textPreview` omitted)

```jsonc
{
  "scope": {
    "metadata": { "status": "read" },
    "textPreview": { "status": "read" },
    "imageCount": { "status": "read" },
    "extractabilityObservation": { "status": "read" }
  },
  "metadata": {
    "title": "請求書（サンプル）— pdf-publish デモ",
    "pageCount": 1,
    "pdfVersion": "1.7",
    "isEncrypted": false,
    "isTagged": true,
    "hasSignatures": false,
    "fileSize": 88943
  },
  "imageCount": 0,
  "hasText": true,
  "textExtractability": "extracted",
  "unreadablePages": [],
  "next": [
    "isTagged is true: extract_structured_text returns the body in logical content order …"
  ]
}
```

`isTagged: true` and `textExtractability: "extracted"`, so the next call is [`extract_structured_text`](#extract-structured-text). `next` is a suggestion, not an order.
:::

## inspect_structure

**Inspect PDF Structure**

Examine PDF internal object structure including catalog entries, page tree, and object statistics.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Catalog entries (keys and COS types), page tree info (page count, MediaBox samples), object statistics, and encryption status.

Object statistics report three separate counts:
- byType: the COS type of each indirect object (ISO 32000-2 §7.3) — one of
  dict, stream, array, name, string, integer, real, boolean, null, ref
- byDocType: the /Type of each dictionary (Catalog, Pages, Page, Font, ObjStm, XRef, ...)
- unreadable: objects the cross-reference table names but that could not be read.
  This is counted apart from totalObjects: 0 means "every object was read", not "nothing was checked".
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Examine document catalog for structural features
- Count PDF objects and streams
- Check page dimensions across the document

::: details Worked example — "What is in the catalog?"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

`catalog` trimmed.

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
  "catalog": [
    { "key": "Type", "type": "name", "value": "Catalog" },
    { "key": "Pages", "type": "ref", "value": "ref(1)" },
    { "key": "StructTreeRoot", "type": "ref", "value": "ref(5)" },
    { "key": "Lang", "type": "string", "value": "ja" }
  ],
  "pageTree": {
    "totalPages": 1,
    "mediaBoxSamples": [{ "page": 1, "width": 595.28, "height": 841.89 }]
  },
  "objectStats": {
    "totalObjects": 52,
    "unreadable": 0
  },
  "isEncrypted": false,
  "pdfVersion": "1.7"
}
```

`unreadable: 0` means "every object was read", not "nothing was checked".
:::

## inspect_catalog

**Inspect PDF Catalog**

List a PDF's attachments (embedded files: name, MIME type, size, /AFRelationship), bookmarks (outline), layers, XMP declarations and open actions — the document-level components hanging off the catalog dictionary (ISO 32000-2 §7.7.2, Table 29) that page-oriented readers drop.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `maxOutlineItems` | integer (1–500) | no | `50` | How many outline (bookmark) items to list. The count and depth are always computed over the whole tree. |
| `outlineStart` | integer (1–10000) | no | `1` | Which outline item to start the list at, counted from 1 in document order (depth-first over /First and /Next). Pass the value a cut response names to continue the list. |
| `includeXmp` | boolean | no | `false` | Return the XMP packet text itself (capped at 64 KiB). Off by default: the declared values are extracted either way. |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

## inspect_tags

**Inspect Tagged PDF Structure**

Analyze the Tagged PDF structure tree for accessibility assessment.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Whether the PDF is tagged, the structure tree hierarchy with roles, max nesting depth, total element count, and role distribution (e.g., Document, P, H1, Table, Figure).
For an encrypted PDF whose key cannot be derived from the empty user password, isTagged and the counts are null and a note says why: the structure tree could not be read, which is not the same answer as "not tagged".
scope.structureTree is { status: "read" }, or { status: "failed", code, reason } when the structure tree could not be read.
When the file is cut short (no readable cross-reference table) and an object the structure tree refers to is not in the file, rootTag and the counts are null and scope.structureTree is { status: "failed", code: "INVALID_PDF", reason, missingObjects }: this is not a document without structure elements.

Examples:
- Check if a PDF is tagged for accessibility (PDF/UA)
- Inspect the tag hierarchy and role distribution
- Assess document structure quality

::: details Worked example — "Observe the tag structure"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

The full tree is omitted; counts only.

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
  "isTagged": true,
  "maxDepth": 5,
  "totalElements": 29,
  "roleCounts": {
    "Document": 1,
    "H1": 2,
    "P": 3,
    "H2": 2,
    "Table": 1,
    "TR": 4,
    "TH": 4,
    "TD": 12
  }
}
```

No pass/fail. PDF/UA judgment is pdf-verify-mcp's `validate_conformance`.
:::

## inspect_struct_parents

**Inspect the Structural Parent Tree**

Count what links page content back to structure elements in a Tagged PDF: the structural parent tree (/ParentTree, ISO 32000-2 §14.7.5.4) and the pages, annotations and XObjects whose StructParents / StructParent key points into it. Use it after a tagged PDF has been edited (pages, annotations or form fields added or removed), to see whether those links are still there — the element counts of the structure tree do not change when they are lost.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

- parentTree: nodes, leaves, depth, entries, least and greatest key, /ParentTreeNextKey, and a record of places that depart from the number-tree rules.
- holders: how many pages carry StructParents, how many annotations and XObjects carry StructParent / StructParents, and for each kind how many of those keys are not in the parent tree.
- keysHeldByMoreThanOneObject, and up to 10 examples of objects whose key is not in the parent tree.
- scope: what was walked (pages, annotations in /Annots, XObjects in page resources) and what was not (objects no page refers to, annotation appearance streams), and scope.structParents: { status: "read" } when everything to be walked was found.
When the file is cut short (no readable cross-reference table) and a page, annotation, XObject or parent tree node to be walked is not in the file, the counts are null and scope.structParents is { status: "failed", code: "INVALID_PDF", reason, missingObjects }: this is not a document without those links.
Counts only. It does not say whether the file is correct: that judgement is pdf-verify-mcp's.
When the structure tree could not be read (encrypted with a key that cannot be derived, or an unreadable catalog) structTreeRoot and the counts are null and a note says why; an untagged PDF has structTreeRoot false.

## inspect_fonts

**Inspect PDF Fonts**

List all fonts used in a PDF document with their properties.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Font name, type (TrueType, Type1, CIDFont, etc.), encoding, embedded/subset status, and pages where each font is used.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. If an object the font resources refer to is not in such a file, fonts and the three counts are null and scope.fonts is { status: "failed", code: "INVALID_PDF", reason, missingObjects }: this is not a document without fonts. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Check if all fonts are embedded (required for PDF/A, PDF/X)
- Identify font types and encodings
- Find which pages use specific fonts

::: details Worked example — "Which fonts are embedded?"
- Measured: v0.15.0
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
  "fonts": [
    {
      "name": "OAFEEB+NotoSansJP-Regular",
      "type": "Type0",
      "encoding": "Identity-H",
      "isEmbedded": true,
      "isSubset": true,
      "pagesUsed": [1]
    }
  ],
  "totalFontCount": 1,
  "embeddedCount": 1,
  "subsetCount": 1,
  "pagesScanned": 1
}
```
:::

## inspect_annotations

**Inspect PDF Annotations**

Extract and categorize all annotations in a PDF document, including annotations whose annotation flags (the annotation dictionary's F, ISO 32000-2 Table 167) hide them from the screen.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | no |  | Page range to process. Format: "1-5", "3", or "1,3,5-7". Omit for all pages. |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Total annotation count, breakdown by subtype (Link, Widget, Highlight, Text, etc.) and by page, flags for links/forms/markup presence, and individual annotation details. Each annotation carries annotationFlags (the F value, 0 when absent) and annotationFlagNames (e.g. ["Print", "NoView"]: not shown on screen but printed). rect is the file's Rect as [x1, y1, x2, y2] (lower-left, upper-right), null when absent or not 4 numbers, not the box a viewer draws.
appearance is the file's AP: normal / rollover / down are "stream", "subdict", "absent" (a missing R or D means N is used) or "unreadable"; states lists N's subdictionary keys; sameAsNormal says whether R / D are the same object as N. appearance is null when there is no AP (allowed for Link, Popup, Projection). appearanceState is the AS name. Nothing is judged. hasAppearance is pdf.js's view (true for a widget when NeedAppearances is set); NeedAppearances itself is in inspect_form.
scope says what was read: scope.annotations ({ status: "read" }) and scope.pagesRead (the pages read, in the form pages takes). A response cut at the length limit also has scope.notReturnedPages, equal to truncation.omittedPages.

Examples:
- Check for form fields (Widget annotations)
- Find all links in a document
- Inventory markup annotations (highlights, comments)

::: details Worked example — "Are there any annotations?"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

Zero means "read and found none", not "could not read".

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
  "totalAnnotations": 0,
  "bySubtype": {},
  "byPage": { "1": 0 },
  "annotations": [],
  "hasLinks": false,
  "hasForms": false,
  "hasMarkup": false
}
```
:::

## inspect_signatures

**Inspect PDF Digital Signatures**

Examine digital signature fields in a PDF document.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Total signature field count, signed/unsigned breakdown, and details for each field (signer name, reason, location, signing time, filter/subFilter).

Note: This tool inspects signature field structure only. Cryptographic signature verification is not performed.

When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason }. objects of 1 or more (N G obj found there) means an incremental update was probably cut short: the counts are those of the revision before it, signature fields in the objects after the marker are not counted, and note says so — a count of 0 is then not "no signature".

When the cross-reference table could not be read and was rebuilt from the objects found in the file, scope.crossReference is { status: "rebuilt", reason }, with one line in Markdown: the counts cover only the objects that are in the file.

Examples:
- Check if a PDF has been digitally signed
- Inspect signer information and signing dates
- Verify signature field structure

::: details Worked example — "Show me the signature-field structure"
- Measured: v0.15.0
- Specimen: `docs/specimens/selfmade-pades-lta.pdf` (pass an absolute path)
- `responseFormat`: `"json"`

No cryptographic verification is performed.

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
  "totalFields": 2,
  "signedCount": 2,
  "unsignedCount": 0,
  "fields": [
    {
      "fieldName": "Sig1",
      "isSigned": true,
      "reason": "known-good specimen",
      "signingTime": "D:20260811163237+09'00'",
      "filter": "Adobe.PPKLite",
      "subFilter": "ETSI.CAdES.detached"
    },
    {
      "fieldName": "Timestamp-938ea022-8782-4761-b0a2-a5ba44d069e4",
      "isSigned": true,
      "filter": "Adobe.PPKLite",
      "subFilter": "ETSI.RFC3161"
    }
  ],
  "note": "Cryptographic signature verification is not performed. Only field structure is inspected."
}
```

Whether a signature is mathematically valid is pdf-verify-mcp's `verify_signatures` / `verify_integrity`.
:::

## inspect_form

**Inspect PDF Form Fields**

Read the fields of a PDF interactive form (AcroForm): name, kind, and value.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

totalFields and one entry per terminal field (ISO 32000-2 §12.7.4): name (the fully qualified name, partial names joined with "."), kind (text / checkbox / radio / dropdown / optionlist / button / signature / unknown), value, defaultValue, options, flags (readOnly / required / noExport), alternateName (/TU), and widgets (page, objectNumber, appearanceState = /AS). Values use the shape a form-filling tool takes: text as a string, checkbox as true/false, radio as the /Opt export value (or the state name when there is no /Opt), choice fields as an array of strings. Signature and push-button fields carry no value. Also hasXfa and needAppearances.

When the fields could not be looked for (an encrypted document whose key cannot be derived, an unreadable catalog, or a file cut short so that /Fields or /Kids points to missing objects), totalFields and fields are null and scope.formFields says why: this is not a document without fields. This tool reports what the file holds; it does not judge whether values and appearances agree.

## extract_tables

**Extract Tables (Tagged PDF)**

Extract every `<Table>` subtree from a Tagged PDF as a structured row/cell list,
optionally rendered as Markdown tables.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | no |  | Page range to process. Format: "1-5", "3", or "1,3,5-7". Omit for all pages. |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Markdown — `# Extracted Tables` summary block followed by one
`## Table N — Page(s) …` section per table with a GFM table.

JSON — `{ isTagged, tables: [{ pages, index, headerRows, bodyRows, footerRows }],
totalTables, pagesScanned, note? }`. `index` is the table's 1-based position
in logical content order, document-wide.

Limitations:
- Untagged PDFs return an empty result and a `note`.
- An encrypted PDF whose key cannot be derived from the empty user password returns
  `isTagged`, `tables` and `totalTables` as `null` with a `note`: the structure
  tree could not be read, which is not the same answer as "not tagged".
- A file that is cut short (no readable cross-reference table) and lacks an object the
  structure tree refers to returns `tables` and `totalTables` as `null` with a `note`:
  this is not a document without tables.
- A JSON response cut at the length limit lists every page that has a table not returned in
  `truncation.omittedPages`, including a page that is partly returned
  (`truncation.partlyReturnedPages`); passing it as `pages` reaches all remaining tables.
- colspan/rowspan are not honoured (cells are listed in source order).
- Nested tables are not emitted separately (their text appears in the outer cell).

Examples:
- Pull 新旧対照表 from a kaisei tsutatsu PDF for diffing
- Convert 帳票 (form template) tables into structured data

::: details Worked example — "Give me this table as structured data"
- Measured: v0.15.0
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
  "isTagged": true,
  "tables": [
    {
      "pages": [1],
      "index": 1,
      "headerRows": [],
      "bodyRows": [
        {
          "cells": [
            { "text": "品目", "isHeader": true },
            { "text": "数量", "isHeader": true },
            { "text": "単価", "isHeader": true },
            { "text": "金額", "isHeader": true }
          ]
        },
        {
          "cells": [
            { "text": "PDF監査サービス", "isHeader": false },
            { "text": "1", "isHeader": false },
            { "text": "50,000", "isHeader": false },
            { "text": "50,000", "isHeader": false }
          ]
        }
        // … rows for タグ付きPDF生成 and 合計 follow
      ],
      "footerRows": []
    }
  ],
  "totalTables": 1,
  "pagesScanned": 1
}
```

On an untagged PDF the tables array is empty and a `note` is attached.
:::

## extract_structured_text

**Extract Structured Text**

Extract a tagged PDF's text in logical content order, with each piece labelled by its structure type.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | no |  | Page range to process. Format: "1-5", "3", or "1,3,5-7". Omit for all pages. An element that touches the range is returned whole, even if it continues outside it. |
| `roles` | string[] | no |  | Structure types to include, e.g. ["H1","H2"] to extract an outline. Omit for all roles. |
| `includeBbox` | boolean | no | `false` | Also report where each element is drawn, as boxes: one rectangle per page in PDF default user space (origin bottom-left, pt, normalised) — the form pdf-writer-mcp add_annotation takes. Each carries a basis: "layout-attribute-bbox" (the /BBox the file declares) or "text-extent" (measured from the element's text; images and vector art contribute nothing). Elements with no rectangle carry boxNote saying why. Off by default: it costs a second pass over every page. |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

isTagged, the document language, and a flat list of elements in logical content order.
Each element has: role, depth (nesting; top level is 0), text, pages, and optionally
alt / label / rows / boxes / boxNote.

`scope` says which of the two readings behind that answer were done — reading the structure tree, and observing whether the characters under it have a route to Unicode (ISO 32000-2 §9.10.1). When the structure tree could not be read, `isTagged` and `elements` are `null` rather than `false` and `[]`: "not read" and "read and found no tags" are different answers. The same holds for a file that is cut short (no readable cross-reference table) and lacks an object the structure tree refers to. A JSON response cut at the length limit lists every page that has an element not returned in `truncation.omittedPages`, including a page that is partly returned (`truncation.partlyReturnedPages`), and returns `extractability` only for the pages of the returned elements.

The list is flat with a depth field rather than nested — a depth-first pre-order plus
depth encodes the tree exactly, so nothing is lost. Table is the exception and carries
rows, because a table is two-dimensional and depth cannot express "row 2, column 3".

Key properties:
- Order is a depth-first traversal of the document's structure tree, which is how
  ISO 32000-2 §14.8.2.5 defines logical content order.
- An element that spans pages stays ONE element (pages is an array). A paragraph
  split across a page break is returned as one paragraph, not two.
- ActualText replaces the glyphs when present (§14.9.4: "a replacement, not a
  description"). Alt is reported separately in alt and never as text — it describes
  content that has no text (§14.9.3), so it must not leak into the body.
- Lbl (a list bullet or number) is reported in label, not mixed into text.
- A list nested in an item is returned as its own L and LI elements right after the
  parent item, never folded into the item's text. Inside the item's LBody (ISO 32000-1
  Table 336) it sits one level below the LI, since LBody itself is not returned; as a
  direct child of the parent L (ISO 32000-2 §14.8.4.8.2) it sits at the LI's level.
  Either way the item's pages and boxes cover its own label and body only, like its text;
  the nested L's own pages and boxes cover the nested items.
- Artifacts (page numbers, running heads) are excluded: §14.8.2.5 NOTE 3 puts them
  outside the logical content order.

With includeBbox (answers "where is this paragraph?", so an annotation can be placed on it):
Each element gains boxes — ONE RECTANGLE PER PAGE, because an element that spans pages
has no single rectangle. Each is { page, rect: {x1,y1,x2,y2}, basis } in PDF default user
space (origin bottom-left, pt, already normalised), which is exactly what pdf-writer-mcp
add_annotation takes: no coordinate system has to be reinterpreted in between. /Rotate and
a shifted /CropBox do not affect it.

basis says how strong the claim is, and the two are not the same kind of claim:
  - layout-attribute-bbox — the /BBox the file DECLARES for the element (ISO 32000-2
    Table 379). A statement by the producer about its own geometry, reported as-is.
    This is the only source for content that has no text.
  - text-extent — MEASURED from the text the element owns: baseline origin plus the
    font's ascent/descent. That is the line box, not the glyph outlines. Images and
    vector drawings contribute nothing to it.

When a declared /BBox does not cover the text measured inside it, that disagreement is
reported in boxNote rather than smoothed over.

An element with no rectangle has no boxes and carries boxNote saying why — a Figure
holding one image is the usual case (§14.8.4.8.5: such an element "should have a BBox
attribute"). Absent is not zero-sized, and neither is guessed at.

With pages as well, boxes cover the pages of the range only, measured from the content on
those pages. An element that reaches past the range (a Document or Sect spanning the whole
document, a paragraph continuing on the next page) lists the pages it was not measured on in
boxesOmittedPages, in the form pages takes; pass them as pages to get those rectangles.

Untagged PDFs return isTagged: false with a reason and no elements. Nothing is guessed
from coordinates — §14.8.2.5 NOTE 1 is explicit that page order need not match logical
order, so a guess could not be trusted. To add a structure scaffold, use pdf-writer-mcp
ensure_tagged and retry.

Examples:
- Extract a document outline: { filePath: "/doc.pdf", roles: ["H1","H2","H3"] }
- Get content for reflow / conversion, structure preserved: { filePath: "/doc.pdf" }
- Read the text of a specific section's pages: { filePath: "/doc.pdf", pages: "4-6" }
- Find where to put an annotation:
  { filePath: "/doc.pdf", roles: ["P"], includeBbox: true } → hand a box straight to
  pdf-writer-mcp add_annotation. To go the other way, from an object number a diff
  reported to a rectangle, use locate_objects.

::: details Worked example — "Headings and paragraphs in logical order, with positions"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `pages`: `"1"`
- `includeBbox`: `true`
- `responseFormat`: `"json"`

`elements` trimmed to the first two items.

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "pages": "1",
  "includeBbox": true,
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "scope": {
    "textExtraction": { "status": "read" },
    "extractabilityObservation": { "status": "read" }
  },
  "isTagged": true,
  "lang": "ja",
  "elements": [
    {
      "role": "H1",
      "depth": 1,
      "text": "請求書（サンプル）— pdf-publish デモ",
      "pages": [1],
      "boxes": [
        {
          "page": 1,
          "rect": { "x1": 56, "y1": 766.306, "x2": 375.194, "y2": 792.37 },
          "basis": "text-extent"
        }
      ]
    },
    {
      "role": "P",
      "depth": 1,
      "text": "株式会社サンプル商事 御中",
      "pages": [1],
      "boxes": [
        {
          "page": 1,
          "rect": { "x1": 56, "y1": 699.322, "x2": 190.464, "y2": 715.25 },
          "basis": "text-extent"
        }
      ]
    }
    // … H2 "請求明細", Table, remarks follow
  ]
}
```

`rect` is PDF user space (origin bottom-left, pt). pdf-writer-mcp's `add_annotation` takes it as-is. `basis` is `text-extent`, so it is measured from the text.
:::

## locate_objects

**Locate PDF Objects (object number → page and rectangle)**

Report where the given objects sit on the page.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **yes** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `objectNumbers` | integer (1–9007199254740991)[] | **yes** |  | Object numbers to locate, e.g. [25, 27]. Typically the objects pdf-verify-mcp's verify_integrity reported as changed. |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Per object: whether it exists, its /Type and /Subtype, and the places it occupies, each with the basis the coordinates rest on:
- annotation-rect — the object's own /Rect. Exact.
- page-box — the object is a page; the rectangle is its crop/media box.
- page-content-stream — the object draws the page; the rectangle is the WHOLE page, not the part that changed.
- page-resource — a font, image or colour space used by the page. No rectangle exists for it.

Limits (observations, not judgements):
- Narrowing a content stream to the paragraph that moved needs a content-stream walk with graphics state; this tool does not do it and says so rather than inventing a rectangle.
- An object that does not exist (freed by a later revision) is returned with found: false — not as "no coordinates".
- In an encrypted document, coordinates and types are still reliable (numbers and names are not encrypted, ISO 32000-1 §7.6.2) but field names are reported as null instead of mojibake.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. An object number not found in such a file is reported with found: false and a reason that says the file may be cut short, not that the object was freed. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Turn verify_integrity's "obj 27 was added after signing" into a page and rectangle
- Find which page a changed form field widget is on before annotating it

::: details Worked example — "Where are objects 7, 9 and 4?"
- Measured: v0.15.0
- Specimen: `docs/specimens/publish-demo.pdf` (pass an absolute path)
- `objectNumbers`: `[7, 9, 4]`
- `responseFormat`: `"json"`

Typical input is the object numbers pdf-verify-mcp's `verify_integrity` returned.

**Parameters**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "objectNumbers": [7, 9, 4],
  "responseFormat": "json"
}
```

**Returned JSON**

```jsonc
{
  "objects": [
    {
      "objectNumber": 7,
      "found": true,
      "type": "Page",
      "locations": [
        {
          "page": 1,
          "rect": { "x1": 0, "y1": 0, "x2": 595.28, "y2": 841.89 },
          "basis": "page-box"
        }
      ]
    },
    {
      "objectNumber": 9,
      "found": true,
      "type": null,
      "locations": [
        {
          "page": 1,
          "rect": { "x1": 0, "y1": 0, "x2": 595.28, "y2": 841.89 },
          "basis": "page-content-stream"
        }
      ],
      "reason": "This is the page's content stream, so the rectangle is the whole page. …"
    },
    {
      "objectNumber": 4,
      "found": true,
      "type": "Font",
      "subtype": "Type0",
      "locations": [{ "page": 1, "rect": null, "basis": "page-resource" }],
      "reason": "A resource is used by the page but has no rectangle of its own; …"
    }
  ],
  "isEncrypted": false
}
```

A `page-content-stream` rectangle is the whole page. To point at a paragraph, use [`extract_structured_text`](#extract-structured-text) with `includeBbox`.
:::

## compare_structure

**Compare PDF Structures**

Compare the internal structures of two PDF documents and identify differences.

### Parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `filePath1` | string (minLength 1) | **yes** |  | Path to the first PDF file (absolute, or relative to the input / output folders) |
| `filePath2` | string (minLength 1) | **yes** |  | Path to the second PDF file (absolute, or relative to the input / output folders) |
| `responseFormat` | `"markdown"` \| `"json"` | no | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | no |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### Returns

Structural comparison including: property-by-property diff (page count, PDF version, encryption, tagged status, object counts, page dimensions, file size, catalog entries, signatures), font comparison (fonts unique to each file and shared fonts), and a summary.

When non-white-space bytes follow the last %%EOF marker of a file, scope.file1.afterEof / scope.file2.afterEof ({ bytes, objects, reason }, the same values the single-file tools return) is set for that file only, and the Markdown has one line per such file. objects >= 1 means an incremental update was probably cut short: the compared values for that file (for example "Has Signatures") are those of the revision before it, and are not changed by this. Neither key is present when nothing follows the marker.

When the cross-reference table of a file could not be read and was rebuilt from the objects found in the file, scope.file1.crossReference / scope.file2.crossReference ({ status: "rebuilt", reason }) is set for that file only, with one line per such file in Markdown: the compared values for that file cover only the objects that are in the file.

The comparison needs both files, so an unreadable file is an error — but the error names which of the two could not be read, and says that the other one was fine.

Examples:
- Compare two versions of the same document
- Verify structural consistency across PDF exports
- Identify differences in PDF generation pipelines
