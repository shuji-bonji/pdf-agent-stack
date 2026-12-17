---
title: Error Codes of the PDF Family MCP Servers
description: The error response shared by the four PDF family MCP servers (pdf-reader, pdf-writer, pdf-verify, pdf-spec), and what each code means and what to do. Not a list of error codes from PDF files or viewers.
---

# Error Codes

All four servers return a failure the same way (pdf-agent-stack `docs/specs/06` §2.3): the tool
result has `isError: true`, and its text is one flat JSON object. Branch on `code`, decide whether
to retry from `retryable`, and follow `next_actions` — do not parse the English sentences.

```jsonc
{
  "error": "File not found.",          // required. One English sentence
  "code": "DOC_NOT_FOUND",             // required. A common code or the server's own code
  "retryable": false,                  // required. Can changing arguments, flags or the environment make it succeed?
  "hint": "...",                       // optional. English
  "next_actions": [                    // optional. What can be done next
    { "action": "verify_file_path", "reason": "...", "example": { "file_path": "/abs/path.pdf" } }
  ],
  "detail": { "cause": "ENOENT: ..." } // optional. Server-specific details
}
```

- `code`, `next_actions[].action` and the keys of `example` are what a Skill branches and retries
  on. Changing them is a breaking change.
- `retryable` is fixed per `code` on all four servers, so the same code always carries the same
  value (spec since 0.14.0; until 0.13.x spec chose the value where the error was raised).
- A request rejected by the MCP SDK before the handler runs — a missing required argument, a key the
  tool does not declare — comes back as the SDK's own `Input validation error: …` text, not in this
  shape.

## Common codes

The same situation gets the same code on every server. `—` means the server does not return it.

| `code` | When | reader | writer | verify | spec |
|---|---|---|---|---|---|
| `INVALID_ARGUMENT` | An argument is wrong: a relative path, a page out of range, an unknown flavour, a bad URL. The detailed reason is in `detail` | `true` | `true` | `true` | `true` |
| `DOC_NOT_FOUND` | No file at the path | `false` | `false` | `false` | — |
| `INVALID_PDF` | The file breaks a structural rule of ISO 32000 — empty, not a PDF, cut short — so it cannot be read as written. **A finding about the file, not a failure of the server**: record it as a structural violation, not as a check that could not be performed | `false` | `false` | `false` | — |
| `ENCRYPTED_PDF` | The tool will not do its job on an encrypted file. **What it will not do differs**: reader cannot read it (no password argument), writer will not edit it, verify will not hand it to veraPDF (pass `password`) | `false` | `false` | `true` | — |
| `UNSUPPORTED_PDF_FEATURE` | The file is valid but uses a feature the server does not handle (XFA forms, for example) | `false` | `false` | — | — |
| `FILE_TOO_LARGE` | Over the server's size limit. The limit is the server's own setting, 200 MiB by default on all three servers, and it is changed with an environment variable (`PDF_READER_MAX_FILE_SIZE_MB`, `PDF_WRITER_MAX_FILE_SIZE_MB`, `PDF_VERIFY_MAX_FILE_SIZE_MB`), so it is `true` (reader since 0.24.0, writer since 0.36.0, verify since 0.37.0; through writer 0.35.x and verify 0.36.x the limit was a fixed 100 MiB and the value was `false`). The `error` sentence gives the file size and the limit in bytes. `next_actions` has `raise_size_limit`, whose `example.env` names the variable and a value that lets the file through. `detail` carries `sizeBytes`, `limitBytes` and `envVar`. **What the limit applies to differs**: every verify tool reads the whole file, so the limit applies to every call. writer applies it to each input, and `merge_pdfs` also to the total of its inputs (`detail.reason: "TOTAL_INPUT_SIZE"`; `detail.sizeBytes` is the total). Since pdf-reader-mcp 0.29.0 reader's limit applies only to reads that load the whole file, and a page tool called without `pages` (and `extract_structured_text`, since 0.31.0) first suggests the same call with `pages`. A file over 2 GiB cannot be read whole whatever the limit: `next_actions` has no `raise_size_limit`, only a call with `pages` | `true` | `true` | `true` | — |
| `SOURCE_API_ERROR` | `read_url`: the server answered with a non-success HTTP status, or the TLS connection failed (expired certificate, name mismatch, missing intermediate, untrusted or self-signed CA, no TLS version or cipher in common, or a wrong clock on the fetching machine). Trying the same URL again will not help | `false` | — | — | — |
| `SOURCE_TIMEOUT` | `read_url`: the request timed out | `true` | — | — | — |
| `SOURCE_UNAVAILABLE` | `read_url`: the host refused or closed the connection, or its name could not be resolved | `true` | — | — | — |
| `INTERNAL_ERROR` | **A failure inside the server only.** Report it with the arguments; it may be a bug | `false` | `false` | `false` | `false` |

