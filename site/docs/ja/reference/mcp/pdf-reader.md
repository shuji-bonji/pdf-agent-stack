---
description: "pdf-reader-mcp v0.39.0 の全 19 ツールの引数・型・既定値・戻り値（tools/list から自動生成）"
---

# pdf-reader-mcp — ツールリファレンス

<!-- GENERATED FILE — do not edit. Parameters and returns: the server. Worked examples: scripts/reference-examples/. -->

::: info
**v0.39.0** の `tools/list` ハンドシェイクから自動生成（19 ツール）。手で編集しない — 再生成は `node scripts/generate-reference.mjs`。日本語訳は翻訳メモリ（scripts/i18n）から適用され、原文が更新された項目は同期されるまで英語で表示される。
:::

**このページは自動生成リファレンス** — 全ツールの引数・型・既定値・戻り値を `tools/list`（正典 = サーバー実装）から写したもの。責務・設計思想・使いどころの解説は[解説ページ](/ja/mcp/pdf-reader)へ。

## ツール一覧

| ツール | 概要 |
|---|---|
| [`get_page_count`](#get-page-count) | PDF 文書の総ページ数を取得する。 |
| [`get_metadata`](#get-metadata) | タイトル・作成者・作成日・ページ数・PDF バージョン・構造情報など、PDF 文書のメタデータを抽出する。 |
| [`read_text`](#read-text) | Extract text content from a PDF document with Y-coordinate-based reading order preservation. |
| [`search_text`](#search-text) | PDF 文書内のテキストを検索する。 |
| [`read_images`](#read-images) | Extract embedded images from a PDF document as PNG or JPEG files. |
| [`read_url`](#read-url) | Fetch a PDF from a URL and extract its text content. |
| [`render_page`](#render-page) | PDF のページを PNG または JPEG 画像にラスタライズし、MCP の image コンテンツブロックで返す。 |
| [`summarize`](#summarize) | PDF 文書の概観レポートを手早く生成する。 |
| [`inspect_structure`](#inspect-structure) | カタログのエントリ・ページツリー・オブジェクト統計など、PDF の内部オブジェクト構造を調べる。 |
| [`inspect_catalog`](#inspect-catalog) | catalog 辞書（ISO 32000-2 §7.7.2、Table 29）に連なる文書レベルの構成要素を一覧する —— ページ内容ではなく、ページ単位で読むリーダーが落としてしまう部分: しおり、レイヤー、添付ファイル、XMP パケット、文書を開いたときに実行されるアクション。 |
| [`inspect_tags`](#inspect-tags) | アクセシビリティ評価のために、タグ付き PDF の構造ツリーを分析する。 |
| [`inspect_struct_parents`](#inspect-struct-parents) | タグ付き PDF で、ページの内容を構造要素へ結び付けているものを数える。 |
| [`inspect_fonts`](#inspect-fonts) | PDF 文書で使われている全フォントをプロパティ付きで一覧する。 |
| [`inspect_annotations`](#inspect-annotations) | Extract and categorize all annotations in a PDF document, including annotations whose annotation flags (the annotation dictionary's F, ISO 32000-2 Table 167) hide them from the screen. |
| [`inspect_signatures`](#inspect-signatures) | PDF 文書のデジタル署名フィールドを調べる。 |
| [`extract_tables`](#extract-tables) | タグ付き PDF の全 `<Table>` サブツリーを、構造化された行/セルのリストとして抽出する。 |
| [`extract_structured_text`](#extract-structured-text) | タグ付き PDF のテキストを論理コンテンツ順で抽出し、各断片に構造タイプのラベルを付ける。 |
| [`locate_objects`](#locate-objects) | 指定したオブジェクトがページ上のどこにあるかを報告する。 |
| [`compare_structure`](#compare-structure) | 2 つの PDF 文書の内部構造を比較し、差分を特定する。 |

## get_page_count

**Get PDF Page Count**

PDF 文書の総ページ数を取得する。

PDF ヘッダのみを読む軽量な操作で、本文全体は読まない。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

markdown（既定）— ページ数を数値だけで返す（例: "126"）。ほかのツールの pages 引数は、この数と照らして検査される。
json — { pageCount, scope }。scope.declaredCount はページツリーの根のノードが宣言する /Count（ISO 32000-2 §7.7.3.2）、scope.pagesReached はページツリーを辿って到達したページの数、scope.pageTree はその辿りができたかを示す。/Count を誤って書いたファイルでは、2 つの数が食い違うことがある。このサーバは両方を報告し、どちらが正しいかは判定しない。読めなかった値は 0 ではなく null になる。

例:
- どのページを抽出するか決める前の簡易チェック
- PDF ファイルが読めるかの確認

::: details 呼び出し例 — 「ページ数だけ教えて」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）

ヘッダだけ読む軽い操作です。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf"
}
```

**返る値**

```jsonc
1
```
:::

## get_metadata

**Get PDF Metadata**

::: warning 非推奨
:::

タイトル・作成者・作成日・ページ数・PDF バージョン・構造情報など、PDF 文書のメタデータを抽出する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

メタデータ一式: タイトル・作成者・件名・キーワード・作成アプリ・生成アプリ・作成/更新日時・ページ数・PDF バージョン・linearized/暗号化/タグ付き/署名フラグ・ファイルサイズ。

文書レベルの 8 項目は、文書情報辞書（ISO 32000-2 §14.3.3）と XMP メタデータストリーム（§14.3.2: dc:title・dc:creator・dc:description・pdf:Keywords・xmp:CreatorTool・pdf:Producer・xmp:CreateDate・xmp:ModifyDate）の両方から読む。両方に値があるとき、PDF 2.0 以降は XMP の値を使い（§14.3.3 は PDF 2.0 でこの用途の辞書を非推奨にしている）、それより前の版は辞書の値を使う。ただし 2 つの日付は、どの版でも辞書の値を使う: §14.3.3 は CreationDate と ModDate を非推奨にしておらず、§14.5 は PieceInfo の LastModified を辞書の ModDate と比べるからである。値は書かれたまま返す: 辞書の日付は "D:20260915100000+09'00'"、XMP の日付は "2026-09-15T10:00:00+09:00" のような形になる。
metadataSources は各項目の出どころ（"info"・"xmp"・null）を示す。metadataConflicts は 2 つの出どころで値が食い違う項目を列挙する（日付は時刻として比べる）— どちらが正しいかは、このサーバは言わない。xmpMetadata は、ストリームを読めたか・無いか・あるが読めなかったかを示す。「読めなかった」は「無い」ではない。

例:
- 台帳管理用に文書プロパティを取得
- タグ付き PDF か確認（アクセシビリティ）
- PDF バージョン互換性の確認

::: details 呼び出し例 — 「タイトルとタグの有無を」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "response_format": "json"
}
```

**返る JSON**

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

`isTagged` は観測です。PDF/UA かどうかの判定ではありません。
:::

## read_text

**Read PDF Text**

Extract text content from a PDF document with Y-coordinate-based reading order preservation.

Text is extracted page by page, sorted by vertical position (top to bottom) then horizontal position (left to right), providing natural reading order.

`/ActualText` replacements (ISO 32000-2 §14.9.4) are resolved, on both of the paths that clause defines: the `/ActualText` of a structure element, and the one in a `Span` marked-content property list — the latter occurs in untagged documents too. So a word carried as ActualText (ligature substitutes, hyphenation fixes) reads here the way a person viewing the page sees it, not in its glyph form.

For **tagged** PDFs, `extract_structured_text` is still the better tool when order matters: it returns text in logical content order (ISO 32000-2 §14.8.2.5), which this tool does not — read_text sorts by coordinate. Tables in tagged PDFs are best read with `extract_tables`.

For **untagged** multi-column PDFs (e.g. older 新旧対照表 PDFs that lack a structure tree), pass `splitColumns: 2` or `3` to bucket items by X-coordinate left-to-right.

For Japanese form-style PDFs (帳票・様式) where U+3000 fullwidth spaces are used as visual indentation, pass `compactWhitespace: true` to collapse runs of whitespace to a single ASCII space. Cuts 20–40% of token consumption without losing content.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `splitColumns` | integer (1–3) | 任意 |  | Number of columns to use when reordering text. 1 (default) = existing Y-sort. 2 or 3 = bucket by X-coordinate left-to-right. Use for untagged 新旧対照表 / two-column PDFs where Y-sort would interleave columns. Tagged PDFs with proper `<Table>` markup should use extract_tables instead. |
| `compactWhitespace` | boolean | 任意 |  | When true, collapse runs of whitespace (incl. fullwidth space U+3000) to a single ASCII space and trim each line. Reduces token consumption on Japanese form-style PDFs. Default: false (no whitespace normalization). |

### 戻り値

`{ scope, pages }`. `pages` is the extracted text organized by page number, preceded by the extractability tally. With `splitColumns >= 2`, columns are separated by a blank line so a downstream LLM can tell them apart.

Examples:
- Extract all text: { filePath: "/path/to/doc.pdf" }
- Untagged 新旧対照表: { filePath: "/path/to/older-shinkyu.pdf", splitColumns: 2 }
- Japanese form template: { filePath: "/path/to/form.pdf", compactWhitespace: true }

::: details 呼び出し例 — 「1 ページ目のテキストを」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `pages`: `"1"`
- `response_format`: `"json"`

この標本はタグ付きなので、順序が要るときは [`extract_structured_text`](#extract-structured-text) が先です。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "pages": "1",
  "response_format": "json"
}
```

**返る JSON**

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

`extractability.state` が `no_text_layer` または `not_extractable` なら、次は [`render_page`](#render-page) です。
:::

## search_text

**Search PDF Text**

PDF 文書内のテキストを検索する。一致位置を前後の文脈付きで返す。

全ページまたは指定ページを対象に、大文字小文字を区別せず検索する。各一致にはページ番号・一致テキスト・設定可能な前後文脈が含まれる。

検索は `read_text` が返すのと同じテキストに対して走るため、`/ActualText` 置換（ISO 32000-2 §14.9.4）後の綴りでヒットする。ActualText として運ばれる語（合字の置換・ハイフネーション処理）は、グリフの形ではなくビューアが表示する綴りで見つかる。まれにページのマーク付きコンテンツを抽出テキストと突き合わせられず、置換が未解決のまま残ることがある。ヒット 0 件の検索でそれが起きた場合、結果に該当ページを名指しする `note` が付く。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `query` | string (minLength 1) | **必須** |  | 検索するテキスト（大文字小文字を区別しない） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `contextChars` | integer (0–500) | 任意 | `80` | Number of characters to show before and after each match |
| `maxResults` | integer (1–100) | 任意 | `20` | Maximum number of matches to return |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

Search matches with page number, matched text, and surrounding context, plus `scope` — which of the two readings behind the answer were done: searching the characters on the page, and observing whether those characters have a route to Unicode (ISO 32000-2 §9.10.1). When the search itself could not run, `totalMatches` and `matches` are `null` rather than `0` and `[]`: "could not search" and "searched and found nothing" are different answers.

Examples:
- Search entire PDF: { filePath: "/path/to/doc.pdf", query: "digital signature" }
- Search specific pages: { filePath: "/path/to/doc.pdf", query: "error", pages: "1-10" }

::: details 呼び出し例 — 「『請求明細』は何ページ？」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `query`: `"請求明細"`
- `response_format`: `"json"`

検索対象は `read_text` と同じテキストです。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "query": "請求明細",
  "max_results": 3,
  "response_format": "json"
}
```

**返る JSON**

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

Each image is returned as an MCP image content block, so a vision-capable model can look at it directly. A text block lists the metadata for all of them (page, index, size in the file, size returned, colour space, encoded bytes).

These are the image XObjects the page draws, not a picture of the page. A page whose content is vector drawing, or whose text is what you want to see, is not covered by this tool.

Response size is bounded: at most 4 MB of encoded image data per call. Images beyond the budget are named in the text block with the reason and are not returned — nothing is dropped silently. A 200 dpi A4 scan is ~11.6 MB of pixels on its own, so pass `pages`, `maxWidth` or `maxHeight` when working with scans.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `format` | `"png"` \| `"jpeg"` | 任意 |  | 返す画像のエンコード形式。png（既定）は可逆。jpeg は小さく、アルファは白に合成して落とす。 |
| `quality` | integer (1–100) | 任意 |  | JPEG 品質 1-100（既定 80）。format が png のときは無視される。 |
| `maxWidth` | integer (1–10000) | 任意 |  | Downscale images wider than this, averaging over the source pixels. Images are never enlarged. Omit to return each image at its own size. |
| `maxHeight` | integer (1–10000) | 任意 |  | Downscale images taller than this. Never enlarges. |

### 戻り値

A text block with the metadata table and any omissions, then one image content block per returned image.

Examples:
- Extract all images: { filePath: "/path/to/doc.pdf" }
- A scanned page, small enough to look at: { filePath: "/path/to/scan.pdf", pages: "1", maxWidth: 1200, format: "jpeg" }

## read_url

**Read PDF from URL**

Fetch a PDF from a URL and extract its text content. Text is ALL this tool returns — see the scope note below.

Downloads the PDF from the specified URL, then extracts text with Y-coordinate-based reading order. Supports HTTP and HTTPS. Maximum download size: 50 MiB unless the server is started with PDF_READER_MAX_DOWNLOAD_SIZE_MB (the limit of local files, PDF_READER_MAX_FILE_SIZE_MB, does not apply here). Timeout: 30 seconds.

**Destinations:** only public addresses are fetched. A URL whose host is, or resolves to, a loopback, private, link-local or other non-public address is refused before any connection (INVALID_ARGUMENT, detail.reason DESTINATION_NOT_PUBLIC), and every redirect target is checked the same way. The operator can allow specific hosts with PDF_READER_PRIVATE_HOSTS; do not try another URL form to reach a refused host.

**Scope (#25):** the fetched bytes are discarded after extraction; this tool deliberately does not save them. Every other tool of this server takes a `filePath`, so to use search_text, inspect_structure, extract_tables, render_page or anything else on a URL's PDF, download the file to local disk FIRST (with whatever fetch capability the calling environment has) and pass its path. This keeps every tool of this server read-only with respect to the file system — writing files is not a reader's job. read_url exists for the one-shot case: "what does the document at this URL say?"

Like `read_text`, accepts `splitColumns: 2 | 3` for **untagged** multi-column PDFs and `compactWhitespace: true` to collapse U+3000 / ASCII whitespace runs. Tagged PDFs should use `extract_tables` instead.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `url` | string | **必須** |  | PDF ファイルを指す URL（HTTP または HTTPS） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `splitColumns` | integer (1–3) | 任意 |  | Number of columns to use when reordering text. 1 (default) = existing Y-sort. 2 or 3 = bucket by X-coordinate left-to-right. Use for untagged 新旧対照表 / two-column PDFs where Y-sort would interleave columns. Tagged PDFs with proper `<Table>` markup should use extract_tables instead. |
| `compactWhitespace` | boolean | 任意 |  | When true, collapse runs of whitespace (incl. fullwidth space U+3000) to a single ASCII space and trim each line. Reduces token consumption on Japanese form-style PDFs. Default: false (no whitespace normalization). |

### 戻り値

`{ scope, pages }`, the same shape as read_text: `pages` is the extracted text by page number, and `scope` says which of the two readings behind it were done — taking the characters off the page, and observing whether those characters have a route to Unicode (ISO 32000-2 §9.10.1). Either can fail on its own; only when neither could be done is this an error, and it then names both reasons.

Examples:
- Read remote PDF: { url: "https://example.com/document.pdf" }
- Untagged 2-column PDF: { url: "https://...", splitColumns: 2 }
- Japanese form: { url: "https://...", compactWhitespace: true }

## render_page

**Render PDF Page**

PDF のページを PNG または JPEG 画像にラスタライズし、MCP の image コンテンツブロックで返す。

テキストとして読めない文書のためのツールである: `read_text` が `no_text_layer` や `not_extractable` と報告するページ、ベクタ図形、フォーム、手書き、印影。`read_images` がページの埋め込む画像 XObject を取り出すだけなのに対し、こちらは**ページそのもの** — その上のすべて — を描く。

描画には WebAssembly にコンパイルされた PDFium（optionalDependencies の `@hyzyla/pdfium`）を使う。これは本サーバがテキストを読むのに使う pdf.js とは**別のエンジン**である点に注意 — 壊れたファイルに対する両者の挙動が異なる場合、一方の出力はもう一方の証拠にならない。依存が未インストールなら、このツールはその旨を返し、他のツールはすべて通常どおり動く。

`pages` は必須 — 描画はこのサーバで最も高価な操作であり、大きなスキャンの「全ページ」は既定値ではなく判断であるべきだから。応答が運ぶエンコード済み画像は最大 4 MB。予算を超えたページは理由付きで名指しされ、黙って落とされることはない。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string (minLength 1) | **必須** |  | 描画するページ範囲。必須: 全ページの描画が暗黙に起きることはない。 |
| `dpi` | integer (36–600) | 任意 |  | ラスタライズ密度（既定 150）。PDF のポイントは 1/72 インチ。 |
| `maxWidth` | integer (1–10000) | 任意 |  | Cap on the rendered width in pixels; wins over dpi when smaller. |
| `format` | `"png"` \| `"jpeg"` | 任意 |  | png（既定・可逆）または jpeg（小さい — スキャンには通常こちら）。 |
| `quality` | integer (1–100) | 任意 |  | JPEG 品質 1-100（既定 80）。png では無視される。 |

### 戻り値

A text block that starts with "## Scope of this reading" (the pages requested, the pages rendered, and each page not rendered with the reason — present even when every page was rendered), then per-page metadata (point size, pixel size, effective dpi, bytes) and any omissions, then one image content block per rendered page.

Rasterising a page can take unbounded time — a function-based shading (ISO 32000-2 §8.7.4.5.2) evaluates its function for every pixel, and a PostScript calculator function (§7.10.5) has no length limit in the clause. Each page therefore gets 20 seconds (`PDF_READER_RENDER_TIMEOUT_MS` overrides it); the rendering runs off the main thread, so a page that does not finish is stopped and named in the omissions rather than taking the server down with it. The pages rendered before it are still returned, and the pages after it are reported separately as not attempted — "could not be rendered" and "never started" are different answers.

A rendered page is not proof that everything on it was drawn. The renderer may skip a tiling pattern (ISO 32000-2 §8.7.3.1) whose cell is so small that filling the area would take an extremely large number of tiles: the page is returned as rendered, with that area left unpainted, and nothing in the response says so. Measured: a pattern with `/YStep` 0.01 over a 500-point square was drawn, one with 0.001 or smaller was not. When a page looks emptier than its content suggests, inspect its resources with `inspect_structure` or `locate_objects`.

Examples:
- A scanned page: { filePath: "/path/to/scan.pdf", pages: "1", format: "jpeg" }
- A diagram at high detail: { filePath: "/path/to/doc.pdf", pages: "3", dpi: 300 }

## summarize

**Summarize PDF**

PDF 文書の概観レポートを手早く生成する。

メタデータ・テキスト有無の確認・画像数・1 ページ目のテキストプレビューを 1 つの要約にまとめる。どの詳細ツールを使うか決める前の最初の一手に向く。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

Summary including: page count, PDF version, file size, tagged/encrypted/signature flags, text presence, per-document text extractability, the pages that are not fully extractable, image count, a text preview from page 1, and the `next` suggestions.

Five separate readings produce that summary — the document information, the text of page 1, the image count, the extractability observation, and the XMP declarations — and any of them can fail on its own. `scope` says which were done. A field whose reading did not happen is `null`, never `0`, `false` or `""`: "not read" and "read and found nothing" are different answers, and `next` stays silent about any premise that was not observed.

Examples:
- Quick overview: { filePath: "/path/to/doc.pdf" }
- Machine-readable: { filePath: "/path/to/doc.pdf", responseFormat: "json" }

::: details 呼び出し例 — 「この PDF の概要を見せて」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "response_format": "json"
}
```

**返る JSON**（`textPreview` は省略）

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

`isTagged: true` と `textExtractability: "extracted"` なので、次は [`extract_structured_text`](#extract-structured-text) です。`next` は提案であり、強制ではありません。
:::

## inspect_structure

**Inspect PDF Structure**

カタログのエントリ・ページツリー・オブジェクト統計など、PDF の内部オブジェクト構造を調べる。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

カタログのエントリ（キーと COS の型）・ページツリー情報（ページ数・MediaBox のサンプル）・オブジェクト統計・暗号化状態。

オブジェクト統計は 3 つの数を別々に返す:
- byType: 各間接オブジェクトの COS の型（ISO 32000-2 §7.3）。dict / stream / array / name /
  string / integer / real / boolean / null / ref のいずれか
- byDocType: 各辞書の /Type（Catalog, Pages, Page, Font, ObjStm, XRef, ...）
- unreadable: 相互参照表が名指ししているが読めなかったオブジェクトの数。
  totalObjects とは別に数える —— 0 は「全部読めた」であって「何も見ていない」ではない。

例:
- 構造的特徴を見るためにカタログを調べる
- PDF のオブジェクトとストリームを数える
- 文書全体のページ寸法を確認する

::: details 呼び出し例 — 「カタログに何があるか」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

`catalog` は一部だけ残しています。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "response_format": "json"
}
```

**返る JSON**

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

`unreadable: 0` は「全オブジェクトを読んだ」です。「何も調べていない」ではありません。
:::

## inspect_catalog

**Inspect PDF Catalog**

catalog 辞書（ISO 32000-2 §7.7.2、Table 29）に連なる文書レベルの構成要素を一覧する —— ページ内容ではなく、ページ単位で読むリーダーが落としてしまう部分: しおり、レイヤー、添付ファイル、XMP パケット、文書を開いたときに実行されるアクション。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `maxOutlineItems` | integer (1–500) | 任意 | `50` | How many outline (bookmark) items to list. The count and depth are always computed over the whole tree. |
| `outlineStart` | integer (1–10000) | 任意 | `1` | Which outline item to start the list at, counted from 1 in document order (depth-first over /First and /Next). Pass the value a cut response names to continue the list. |
| `includeXmp` | boolean | 任意 | `false` | Return the XMP packet text itself (capped at 64 KiB). Off by default: the declared values are extracted either way. |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

## inspect_tags

**Inspect Tagged PDF Structure**

アクセシビリティ評価のために、タグ付き PDF の構造ツリーを分析する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

タグ付きかどうか・role 付き構造ツリー階層・最大ネスト深さ・要素総数・role 分布（例: Document, P, H1, Table, Figure）。
暗号化 PDF で、空の利用者パスワードから鍵を導けないときは、isTagged と各数が null になり、note が理由を述べる: 構造ツリーを読めなかったということで、「タグ付きでない」とは別の答えである。

例:
- アクセシビリティ（PDF/UA）向けにタグ付きか確認
- タグ階層と role 分布を調べる
- 文書構造の品質を評価する

::: details 呼び出し例 — 「タグ構造を観測して」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

木の全体は省略し、集計だけ示します。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "response_format": "json"
}
```

**返る JSON**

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

合否は返しません。PDF/UA の判定は pdf-verify-mcp の `validate_conformance` です。
:::

## inspect_struct_parents

**Inspect the Structural Parent Tree**

タグ付き PDF で、ページの内容を構造要素へ結び付けているものを数える。対象は、構造の親ツリー（/ParentTree、ISO 32000-2 §14.7.5.4）と、StructParents / StructParent のキーで親ツリーを指しているページ・注釈・XObject である。タグ付き PDF を編集した後（ページ・注釈・フォームフィールドを足した、または取り除いた後）に、この結び付きが残っているかを見るために使う。結び付きが失われても、構造ツリーの要素の数は変わらない。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

- parentTree: ノードの数、葉の数、深さ、エントリの数、最小と最大のキー、/ParentTreeNextKey、数の木の決まりから外れている箇所の記録。
- holders: StructParents を持つページの数、StructParent / StructParents を持つ注釈と XObject の数、それぞれの種類ごとに、そのキーが親ツリーに無いものの数。
- keysHeldByMoreThanOneObject と、キーが親ツリーに無いオブジェクトの例（最大 10 件）。
- scope: 辿ったもの（ページ、/Annots の注釈、ページのリソースの XObject）と、辿っていないもの（どのページからも参照されないオブジェクト、注釈の外観ストリーム）。
数だけを返す。ファイルが正しいかどうかは言わない。その判定は pdf-verify-mcp が行う。
構造ツリーを読めなかったとき（鍵を導けない暗号化文書、またはカタログが読めない文書）は、structTreeRoot と各数が null になり、note が理由を述べる。タグ付きでない PDF では structTreeRoot が false になる。

## inspect_fonts

**Inspect PDF Fonts**

PDF 文書で使われている全フォントをプロパティ付きで一覧する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

フォント名・型（TrueType, Type1, CIDFont 等）・エンコーディング・埋め込み/サブセット状況・使用ページ。

例:
- 全フォント埋め込みか確認（PDF/A・PDF/X の前提）
- フォントの型とエンコーディングを特定
- 特定フォントを使うページを探す

::: details 呼び出し例 — 「どんなフォントが埋め込まれている？」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "response_format": "json"
}
```

**返る JSON**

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

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

Total annotation count, breakdown by subtype (Link, Widget, Highlight, Text, etc.) and by page, flags for links/forms/markup presence, and individual annotation details. Each annotation carries annotationFlags (the F value, 0 when absent) and annotationFlagNames (e.g. ["Print", "NoView"]: not shown on screen but printed).

Examples:
- Check for form fields (Widget annotations)
- Find all links in a document
- Inventory markup annotations (highlights, comments)

::: details 呼び出し例 — 「注釈はあるか」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

0 件は「読めなかった」ではなく「読んで無い」です。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "response_format": "json"
}
```

**返る JSON**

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

PDF 文書のデジタル署名フィールドを調べる。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

署名フィールド総数・署名済み/未署名の内訳・各フィールドの詳細（署名者名・理由・場所・署名日時・filter/subFilter）。

注意: 本ツールは署名フィールドの構造を調べるだけで、暗号学的な署名検証は行わない。

例:
- PDF が電子署名されているか確認
- 署名者情報と署名日時を調べる
- 署名フィールドの構造を確認

::: details 呼び出し例 — 「署名フィールドの構造を見せて」
- 実測: v0.15.0
- 標本: `docs/specimens/selfmade-pades-lta.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

暗号学的検証はしません。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/selfmade-pades-lta.pdf",
  "response_format": "json"
}
```

**返る JSON**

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

署名が数学的に有効かは pdf-verify-mcp の `verify_signatures` / `verify_integrity` です。
:::

## extract_tables

**Extract Tables (Tagged PDF)**

タグ付き PDF の全 `<Table>` サブツリーを、構造化された行/セルのリストとして抽出する。オプションで Markdown 表としても描画できる。

仕組み: 文書の StructTreeRoot を深さ優先で走査し（`extract_structured_text` / `inspect_tags` と同じウォーカー）、各 `<TR>` → `<TH>`/`<TD>` のセルテキストを取り出し、カーニング空白を畳む（例: "消 費 税 法" → "消費税法"）。これにより多段組の表（新旧対照表 PDF に典型）で読み順抽出が陥る失敗モードを回避する。

改ページをまたいで続く表は 1 つの表である（ISO 32000-2 §14.8.2.5 NOTE 2）— `pages` は配列であり、指定ページ範囲に触れる表は丸ごと返る。セルテキストは `/ActualText` 置換（§14.9.4）を反映する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

Markdown — `# Extracted Tables` の要約ブロックに続き、表ごとに GFM 表付きの `## Table N — Page(s) …` 節。

JSON — `{ isTagged, tables: [{ pages, index, headerRows, bodyRows, footerRows }], totalTables, pagesScanned, note? }`。`index` は文書全体の論理コンテンツ順での 1 始まりの位置。

制限:
- タグなし PDF は空の結果と `note` を返す。
- 暗号化 PDF で、空の利用者パスワードから鍵を導けないときは、`isTagged`・`tables`・`totalTables` を `null` にして `note` を付ける: 構造ツリーを読めなかったということで、「タグ付きでない」とは別の答えである。
- colspan/rowspan は反映されない（セルはソース順に列挙）。
- 入れ子の表は個別に出力されない（テキストは外側のセルに現れる）。

例:
- 改正通達 PDF から新旧対照表を取り出して差分を取る
- 帳票（様式）の表を構造化データに変換する

::: details 呼び出し例 — 「この表を構造化して」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `response_format`: `"json"`

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "response_format": "json"
}
```

**返る JSON**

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
        // … 「タグ付きPDF生成」「合計」の行が続く
      ],
      "footerRows": []
    }
  ],
  "totalTables": 1,
  "pagesScanned": 1
}
```

タグ無し PDF では表は空で、`note` が付きます。
:::

## extract_structured_text

**Extract Structured Text**

タグ付き PDF のテキストを論理コンテンツ順で抽出し、各断片に構造タイプのラベルを付ける。

「H1 のテキストは何か」に答えるツールである — read_text（フラット・座標順）、inspect_tags（構造のみ・テキストなし）、extract_tables（テキストは表のみ）のいずれにもできない。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。範囲に触れる要素は、範囲外に続いていても丸ごと返る。 |
| `roles` | string[] | 任意 |  | 含める構造タイプ。例: アウトライン抽出なら ["H1","H2"]。省略時は全 role。 |
| `includeBbox` | boolean | 任意 | `false` | Also report where each element is drawn, as boxes: one rectangle per page in PDF default user space (origin bottom-left, pt, normalised) — the form pdf-writer-mcp add_annotation takes. Each carries a basis: "layout-attribute-bbox" (the /BBox the file declares) or "text-extent" (measured from the element's text; images and vector art contribute nothing). Elements with no rectangle carry boxNote saying why. Off by default: it costs a second pass over every page. |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

isTagged, the document language, and a flat list of elements in logical content order.
Each element has: role, depth (nesting; top level is 0), text, pages, and optionally
alt / label / rows / boxes / boxNote.

`scope` says which of the two readings behind that answer were done — reading the structure tree, and observing whether the characters under it have a route to Unicode (ISO 32000-2 §9.10.1). When the structure tree could not be read, `isTagged` and `elements` are `null` rather than `false` and `[]`: "not read" and "read and found no tags" are different answers.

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

::: details 呼び出し例 — 「見出しと段落を論理読み順で、位置付きで」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `pages`: `"1"`
- `include_bbox`: `true`
- `response_format`: `"json"`

`elements` は先頭 2 件だけ残しています。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "pages": "1",
  "include_bbox": true,
  "response_format": "json"
}
```

**返る JSON**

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
    // … H2「請求明細」、Table、備考 が続く
  ]
}
```

`rect` は PDF 座標系（左下原点・pt）です。pdf-writer-mcp の `add_annotation` にそのまま渡せます。`basis` が `text-extent` なので、テキストからの実測です。
:::

## locate_objects

**Locate PDF Objects (object number → page and rectangle)**

指定したオブジェクトがページ上のどこにあるかを報告する。

「どのオブジェクトか」を「どの座標か」へ橋渡しする: pdf-verify-mcp の verify_integrity は増分更新が変更したオブジェクトを名指しし、pdf-writer-mcp の add_annotation はページ番号と矩形を要求する。矩形は PDF ユーザー空間（原点は左下・pt・x1 < x2 かつ y1 < y2 — ISO 32000-1 §7.9.5 の正規化形）で返り、これはまさに add_annotation が受け取る形である。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `objectNumbers` | integer (1–9007199254740991)[] | **必須** |  | Object numbers to locate, e.g. [25, 27]. Typically the objects pdf-verify-mcp's verify_integrity reported as changed. |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

オブジェクトごとに: 存在の有無・/Type と /Subtype・占める場所。各場所には座標の根拠（basis）が付く:
- annotation-rect — オブジェクト自身の /Rect。正確。
- page-box — オブジェクトはページで、矩形はその crop/media box。
- page-content-stream — オブジェクトはページを描く。矩形はページ全体であり、変わった部分ではない。
- page-resource — ページが使うフォント・画像・色空間。矩形は存在しない。

限界（観測であり判定ではない）:
- コンテンツストリームを移動した段落まで絞り込むにはグラフィックス状態付きのストリーム走査が要る。本ツールはそれを行わず、矩形を発明する代わりにそう言う。
- 存在しないオブジェクト（後のリビジョンで解放）は found: false で返る —「座標なし」としてではなく。
- 暗号化文書でも座標と型は信頼できる（数値と名前は暗号化されない。ISO 32000-1 §7.6.2）が、フィールド名は文字化けの代わりに null で報告される。

例:
- verify_integrity の「obj 27 が署名後に追加された」をページと矩形に変換する
- 変更されたフォームフィールドの Widget がどのページにあるか、注釈を付ける前に特定する

::: details 呼び出し例 — 「オブジェクト 7 と 9 と 4 はどこか」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `object_numbers`: `[7, 9, 4]`
- `response_format`: `"json"`

pdf-verify-mcp の `verify_integrity` が返した番号を渡す想定です。

**パラメータ**

```jsonc
{
  "file_path": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "object_numbers": [7, 9, 4],
  "response_format": "json"
}
```

**返る JSON**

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

`page-content-stream` の矩形はページ全体です。段落を指すなら [`extract_structured_text`](#extract-structured-text) の `include_bbox` です。
:::

## compare_structure

**Compare PDF Structures**

2 つの PDF 文書の内部構造を比較し、差分を特定する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath1` | string (minLength 1) | **必須** |  | Path to the first PDF file (absolute, or relative to the input / output folders) |
| `filePath2` | string (minLength 1) | **必須** |  | Path to the second PDF file (absolute, or relative to the input / output folders) |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |

### 戻り値

構造比較: 項目ごとの差分（ページ数・PDF バージョン・暗号化・タグ付き状態・オブジェクト数・ページ寸法・ファイルサイズ・カタログエントリ・署名）、フォント比較（各ファイル固有のフォントと共有フォント）、要約。

比較には 2 つとも要るので、読めないファイルがあるとエラーになる —— ただしそのエラーは、**どちらのファイルが読めなかったか**を名指しし、もう一方は読めていたことを述べる。

例:
- 同じ文書の 2 版を比較
- PDF 出力間の構造的一貫性を確認
- PDF 生成パイプラインの違いを特定
