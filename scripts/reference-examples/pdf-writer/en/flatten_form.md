::: warning Tagged PDFs are refused by default
Widget annotations disappear and Form structure elements are left dangling. `allowBreakingTags: true` forces it, and the file is no longer PDF/UA-conformant.
:::

::: warning Always pass `outputFile`
Omitting it returns the whole PDF as base64 and will overflow the chat. `outputFile` is a file name relative to the output folder (`PDF_OUTPUT_DIR`), e.g. `report.pdf`; absolute paths are refused. An existing file is replaced only with `overwrite: true`.
:::

::: warning A signed PDF errors by default
This is not a signature-preserving operation. Set `allowBreakingSignatures: true` only if invalidating signatures is acceptable. They are not invalidated unless stated.
:::
