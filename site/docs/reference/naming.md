---
title: Naming Rules of the PDF Family MCP Servers
description: How the four PDF family MCP servers (pdf-spec, pdf-reader, pdf-verify, pdf-writer) name tools, arguments, error fields, response fields and environment variables, and how a name is changed.
---

# Naming Rules

These rules fix how names are written across the four PDF family MCP servers (pdf-spec, pdf-reader, pdf-verify, pdf-writer), so that callers (LLMs, and people writing Skills) do not have to learn a different style per server.

Until 2026-12, argument names were camelCase in pdf-writer and snake_case in pdf-reader and pdf-verify (pdf-agent-stack#75). With no rule, every new argument could go either way. pdf-reader 0.39.0 and pdf-verify 0.38.0 moved their arguments to camelCase; this page records the rule.

## How names are written

| What | Style | Examples | Checked by machine |
|---|---|---|---|
| Tool names | snake_case | `read_text`, `verify_signatures`, `create_markdown_pdf` | Yes (`tools/list`) |
| Argument names | camelCase | `filePath`, `responseFormat`, `checkRevocation` | Yes (`inputSchema` in `tools/list`, nested `properties` included) |
| Top-level error fields | As the family contract defines them | `error`, `code`, `retryable`, `hint`, `next_actions`, `detail` | No |
| Fields inside `detail` | camelCase | `inputDirs`, `sizeBytes`, `legacyArgument` | No |
| Values of `code` and `detail.reason` | UPPER_SNAKE_CASE | `INVALID_ARGUMENT`, `CONFLICTING_ARGUMENTS` | No |
| Response fields | camelCase (the goal; see "Response fields" below) | `signaturesTruncated`, `annotationFlags` | No |
| Environment variables | UPPER_SNAKE_CASE; server-specific ones start with `PDF_SPEC_`, `PDF_READER_`, `PDF_VERIFY_` or `PDF_WRITER_` | `PDF_VERIFY_TRUST_ANCHORS`, `PDF_INPUT_DIRS` | No |
| Configuration file keys | camelCase | `inputDirs`, `outputDir`, `trustAnchors` | No |

### Details for argument names

- A one-word name stays as it is (`pages`, `password`, `query`, `flavour`).
- An abbreviation capitalises its first letter only (`includeXmp`, not `includeXMP`).
- A number goes at the end (`filePath1` and `filePath2` of `compare_structure`).
- The same thing has the same name on every server (a file path is `filePath`, the output format is `responseFormat`).

### Top-level error fields

`next_actions` is snake_case, but the error shape is a contract shared by the four servers (pdf-agent-stack `docs/specs/06` §2.3) and stays as it is: Skills branch and retry on it, so renaming it would be a breaking change. The keys of `next_actions[].example` are the tool's argument names, so they are camelCase like the arguments. See [Error Codes](./error-codes).

### Response fields

Response fields should become camelCase too, but this round aligned argument names first. Response fields do not appear in `tools/list`, so they cannot be checked by machine, and renaming them affects every Skill that reads the response; they are a separate step.

Currently outside the rule and not changed:

| Server | Field | Note |
|---|---|---|
| pdf-verify | `file_path` (first field of a successful response) | Since 0.35.0. Kept in 0.38.0, which renamed the argument to `filePath` (decided 2026-12-19) |

Write new fields in camelCase.

## What is checked by machine

`scripts/naming-check.mjs` in pdf-agent-stack starts the latest npm release of each of the four servers, reads `tools/list`, and checks tool names and argument names. The GitHub Actions workflow `Naming check` runs it every Monday at 06:00 JST and fails when a name breaks the rule.

```bash
node scripts/naming-check.mjs           # check the latest npm releases
node scripts/naming-check.mjs --local   # check mcp/<name>/dist (before a release)
```

When the rule was set, three pdf-spec arguments were still snake_case. They are listed in the script's `KNOWN_EXCEPTIONS`: they are printed but do not fail the check. Once they are renamed and leave `tools/list`, the script asks for them to be removed from `KNOWN_EXCEPTIONS`.

| Tool | Current name | Name after the move |
|---|---|---|
| `get_structure` | `max_depth` | `maxDepth` |
| `search_spec` | `max_results` | `maxResults` |
| `get_tables` | `table_index` | `tableIndex` |

Do not add a new name to `KNOWN_EXCEPTIONS` to make the check pass. Write new arguments in camelCase from the start.

## Renaming

Renaming an argument breaks callers that use the old name. pdf-reader 0.39.0 and pdf-verify 0.38.0 moved with the steps below (`openspec/specs/argument-names` in each repository). Follow the same steps for any rename.

1. **Transition release (minor)**: `inputSchema` in `tools/list` shows only the new name. A call with only the old name is accepted as the new name; the response gets one extra text item at the end of `content` naming the old name, the new name, and that the next minor release will refuse the old name. A one-line note with the tool name and the old name goes to stderr.
2. When both names are passed with the same value, the call is accepted. With different values it is refused with `INVALID_ARGUMENT` (`detail.reason: "CONFLICTING_ARGUMENTS"`, `detail.argument` the new name, `detail.legacyArgument` the old name).
3. Error messages and `next_actions` use the new name even when the call used the old one.
4. **Next minor release**: the old name is refused.
5. In the same release cycle, update the Skills (pdf-trust, pdf-read, pdf-publish) and the examples on this site to the new names, and raise the recommended MCP version in the Skills to the transition release.
