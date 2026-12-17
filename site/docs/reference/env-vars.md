---
description: Environment variables of each MCP server — PDF_SPEC_DIR / PDF_INPUT_DIRS / PDF_OUTPUT_DIR / PDF_SPEC_CACHE / PDF_READER_CONCURRENCY / PDF_READER_MAX_FILE_SIZE_MB / PDF_VERIFY_MAX_FILE_SIZE_MB / PDF_WRITER_MAX_FILE_SIZE_MB / PDF_VERIFY_VERAPDF / PDF_VERIFY_TRUST_ANCHORS / PDF_WRITER_FONT
---

# Environment Variables

pdf-spec requires `PDF_SPEC_DIR`. pdf-reader (0.35.0 or later), pdf-verify (0.36.0 or later) and pdf-writer (0.35.0 or later) require the folders they may read and write, given either as environment variables (`PDF_INPUT_DIRS`, `PDF_OUTPUT_DIR`) or in a configuration file the three servers share. The servers start without the setting, but every call that takes a file path is then refused with `INVALID_ARGUMENT` (`detail.reason: "LOCATIONS_NOT_SET"`).

| Variable | Server | Required | Purpose |
|---|---|---|---|
| `PDF_SPEC_DIR` | pdf-spec | **Required** | Directory of the specification PDF corpus |
| `PDF_INPUT_DIRS` | pdf-reader, pdf-verify, pdf-writer | **Required** (or the configuration file) | Folders to read from. Absolute paths; several can be given, separated by `:` (`;` on Windows). `inputDirs` in the configuration file |
| `PDF_OUTPUT_DIR` | pdf-reader, pdf-verify, pdf-writer | **Required** (or the configuration file) | The folder pdf-writer writes to. One absolute path. pdf-reader and pdf-verify can read this folder too. `outputDir` in the configuration file |
| `PDF_AGENT_STACK_CONFIG` | pdf-reader, pdf-verify, pdf-writer | Optional | Location of the configuration file. Default `~/.config/pdf-agent-stack/config.json` |
| `PDF_SPEC_CACHE_DIR` | pdf-spec | Optional | Where the on-disk index cache lives (v0.5.0+). Default `${XDG_CACHE_HOME:-~/.cache}/pdf-spec-mcp`, about 18 MB for the whole corpus |
| `PDF_SPEC_CACHE` | pdf-spec | Optional | `off` (also `0` / `false`) disables cache reads and writes |
| `PDF_READER_MAX_FILE_SIZE_MB` | pdf-reader | Optional | Size limit, in MiB, for reads that load the whole file. Default `200`. Tools that read only the ranges they need are not limited ([pdf-reader-mcp](/mcp/pdf-reader#environment-variables)) |
| `PDF_READER_CONCURRENCY` | pdf-reader | Optional | Cap on concurrent remote fetches in `read_url`. Default `4` |
| `PDF_READER_RENDER_TIMEOUT_MS` | pdf-reader | Optional | Per-page budget for `render_page`. Default 20,000 ms; a page that overruns is named in the omissions instead of taking the server down |
| `PDF_VERIFY_MAX_FILE_SIZE_MB` | pdf-verify | Optional | Size limit, in MiB, of the file to check. Default `200` (since 0.37.0; through 0.36.x the limit was a fixed 100 MiB). A value that is not a positive number is read as the default. Every tool holds the whole file in memory |
| `PDF_VERIFY_VERAPDF` | pdf-verify | Optional | veraPDF executable path (falls back to PATH lookup → built-in rules) |
| `PDF_VERIFY_TRUST_ANCHORS` | pdf-verify | Optional | Trust anchor certificates: certificate files (`*.pem` `*.crt` `*.cer` `*.der`) or folders of them, several separated by `:` (`;` on Windows). `trustAnchors` in the configuration file. Since 0.36.0 they cannot be passed as a tool argument |
| `PDF_VERIFY_TRUSTED_OCSP_RESPONDERS` | pdf-verify | Optional | Certificates of OCSP responders to trust; same format. `trustedOcspResponders` in the configuration file |
| `PDF_VERIFY_PRIVATE_HOSTS` | pdf-verify | Optional | Non-public hosts that `check_revocation: "online"` may contact (comma-separated). `privateHosts` in the configuration file |
| `PDF_WRITER_FONT` | pdf-writer | Effectively required for CJK output | Default font (single-face .ttf/.otf) |
| `PDF_WRITER_MAX_FILE_SIZE_MB` | pdf-writer | Optional | Size limit, in MiB, of an input PDF. Default `200` (since 0.36.0; through 0.35.x the limit was a fixed 100 MiB). `merge_pdfs` applies the same limit to the total of its inputs. A value that is not a positive number is read as the default |

A file over the limit is refused with `FILE_TOO_LARGE`, and `example.env` in the response's `next_actions` (`raise_size_limit`) holds a value that lets that file through ([Error Codes](/reference/error-codes)). Raising a limit raises memory use as well.

Development only: `TEST_FONT_PATH` (enables pdf-writer's font-dependent tests)

## Configuration file

`~/.config/pdf-agent-stack/config.json` is read by pdf-reader, pdf-verify and pdf-writer alike. Use it when the servers are installed as plugins. When both an environment variable and the file give a value, the environment variable is used (README of each server).

```json
{
  "inputDirs": ["/absolute/path/to/pdf-in"],
  "outputDir": "/absolute/path/to/pdf-out"
}
```

Pass a file as an absolute path inside the folders or as a path relative to them (`contracts/draft.pdf`). A path outside the folders is refused with `INVALID_ARGUMENT` (`detail.reason: "OUTSIDE_LOCATIONS"`). `outputFile` of pdf-writer takes only a path relative to the output folder.

::: tip Where these go
Each variable belongs in the `env` block of its own server's entry in the MCP configuration — see [Getting Started](/guide/getting-started) for a worked configuration per server.

With `/plugin`, expansion differs by host. Claude Code expands `${PDF_SPEC_DIR}` in `plugin.json`. Grok Build 1.0.30 does not expand plugin env; write an absolute path under `[mcp_servers.pdf-spec]` in `~/.grok/config.toml`. Plugins in a cloud session linked through the Claude desktop app did not expand it either (measured 2026-11). The same applies to `PDF_WRITER_FONT`. See Getting Started, "/plugin and where each host writes the path".
:::
