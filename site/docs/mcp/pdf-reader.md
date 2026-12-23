---
description: The MCP that observes what is inside a PDF and where it is (20 tools) — text, tables, tags, fonts, signature fields, bboxes. Observation, never judgment
---

# pdf-reader-mcp

**The server that reports what a PDF says and where on the page it says it.**
It extracts text, tables, the structure tree, fonts, annotations and signature fields, and returns the coordinates at which each of them is drawn. Everything it returns is an observed fact; it never judges whether that fact is correct.

- npm: [`@shuji-bonji/pdf-reader-mcp`](https://www.npmjs.com/package/@shuji-bonji/pdf-reader-mcp) / current v0.46.1 / [GitHub](https://github.com/shuji-bonji/pdf-reader-mcp)
- This page is the guide — responsibilities and boundaries. For every tool's parameters and returns, see the [tools reference](/reference/mcp/pdf-reader) (generated from `tools/list`)
- Works with no environment variables

## What this one server gives you

**If all you need is to read PDFs, this server alone is enough.**
"Summarize this PDF", "turn this table into CSV", "which fonts are embedded?" — all of it finishes here.

::: info
Unlike plain text extraction, this MCP server can read a tagged PDF in **logical reading order**, so multi-column layouts and tables do not come out scrambled.
:::

Beyond "what is inside", it also reports **where it is drawn on the page**.
Rectangles come back in the coordinate space [pdf-writer-mcp](/mcp/pdf-writer)'s `add_annotation` uses directly (PDF default user space, origin bottom-left, pt, normalised), so no coordinate system has to be reinterpreted in between.

| Question | Tool |
|---|---|
| "Where is **object 27**?" | `locate_objects` |
| "Where is **this paragraph / this heading**?" | `extract_structured_text` with `includeBbox` |

## What it gives you together with a Skill

This MCP server sits in the **fact** layer of the four (fact = what was observed): it returns observations and nothing else.
How far to read, and how to report what could not be read, is a Skill's job.

```mermaid
graph LR
  TARGET[/"the PDF to read"/] --> READER

  subgraph SELF["this MCP server"]
    READER[["pdf-reader-mcp<br>fact — the content, and where it is drawn"]]
  end

  VERIFY[["pdf-verify-mcp<br>judgment"]] -->|changed object numbers| READER
  READER -->|page + rectangle| WRITER[["pdf-writer-mcp<br>production"]]
  SPEC[["pdf-spec-mcp<br>norm"]]

  READ{{"pdf-read"}} -.->|orchestrates| READER
  TRUST{{"pdf-trust<br>incoming audit"}} -.->|orchestrates| READER & VERIFY & SPEC
  PUBLISH{{"pdf-publish<br>publish"}} -.->|orchestrates| WRITER & READER & VERIFY
```

Shapes carry meaning (→ [legend](/reference/glossary#how-to-read-the-diagrams-shape-legend)).

| Skill | What this server does there | Required? |
|---|---|---|
| [pdf-read](/skills/pdf-read) | The foundation. The Skill picks the reading path and makes the server report what it could not read | **Required** (v0.15.1+ recommended) |
| [pdf-publish](/skills/pdf-publish) | The read-back stage of write → read-back → verify | Recommended |
| [pdf-trust](/skills/pdf-trust) | Observation of signature-field structure, tags and metadata; locating changed objects | Optional |

**Pointing at a tampered region with an annotation** connects three servers in sequence. `verify_integrity` returns the object numbers; `locate_objects` turns them into pages and rectangles; pdf-writer's `add_annotation` takes those rectangles as-is.

## What it cannot do

- **It cannot say whether a signature is valid.** `inspect_signatures` reads the structure of signature fields; no cryptographic verification happens here
- **It cannot say whether a file conforms.** Verdicts belong to pdf-verify
- **It does not OCR.** Characters drawn as pixels are not readable. A page whose text cannot be extracted comes back not as an empty string but with the reason (no text layer / a font with no path to Unicode / could not be read)
- **It never guesses logical reading order from coordinates.** For an untagged PDF `extract_structured_text` returns `isTagged: false` and nothing more. If you need logical reading order, add tags first with pdf-writer's `ensure_tagged`
- An encrypted document whose key cannot be derived does not open. Counts such as the page count come back as `null`, and tools that return a list raise instead

## What it does not do

- Cryptographic verification (→ pdf-verify's `verify_signatures`)
- Conformance judgment (the `validate_*` tools are deprecated → pdf-verify's `validate_conformance`)
- Incremental-update history (→ pdf-verify's `verify_integrity`)

## Installation

Requires Node.js 22 or later (0.25.0 and later).

```jsonc
{
  "mcpServers": {
    "pdf-reader": {
      "command": "npx",
      "args": ["-y", "@shuji-bonji/pdf-reader-mcp@latest"]
    }
  }
}
```

## Environment variables

The size limits are set with environment variables in the configuration that starts the server (0.24.0 and later).

| Variable | What it sets | Default |
|---|---|---|
| `PDF_READER_MAX_FILE_SIZE_MB` | Size limit, in MiB, of a local PDF file that a tool reads whole (since 0.29.0; before that, of every local file) | `200` (`50` up to 0.26.1) |
| `PDF_READER_MAX_DOWNLOAD_SIZE_MB` | Size limit of a `read_url` download, in MiB. Separate from the limit above | `50` |

```jsonc
{
  "mcpServers": {
    "pdf-reader": {
      "command": "npx",
      "args": ["-y", "@shuji-bonji/pdf-reader-mcp@latest"],
      "env": { "PDF_READER_MAX_FILE_SIZE_MB": "400" }
    }
  }
}
```

Since 0.29.0 the limit applies only to reads whose memory grows with the file: `read_text`, `search_text`, `read_images`, `inspect_annotations` and `extract_structured_text` without `pages` (`extract_structured_text` since 0.31.0; before that, with or without `pages`); `summarize` and `extract_tables`; `inspect_structure` and `compare_structure`; and rebuilding a damaged cross-reference table. Tools that read only the byte ranges they need read a file over the limit. Measured on 0.28.0 with files of 1 GiB and 2.5 GiB of filler data, those tools used about 150 MiB at both sizes, a whole-file read about 1.1 times the file, and `inspect_structure` about 2.1 times.

A file over the limit is refused with `FILE_TOO_LARGE`. Its `next_actions` is `raise_size_limit`, which names the variable to set and a value that is enough for that file. When one of the five tools above that take `pages` was called without it, the same call with `pages` comes first. A file over 2 GiB cannot be read whole whatever the limit (a limit of the runtime), so its `next_actions` has only the call with `pages`.

The limit is this server's own setting, not a limit of the PDF format (ISO 32000-2 Annex C). The default of a local file is 200 MiB since 0.27.0; it was chosen from a measurement with an 800 MiB file of filler data, where a tool that reads the whole file used about 1.2 to 2.2 times the file size. It has not been measured on a real document of about 200 MiB. The default of `read_url` stays at 50 MiB. Since 0.25.0, `get_page_count`, `render_page`, and `read_images` / `inspect_annotations` given `pages` read only the byte ranges they need. Since 0.28.0, so do the tools that read the object structure (`inspect_catalog`, `inspect_tags`, `inspect_fonts`, `inspect_signatures`, `locate_objects`, and the structural part of every other tool): on an 800 MiB file of filler data they use about 140–155 MiB instead of about 950 MiB. The tools that go through every page without `pages`, and `inspect_structure` (which counts every object), still read the whole file, and since 0.29.0 the limit applies only to them. A file that changes while it is being read is refused with `INVALID_ARGUMENT` and `detail.reason: "FILE_CHANGED"`. Measured with 0.24.0 (before that change) and a 53.5 MiB, 3,700-page specification and the limit raised to 54 (a Linux VM with 3.9 GiB of memory, one run each): `read_text` and `render_page` of one page took 0.5 s or less, `search_text` over the whole document 6.1 s and `summarize` 8.3 s, with a peak server memory of 217 to 891 MiB. The per-tool figures are in the [README](https://github.com/shuji-bonji/pdf-reader-mcp#environment-variables).

## Common parameters

Almost every tool accepts these.

| Parameter | Type | Description |
|---|---|---|
| `filePath` **required** | string | Path to the PDF: an absolute path inside the input folders (`PDF_INPUT_DIRS`) or the output folder (`PDF_OUTPUT_DIR`), or a path relative to them (`contracts/signed.pdf`). With no folder set the call is refused with `LOCATIONS_NOT_SET`; a path outside the folders is refused with `OUTSIDE_LOCATIONS` (both are `detail.reason` of `INVALID_ARGUMENT`; since 0.35.0; see [Getting Started](/guide/getting-started) for the setting) |
| `responseFormat` | `markdown` / `json` | Output format. Default markdown |
| `pages` | string | Page range `"1-5"` / `"3"` / `"1,3,5-7"`. All pages when omitted (where supported) |

### When a response is too long

A response over 25,000 characters is cut. How it is cut depends on `responseFormat` (since 0.31.0).

- **JSON stays valid JSON.** The response is never cut in the middle of a value. The longest list is cut at an element boundary, and `truncation` at the top of the response says where (`path`), how many elements were returned (`returned`) out of how many (`total`), and what to do next (`hint`). Arrays of plain values such as page numbers are first written on one line, and a response that fits that way is not cut at all
- **Tools that return content per page** (`read_text`, `read_url`, `extract_structured_text` and others) also list the pages they read but did not return, in the form `pages` takes: `truncation.omittedPages` and `scope.notReturnedPages`. Pass that value as `pages` in the next call to get the rest
- **An object keyed by page number** (`byPage` of `inspect_annotations`) is cut at a key boundary like a list, and its keys not returned go to `omittedPages` (since 0.32.0). A response that still does not fit keeps its short fields (numbers, strings, booleans, `null`, empty lists and objects) and names the fields it dropped in `truncation.droppedKeys`
- **Markdown** is cut at 25,000 characters and ends with a note
- Both the JSON `hint` and the Markdown note name what that tool can do: a narrower `pages` for the page tools, `outlineStart` to continue the list (since 0.32.0; the JSON `hint` gives the value) or a smaller `maxOutlineItems` for `inspect_catalog`, fewer `objectNumbers` for `locate_objects`. For `inspect_structure`, `inspect_fonts`, `inspect_signatures`, `inspect_tags` and `compare_structure` they say that no argument narrows the output

Before 0.31.0 every response, JSON included, was cut at 25,000 characters with a Markdown note appended, so a long JSON response could not be parsed.

## Tools

Parameters, types and defaults are in the [tools reference](/reference/mcp/pdf-reader) (generated from `tools/list`).

| Tier | Tool | One-liner |
|---|---|---|
| 1 | [`read_text`](/reference/mcp/pdf-reader#read-text) | Reading-order text extraction (resolves /ActualText) |
| 1 | [`read_url`](/reference/mcp/pdf-reader#read-url) | Read a PDF straight from a URL |
| 1 | [`read_images`](/reference/mcp/pdf-reader#read-images) | Image extraction (base64) |
| 1 | [`search_text`](/reference/mcp/pdf-reader#search-text) | Case-insensitive search |
| 1 | [`get_metadata`](/reference/mcp/pdf-reader#get-metadata) | Metadata |
| 1 | [`get_page_count`](/reference/mcp/pdf-reader#get-page-count) | Page count (lightweight) |
| 1 | [`summarize`](/reference/mcp/pdf-reader#summarize) | Overview report |
| 1 | [`render_page`](/reference/mcp/pdf-reader#render-page) | Rasterise a page to PNG / JPEG (for documents that cannot be read as text) |
| 2 | [`extract_structured_text`](/reference/mcp/pdf-reader#extract-structured-text) | Text in logical content order (tagged PDFs) |
| 2 | [`extract_tables`](/reference/mcp/pdf-reader#extract-tables) | Structured extraction of `<Table>` subtrees |
| 2 | [`inspect_structure`](/reference/mcp/pdf-reader#inspect-structure) | Internal object structure |
| 2 | [`inspect_catalog`](/reference/mcp/pdf-reader#inspect-catalog) | Document-level inventory from the catalog (bookmarks, layers, attachments, XMP declarations, OpenAction) |
| 2 | [`inspect_tags`](/reference/mcp/pdf-reader#inspect-tags) | Observation of the structure tree |
| 2 | [`inspect_struct_parents`](/reference/mcp/pdf-reader#inspect-struct-parents) | Shape of the structural parent tree (`/ParentTree`), and how many pages, annotations and XObjects carry `StructParent` / `StructParents` (since 0.36.0) |
| 2 | [`inspect_fonts`](/reference/mcp/pdf-reader#inspect-fonts) | Fonts and embedding status |
| 2 | [`inspect_annotations`](/reference/mcp/pdf-reader#inspect-annotations) | Annotation classification and inventory |
| 2 | [`inspect_signatures`](/reference/mcp/pdf-reader#inspect-signatures) | **Structural** observation of signature fields |
| 2 | [`inspect_form`](/reference/mcp/pdf-reader#inspect-form) | Interactive form (AcroForm) fields: name, kind, value, flags, and each widget's appearance state `/AS` (since 0.45.0) |
| 2 | [`locate_objects`](/reference/mcp/pdf-reader#locate-objects) | Object number → page + rectangle |
| 3 | [`compare_structure`](/reference/mcp/pdf-reader#compare-structure) | Structural comparison of two PDFs |

## How to use it

Decide which tool reads the body only after calling [`summarize`](/reference/mcp/pdf-reader#summarize). If all you need is the page count, [`get_page_count`](/reference/mcp/pdf-reader#get-page-count) is lighter. Prompt → parameters → returned JSON for each tool is at the end of that tool on the [tools reference](/reference/mcp/pdf-reader).

### Decide which tool to read with

`summarize` returns `metadata.isTagged` and `textExtractability`. Those two fields pick the body-text path. `next` is a suggestion from the observations, not an instruction you must follow.

```mermaid
flowchart TD
  S["summarize"] --> T{"metadata.isTagged"}
  T -->|true| EST["extract_structured_text"]
  EST --> TAB{"need the table?"}
  TAB -->|yes| ET["extract_tables"]
  T -->|false| RT["read_text"]
  S --> X{"textExtractability"}
  X -->|extracted| OK["body-text tools above"]
  X -->|"no_text_layer or not_extractable"| RP["render_page"]
```

Position on the page is a separate path from the body text. The tool depends on whether you are pointing at a paragraph or at an object number.

```mermaid
flowchart TD
  P["need a location"] --> Q{"what are you pointing at?"}
  Q -->|paragraph / heading| BBOX["extract_structured_text<br/>includeBbox: true"]
  Q -->|object number| LOC["locate_objects"]
```

### Use the bookmarks as a table of contents

In a long document, read the bookmarks before the body. [`inspect_catalog`](/reference/mcp/pdf-reader#inspect-catalog) lists each bookmark with its title, depth and `page`, and that `page` can go straight into `pages` of the tool that reads the body.

```mermaid
flowchart LR
  C["inspect_catalog<br/>bookmark → page"] --> R["read_text / extract_structured_text<br/>pages: that range"]
```

Since 0.31.0, a bookmark that points at a named destination (ISO 32000-2 §12.3.2.4) is resolved to its page too. Before that its `page` was `null`; S1000D Issue 4.2 and Issue 7 write every bookmark that way. `named` keeps the name, and `namedResolution` says whether it was resolved (`resolved`, with `via`: `catalog-dests` or `name-tree`) or why `page` is `null` (`not_found`, `not_a_page`, `unreadable`). The same applies to the GoTo targets of `/OpenAction` and `/AA`. The bookmark list is cut after `maxOutlineItems` items (default 50, at most 500); `count` and depth always cover the whole tree. Since 0.32.0, `outlineStart` lists the bookmarks from a later item (counted from 1 in document order), and `outlines.start` says where the returned items begin. Before that, a document with more than 500 bookmarks could not be listed past item 500. On S1000D Issue 4.2 a JSON response with `maxOutlineItems: 500` is cut after 69 items, and its `hint` says `outlineStart: 70`.

### Get the body text

| Document | Tool | Why |
|---|---|---|
| Tagged PDF | [`extract_structured_text`](/reference/mcp/pdf-reader#extract-structured-text) | Logical content order (the depth-first traversal of ISO 32000-2 §14.8.2.5). The only tool that can answer "what is the text of the H1?" |
| Tables in a tagged PDF | [`extract_tables`](/reference/mcp/pdf-reader#extract-tables) | `<TR>` → `<TH>`/`<TD>` structure, with kerning whitespace removed (「消 費 税 法」→「消費税法」) |
| Untagged | [`read_text`](/reference/mcp/pdf-reader#read-text) | Y-coordinate reading order. Multi-column documents split by X coordinate with `splitColumns: 2` / `3` |

Three things to know about `read_text`:

- It resolves `/ActualText` replacements (ISO 32000-2 §14.9.4) on both paths the clause defines: structure elements and `Span` marked content. Ligature-substituted and hyphenation-fixed words come back spelled the way a viewer shows them
- [`search_text`](/reference/mcp/pdf-reader#search-text) runs over that same text, so hits use the post-replacement spelling
- Japanese forms indented with fullwidth spaces benefit from `compactWhitespace: true`, which cuts tokens by 20–40%

**Pages that cannot be read as text go to [`render_page`](/reference/mcp/pdf-reader#render-page) instead.** That covers pages where `read_text` reports `no_text_layer` (a scan) or `not_extractable`, and equally vector art, forms, handwriting and seal impressions.

[`read_images`](/reference/mcp/pdf-reader#read-images) only pulls out the image XObjects a page embeds. `render_page` draws **everything on the page**. Rendering uses PDFium compiled to WebAssembly, **a different engine** from the pdf.js this server reads text with. When the two behave differently on a broken file, neither output is evidence for the other. `pages` is required. Rendering every page never happens implicitly.

Six things to know about `extract_structured_text` output:

- Elements form a flat list with `role` / `depth` / `text` / `pages`. Pre-order plus `depth` encodes the tree exactly
- An element spanning pages stays **one element**; paragraphs are not split
- With `pages`, an element that touches the range is returned whole, with its text from pages outside the range. Since 0.31.0 the server reads the text of only the pages the returned elements carry text on, instead of every page (S1000D Issue 4.2, 3,547 tagged pages, `pages: "1"`: 20.0 s and 800 MiB → 6.5 s and 533 MiB). The structure tree is still walked whole
- With `pages` and `includeBbox`, rectangles cover the pages of the range only (since 0.32.0). An element that reaches past the range (a `Document` spanning the whole document, a paragraph continuing on the next page) lists the pages it was not measured on in `boxesOmittedPages`, in the form `pages` takes. On Issue 4.2, `pages: "1500-1502"` with `includeBbox` went from 35.4 s and 1,372 MiB to 6.2 s and 562 MiB
- `alt` is returned separately rather than mixed into `text` (§14.9.3), and `Lbl` (list bullets) goes to `label`
- Artifacts (page numbers, running heads) are excluded

### Get a location on the page

`locate_objects` and `extract_structured_text` (`includeBbox: true`) attach a **`basis`** to every rectangle. Each looks like `{x1, y1, x2, y2}`, but they are not the same kind of evidence. Do not treat a text measurement, a `/BBox` the file declared, and a box that only names the whole page as equally precise coordinates. The distinction is in each rectangle's `basis`.

`basis` in `extract_structured_text`:

| `basis` | What it is |
|---|---|
| `layout-attribute-bbox` | The `/BBox` the file **declares** (ISO 32000-2 Table 379). Not a measurement. **The only possible basis for content with no text (an image-only Figure, say)** |
| `text-extent` | **Measured** from the element's own text: baseline origin plus the font's ascent/descent — the line box, not glyph outlines. Images and vector art contribute nothing |

`basis` in `locate_objects`:

| `basis` | Meaning |
|---|---|
| `annotation-rect` | The object's own `/Rect`. **Exact** |
| `page-box` | The object is a page; its crop / media box |
| `page-content-stream` | The object draws the page. The rectangle is **the whole page**, not the changed part |
| `page-resource` | A font, image or other resource. **No rectangle exists** (`rect: null`) |

- **An element spanning pages gets one rectangle per page.** Merging them into one would put a rectangle on a page where the element does not exist
- **Declared values are returned as-is, then cross-checked** against the page box (§7.7.3.3) and the element's own text; disagreements are reported in `boxNote`. A declared value does not always agree with measurement: the cover Figure of *Well-Tagged PDF 1.0* declares `/BBox [-32768 -32768 32767 32767]` (an int16 sentinel where a rectangle should be)
- **An element with no derivable rectangle never gets a zero-size box** — it carries a `boxNote` explaining why
- A nonexistent object number returns `found: false` (not "coordinates unknown"). Freed numbers arrive here from diffs, and mixing the two would read as "exists but position unknown"
- In an encrypted document, coordinates and types are returned but `/T` is `null` (numbers and names are unencrypted per §7.6.2; strings stay ciphertext)

::: tip Checked against an independent ground truth
The 166 measured rectangles of *Well-Tagged PDF 1.0*'s `Link` structure elements were compared with the 173 `/Rect` values the producer put on the same links as `Link` **annotations**: median IoU **0.972**, zero complete misses.
:::

::: warning "Where is this paragraph?" and "where is object 27?" are different paths
For content streams, `locate_objects` can only say "the whole page". To point at a paragraph or heading, use `extract_structured_text` with `includeBbox`.
:::

### Check the signature fields

[`inspect_signatures`](/reference/mcp/pdf-reader#inspect-signatures) returns the signature-field count, signed/unsigned breakdown and each field's details (signer name, reason, location, signing time, filter/subFilter). It does not verify cryptography. Whether a signature is mathematically valid is pdf-verify-mcp's `verify_signatures` / `verify_integrity`.

### Tools removed in 0.17.0

`validate_metadata` and `validate_tagged` were removed in 0.17.0. Both returned pass/fail against PDF/UA, and pass/fail against a standard is pdf-verify-mcp's answer. To check conformance, use pdf-verify-mcp's `validate_conformance` (`flavour: "pdfua-1"` and others). If you need structure-tree facts, use [`inspect_tags`](/reference/mcp/pdf-reader#inspect-tags); to just read metadata, use [`get_metadata`](/reference/mcp/pdf-reader#get-metadata).