A URL on a port the Fetch Standard blocks (such as 9) is `INVALID_ARGUMENT`, not a `SOURCE_*` code.

In pdf-reader-mcp 0.28.0 and later, a file that changes while a tool is reading it by range is `INVALID_ARGUMENT` with `detail.reason: "FILE_CHANGED"` (`retryable: true`: call again once nothing is writing to the file). Until 0.27.0 a file that became shorter was `INTERNAL_ERROR`.

## Server-specific codes

Used only where no common code fits.

### pdf-reader-mcp

| `code` | When / what to do | `retryable` |
|---|---|---|
| `RENDERER_NOT_AVAILABLE` | `render_page`: the optional `@hyzyla/pdfium` could not be loaded. Install it and call again — no restart is needed | `true` |
| `RENDERER_LIMIT_EXCEEDED` | `render_page`: the file is 4 GiB or larger, which the renderer cannot address (its file offsets are 32-bit). Raising the size limit does not help; the other tools are not affected. `detail` carries `sizeBytes` and `limitBytes` (since 0.36.1; `size_bytes` and `limit_bytes` through 0.36.0). Since 0.26.0 | `false` |

### pdf-writer-mcp

| `code` | When / what to do | `retryable` |
|---|---|---|
| `SIGNED_PDF` | Signature guard. For annotations, try `preserveSignatures: true` first (incremental update, untagged files only). Otherwise ask the user, then `allowBreakingSignatures: true` | `true` |
| `TAGGED_PDF` | Tag guard (flatten and the like would break the structure tree). Offer an alternative first; with the user's consent, `allowBreakingTags: true` | `true` |
| `FONT_REQUIRED` | No font was given and the text has a character the standard font (Helvetica, WinAnsiEncoding) cannot encode → `fontPath` or `PDF_WRITER_FONT`. Since 0.26.0 only characters from U+0100 up with no WinAnsiEncoding code (Japanese, `ł`, `✔` …) are refused; `“` `—` `€` `…` `™` are drawn. `detail.characters` (`U+XXXX`) and `detail.count` name the characters | `true` |
| `FONT_NOT_FOUND` | The font path is wrong → pass an existing font | `true` |
| `MISSING_GLYPH` | The font lacks a character → another font, or `onMissingGlyph: "replace"` / `"ignore"`. Since 0.26.0 `detail.characters` (`U+XXXX`, up to 1,000) and `detail.count` name the characters; the message stops after 10 | `true` |

Since 0.36.0, when the `fields` of `fill_form` or the `labels` of `tag_form_fields` do not match the
form in the document, the answer is the common `INVALID_ARGUMENT` (`retryable: true`). Through
0.35.x it was `INTERNAL_ERROR`. The reason is in `detail.reason`, and the name that was passed is in
`detail.field`.

| `detail.reason` | When | What `detail` adds |
|---|---|---|
| `UNKNOWN_FIELD` | The form has no field of that name | `availableFields` (an array of `{ name, kind }`, at most the first 1,000) and `count` (the full number) |
| `VALUE_TYPE_MISMATCH` | The type of the value does not fit the kind of field (a boolean for a text field, a string for a checkbox, and so on) | — |
| `UNKNOWN_OPTION` | The field has no such option | `availableOptions` (at most the first 1,000) and `count` |
| `FIELD_NOT_FILLABLE` | The field cannot be filled (signature, push button) | — |

