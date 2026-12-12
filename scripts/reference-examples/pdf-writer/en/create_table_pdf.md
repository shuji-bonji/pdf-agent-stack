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
