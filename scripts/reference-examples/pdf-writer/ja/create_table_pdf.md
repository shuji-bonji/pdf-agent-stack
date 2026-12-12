::: warning `outputFile` は必ず渡す
省略すると PDF 全体が base64 で返り、応答が大きくなりすぎます。`outputFile` は、書くフォルダー（`PDF_OUTPUT_DIR`）からの相対のファイル名（`report.pdf` など）です。絶対パスは断られます。同じ名前のファイルがあるときは、`overwrite: true` を付けたときだけ置き換えます。
:::

::: info `tagged: true` と `pdfVersion: "2.0"` を併せると PDF/UA-2 を宣言します
`pdfVersion` を渡さなければ、文書は PDF 1.7 で、PDF/UA-1 を宣言します。`pdfVersion: "2.0"` を渡すと PDF/UA-2 を宣言します。どちらを宣言したかは、結果の `output.declares.pdfua`（`1` か `2`）で分かります。pdf-writer-mcp 0.35.1 で確かめました。
:::

::: tip タグ付きにするなら最初から
後から `ensure_tagged` を掛けるより、`tagged: true` で作るほうが良い文書になります。PDF/UA はタイトル必須のため `title` も必須です。`lang` は確実なら明示してください。
:::

呼び出し例の形は [`create_text_pdf`](#create-text-pdf) と同じです（`text` の代わりに `headers` と `rows`）。