### pdf-verify-mcp

| `code` | When / what to do | `retryable` |
|---|---|---|
| `INVALID_BYTE_RANGE` | A signature's `/ByteRange` is not 4 numbers or points outside the file | `false` |
| `WRONG_PASSWORD` | The password is wrong, or the security handler is not the Standard one | `true` |
| `VERAPDF_NOT_FOUND` / `VERAPDF_NOT_AVAILABLE` | veraPDF is not installed or cannot run → set `PDF_VERIFY_VERAPDF`, or use `engine: "native"` (a subset that cannot certify conformance) | `true` |
| `VERAPDF_NO_RESULT` | veraPDF ran but returned no validation result. Neither a pass nor `INTERNAL_ERROR` | `false` |

### pdf-spec-mcp

| `code` | When / what to do | `retryable` |
|---|---|---|
| `REGISTRY_ERROR` | The specification folder is not set or cannot be read. Follow `next_actions` (set `PDF_SPEC_DIR`) | `false` |
| `CONTENT_ERROR` | Kept as a code, but no call site raises it since 0.14.0 | `false` |
| `PREREQUISITE_ERROR` | A tool needs a specification or dependency that is not available. `next_actions` names what to install | `false` |

Since 0.14.0, what the arguments point at but does not exist is the common `INVALID_ARGUMENT`
(`retryable: true`): an unknown `spec` id (`next_actions` offers `list_specs`), a missing section
(`get_section`, `get_requirements`), a `table_index` out of range (`get_tables`), and
`get_definitions` on a spec other than ISO 32000-2 / PDF 1.7. Until 0.13.x these were
`REGISTRY_ERROR` or `CONTENT_ERROR`.

## Field names inside `detail`

The fields inside `detail` are named in camelCase, and reader, verify and writer use the same name
for the same thing (`inputDirs`, `outputDir`, `configPath`, `sizeBytes`, `limitBytes`, `envVar` and
so on; pdf-agent-stack `docs/specs/06` §2.3).

reader returned snake_case names through 0.36.0. 0.36.1 returns both the new names and the earlier
ones, with the same values. The earlier names are to be removed in 0.37.0 (CHANGELOG of
pdf-reader-mcp). When you read `detail`, read the new name, and fall back to the earlier one if it
is absent.

| Server | Earlier name | Now |
|---|---|---|
| reader | `input_dirs` / `output_dir` / `config_path` | `inputDirs` / `outputDir` / `configPath` |
| reader | `size_bytes` / `limit_bytes` / `env_var` | `sizeBytes` / `limitBytes` / `envVar` |
| reader | `redirected_from` (`read_url`) | `redirectedFrom` |

The top-level fields (`next_actions` included) and the keys of `next_actions[].example` (the tool's
own argument names, such as `file_path`) are unchanged.

## Old names (removed)

verify 0.33.x and spec 0.12.x were transition releases: they returned the new codes and kept the
old name in `detail.legacyCode`. **verify 0.34.0 and spec 0.13.0 removed the old names**, so branch
on `code`. If you still read an old name, this is what it became:

| Server | Old name | Now | Removed in |
|---|---|---|---|
| verify | `FILE_NOT_FOUND` | `DOC_NOT_FOUND` | 0.34.0 |
| verify | `PARSE_FAILED` | `INVALID_PDF` | 0.34.0 |
| verify | `MISSING_PATH` / `RELATIVE_PATH` / `NOT_A_FILE` / `INVALID_FLAVOUR` | `INVALID_ARGUMENT` (the old name is in `detail.reason`) | 0.34.0 |
| verify | `message` / `suggestion` | `error` / `hint` | 0.34.0 |
| spec | `VALIDATION_ERROR` | `INVALID_ARGUMENT` | 0.13.0 |
