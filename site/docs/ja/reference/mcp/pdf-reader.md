---
description: "pdf-reader-mcp v0.54.0 の全 20 ツールの引数・型・既定値・戻り値（tools/list から自動生成）"
---

# pdf-reader-mcp — ツールリファレンス

<!-- GENERATED FILE — do not edit. Parameters and returns: the server. Worked examples: scripts/reference-examples/. -->

::: info
**v0.54.0** の `tools/list` ハンドシェイクから自動生成（20 ツール）。手で編集しない — 再生成は `node scripts/generate-reference.mjs`。日本語訳は翻訳メモリ（scripts/i18n）から適用され、原文が更新された項目は同期されるまで英語で表示される。
:::

**このページは自動生成リファレンス** — 全ツールの引数・型・既定値・戻り値を `tools/list`（正典 = サーバー実装）から写したもの。責務・設計思想・使いどころの解説は[解説ページ](/ja/mcp/pdf-reader)へ。

## ツール一覧

| ツール | 概要 |
|---|---|
| [`get_page_count`](#get-page-count) | Get the total number of pages in a PDF document. |
| [`get_metadata`](#get-metadata) | タイトル・作成者・作成日・ページ数・PDF バージョン・構造情報など、PDF 文書のメタデータを抽出する。 |
| [`read_text`](#read-text) | Extract text content from a PDF document with Y-coordinate-based reading order preservation. |
| [`search_text`](#search-text) | Search for text within a PDF document. |
| [`read_images`](#read-images) | Extract embedded images from a PDF document as PNG or JPEG files. |
| [`read_url`](#read-url) | Fetch a PDF from a URL and extract its text content. |
| [`render_page`](#render-page) | Rasterise pages of a PDF to PNG or JPEG images, returned as MCP image content blocks. |
| [`summarize`](#summarize) | Generate a quick overview report of a PDF document. |
| [`inspect_structure`](#inspect-structure) | カタログのエントリ・ページツリー・オブジェクト統計など、PDF の内部オブジェクト構造を調べる。 |
| [`inspect_catalog`](#inspect-catalog) | List a PDF's attachments (embedded files: name, MIME type, size, /AFRelationship), bookmarks (outline), layers, XMP declarations and open actions — the document-level components hanging off the catalog dictionary (ISO 32000-2 §7.7.2, Table 29) that page-oriented readers drop. |
| [`inspect_tags`](#inspect-tags) | アクセシビリティ評価のために、タグ付き PDF の構造ツリーを分析する。 |
| [`inspect_struct_parents`](#inspect-struct-parents) | タグ付き PDF で、ページの内容を構造要素へ結び付けているものを数える。 |
| [`inspect_fonts`](#inspect-fonts) | PDF 文書で使われている全フォントをプロパティ付きで一覧する。 |
| [`inspect_annotations`](#inspect-annotations) | PDF 文書内の注釈をすべて取り出し、種類別に分類します。 |
| [`inspect_signatures`](#inspect-signatures) | PDF 文書のデジタル署名フィールドを調べる。 |
| [`inspect_form`](#inspect-form) | Read the fields of a PDF interactive form (AcroForm): name, kind, and value. |
| [`extract_tables`](#extract-tables) | Extract every `<Table>` subtree from a Tagged PDF as a structured row/cell list, optionally rendered as Markdown tables. |
| [`extract_structured_text`](#extract-structured-text) | Extract a tagged PDF's text in logical content order, with each piece labelled by its structure type. |
| [`locate_objects`](#locate-objects) | Report where the given objects sit on the page. |
| [`compare_structure`](#compare-structure) | 2 つの PDF 文書の内部構造を比較し、差分を特定する。 |

## get_page_count

**Get PDF Page Count**

Get the total number of pages in a PDF document.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む形、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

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
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf"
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
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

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
- `responseFormat`: `"json"`

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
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

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `splitColumns` | integer (1–3) | 任意 |  | テキスト並べ替えに使う段数。1（既定）= 従来の Y ソート。2 または 3 = X 座標で左から右へ振り分け。Y ソートでは段が交錯するタグなしの新旧対照表 / 2 段組 PDF に使う。適切な `<Table>` マークアップを持つタグ付き PDF は extract_tables を使うこと。 |
| `compactWhitespace` | boolean | 任意 |  | true にすると連続空白（全角空白 U+3000 含む）を 1 つの ASCII 空白に畳み、各行をトリムする。日本語の帳票様式 PDF でトークン消費を削減する。既定: false（空白の正規化なし）。 |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

`{ scope, pages }`. `scope.actualText.method` says how structure-element /ActualText was looked up: `parentTree` (only the pages asked for), `fullWalk` (whole structure tree; `reason` says why when `pages` was given) or `none`. `pages` is the extracted text organized by page number, preceded by the extractability tally. With `splitColumns >= 2`, columns are separated by a blank line so a downstream LLM can tell them apart.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Extract all text: { filePath: "/path/to/doc.pdf" }
- Untagged 新旧対照表: { filePath: "/path/to/older-shinkyu.pdf", splitColumns: 2 }
- Japanese form template: { filePath: "/path/to/form.pdf", compactWhitespace: true }

::: details 呼び出し例 — 「1 ページ目のテキストを」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `pages`: `"1"`
- `responseFormat`: `"json"`

この標本はタグ付きなので、順序が要るときは [`extract_structured_text`](#extract-structured-text) が先です。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "pages": "1",
  "responseFormat": "json"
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

Search for text within a PDF document. Returns matching locations with surrounding context.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `query` | string (minLength 1) | **必須** |  | 検索するテキスト（大文字小文字を区別しない） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `contextChars` | integer (0–500) | 任意 | `80` | 各一致の前後に表示する文字数 |
| `maxResults` | integer (1–100) | 任意 | `20` | 返す一致の最大数 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

Search matches with page number, matched text, and surrounding context, plus `scope` — which of the two readings behind the answer were done: searching the characters on the page, and observing whether those characters have a route to Unicode (ISO 32000-2 §9.10.1). When the search itself could not run, `totalMatches` and `matches` are `null` rather than `0` and `[]`: "could not search" and "searched and found nothing" are different answers. `scope.actualText` says how structure-element /ActualText was looked up, as in read_text.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

When more matches were found than maxResults, `truncated` is `true` and the JSON `hint` says how to get the rest (narrow `pages`, or raise maxResults).

Examples:
- Search entire PDF: { filePath: "/path/to/doc.pdf", query: "digital signature" }
- Search specific pages: { filePath: "/path/to/doc.pdf", query: "error", pages: "1-10" }

::: details 呼び出し例 — 「『請求明細』は何ページ？」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `query`: `"請求明細"`
- `responseFormat`: `"json"`

検索対象は `read_text` と同じテキストです。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "query": "請求明細",
  "maxResults": 3,
  "responseFormat": "json"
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

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `format` | `"png"` \| `"jpeg"` | 任意 |  | 返す画像のエンコード形式。png（既定）は可逆。jpeg は小さく、アルファは白に合成して落とす。 |
| `quality` | integer (1–100) | 任意 |  | JPEG 品質 1-100（既定 80）。format が png のときは無視される。 |
| `maxWidth` | integer (1–10000) | 任意 |  | この幅を超える画像を縮小する（元ピクセルの面積平均）。拡大は決してしない。省略時は各画像を元の寸法のまま返す。 |
| `maxHeight` | integer (1–10000) | 任意 |  | この高さを超える画像を縮小する。拡大は決してしない。 |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

メタ情報の表と省略の一覧を載せた text ブロック、続いて返す画像 1 つにつき 1 つの image コンテンツブロック。

例:
- 全画像抽出: { filePath: "/path/to/doc.pdf" }
- スキャンページを見られる大きさで: { filePath: "/path/to/scan.pdf", pages: "1", maxWidth: 1200, format: "jpeg" }

## read_url

**Read PDF from URL**

Fetch a PDF from a URL and extract its text content. Text is ALL this tool returns — see the scope note below.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `url` | string | **必須** |  | PDF ファイルを指す URL（HTTP または HTTPS） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `splitColumns` | integer (1–3) | 任意 |  | テキスト並べ替えに使う段数。1（既定）= 従来の Y ソート。2 または 3 = X 座標で左から右へ振り分け。Y ソートでは段が交錯するタグなしの新旧対照表 / 2 段組 PDF に使う。適切な `<Table>` マークアップを持つタグ付き PDF は extract_tables を使うこと。 |
| `compactWhitespace` | boolean | 任意 |  | true にすると連続空白（全角空白 U+3000 含む）を 1 つの ASCII 空白に畳み、各行をトリムする。日本語の帳票様式 PDF でトークン消費を削減する。既定: false（空白の正規化なし）。 |

### 戻り値

`{ scope, pages }`: `pages` is the extracted text by page number, and `scope` says which of the two readings behind it were done — taking the characters off the page, and observing whether those characters have a route to Unicode (ISO 32000-2 §9.10.1). Either can fail on its own; only when neither could be done is this an error, and it then names both reasons.

Examples:
- Read remote PDF: { url: "https://example.com/document.pdf" }
- Untagged 2-column PDF: { url: "https://...", splitColumns: 2 }
- Japanese form: { url: "https://...", compactWhitespace: true }

## render_page

**Render PDF Page**

Rasterise pages of a PDF to PNG or JPEG images, returned as MCP image content blocks.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `pages` | string (minLength 1) | **必須** |  | 描画するページ範囲。必須: 全ページの描画が暗黙に起きることはない。 |
| `dpi` | integer (36–600) | 任意 |  | ラスタライズ密度（既定 150）。PDF のポイントは 1/72 インチ。 |
| `maxWidth` | integer (1–10000) | 任意 |  | 描画幅のピクセル上限。dpi より小さくなる場合はこちらが優先。 |
| `format` | `"png"` \| `"jpeg"` | 任意 |  | png（既定・可逆）または jpeg（小さい — スキャンには通常こちら）。 |
| `quality` | integer (1–100) | 任意 |  | JPEG 品質 1-100（既定 80）。png では無視される。 |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

text ブロック 1 つ。先頭は "## Scope of this reading"（求められたページ・描画したページ・描画しなかった各ページとその理由。すべてのページを描画したときも出す）で、続いてページごとのメタ情報（pt 寸法・ピクセル寸法・実効 dpi・バイト数）と省略の一覧を載せる。その後に、描画したページ 1 つにつき 1 つの image コンテンツブロック。

ページのラスタライズには上限のない時間がかかることがある。関数型シェーディング（ISO 32000-2 §8.7.4.5.2）はピクセルごとに関数を評価し、PostScript 計算機関数（§7.10.5）の長さには条文の上限がない。そのため 1 ページにつき 20 秒の予算を置いてある（`PDF_READER_RENDER_TIMEOUT_MS` で変えられる）。描画は主スレッドの外で走るので、終わらないページがあってもサーバは応答を返し続ける。そのページはそこで止めて、省略の一覧に理由とともに出す。その前に描けたページはそのまま返り、後ろのページは「始めなかった」として別に報告される —— 「描けなかった」と「始めなかった」は別の答えである。

描画したページが返っても、ページ上のものがすべて描かれたとは限らない。タイリングパターン（ISO 32000-2 §8.7.3.1）のセルが極端に小さく、領域を埋めるのに非常に多くのタイルが要る場合、レンダラーはそのパターンを描かずに飛ばすことがある。ページは描画済みとして返り、その領域は塗られないまま残り、応答にはそのことが何も書かれない。実測では、500 ポイント四方に `/YStep` 0.01 のパターンは描かれ、0.001 以下は描かれなかった。中身に比べてページが空に見えるときは、`inspect_structure` か `locate_objects` でリソースを調べること。

例:
- スキャンページ: { filePath: "/path/to/scan.pdf", pages: "1", format: "jpeg" }
- 図面を高精細で: { filePath: "/path/to/doc.pdf", pages: "3", dpi: 300 }

## summarize

**Summarize PDF**

Generate a quick overview report of a PDF document.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

Summary including: page count, PDF version, file size, tagged/encrypted/signature flags, text presence, per-document text extractability, the pages that are not fully extractable, image count, a text preview from page 1, and the `next` suggestions.

Five separate readings produce that summary — the document information, the text of page 1, the image count, the extractability observation, and the XMP declarations — and any of them can fail on its own. `scope` says which were done. A field whose reading did not happen is `null`, never `0`, `false` or `""`: "not read" and "read and found nothing" are different answers, and `next` stays silent about any premise that was not observed.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Quick overview: { filePath: "/path/to/doc.pdf" }
- Machine-readable: { filePath: "/path/to/doc.pdf", responseFormat: "json" }

::: details 呼び出し例 — 「この PDF の概要を見せて」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `responseFormat`: `"json"`

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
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
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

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

::: details 呼び出し例 — 「カタログに何があるか」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `responseFormat`: `"json"`

`catalog` は一部だけ残しています。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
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

List a PDF's attachments (embedded files: name, MIME type, size, /AFRelationship), bookmarks (outline), layers, XMP declarations and open actions — the document-level components hanging off the catalog dictionary (ISO 32000-2 §7.7.2, Table 29) that page-oriented readers drop.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `maxOutlineItems` | integer (1–500) | 任意 | `50` | 一覧に載せるアウトライン（しおり）項目の数。件数と深さは常にツリー全体で計算する。 |
| `outlineStart` | integer (1–10000) | 任意 | `1` | しおりのどの項目から返すか。文書順（/First と /Next の深さ優先）に 1 から数える。切られた応答が書く値を渡すと、続きから返る。 |
| `includeXmp` | boolean | 任意 | `false` | XMP パケットの本文そのものを返す（上限 64 KiB）。既定はオフ。宣言された値はどちらでも抽出する。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

## inspect_tags

**Inspect Tagged PDF Structure**

アクセシビリティ評価のために、タグ付き PDF の構造ツリーを分析する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

Whether the PDF is tagged, the structure tree hierarchy with roles, max nesting depth, total element count, and role distribution (e.g., Document, P, H1, Table, Figure).
For an encrypted PDF whose key cannot be derived from the empty user password, isTagged and the counts are null and a note says why: the structure tree could not be read, which is not the same answer as "not tagged".
scope.structureTree is { status: "read" }, or { status: "failed", code, reason } when the structure tree could not be read.
When the file is cut short (no readable cross-reference table) and an object the structure tree refers to is not in the file, rootTag and the counts are null and scope.structureTree is { status: "failed", code: "INVALID_PDF", reason, missingObjects }: this is not a document without structure elements.

Examples:
- Check if a PDF is tagged for accessibility (PDF/UA)
- Inspect the tag hierarchy and role distribution
- Assess document structure quality

::: details 呼び出し例 — 「タグ構造を観測して」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `responseFormat`: `"json"`

木の全体は省略し、集計だけ示します。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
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
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

- parentTree: nodes, leaves, depth, entries, least and greatest key, /ParentTreeNextKey, and a record of places that depart from the number-tree rules.
- holders: how many pages carry StructParents, how many annotations and XObjects carry StructParent / StructParents, and for each kind how many of those keys are not in the parent tree.
- keysHeldByMoreThanOneObject, and up to 10 examples of objects whose key is not in the parent tree.
- scope: what was walked (pages, annotations in /Annots, XObjects in page resources) and what was not (objects no page refers to, annotation appearance streams), and scope.structParents: { status: "read" } when everything to be walked was found.
When the file is cut short (no readable cross-reference table) and a page, annotation, XObject or parent tree node to be walked is not in the file, the counts are null and scope.structParents is { status: "failed", code: "INVALID_PDF", reason, missingObjects }: this is not a document without those links.
Counts only. It does not say whether the file is correct: that judgement is pdf-verify-mcp's.
When the structure tree could not be read (encrypted with a key that cannot be derived, or an unreadable catalog) structTreeRoot and the counts are null and a note says why; an untagged PDF has structTreeRoot false.

## inspect_fonts

**Inspect PDF Fonts**

PDF 文書で使われている全フォントをプロパティ付きで一覧する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

Font name, type (TrueType, Type1, CIDFont, etc.), encoding, embedded/subset status, and pages where each font is used.
When the cross-reference table could not be read and was rebuilt from the objects found in the file (for example the file is cut short), scope.crossReference is { status: "rebuilt", reason } and the result covers only the objects that are in the file. scope.crossReference is absent for a file read as written. If an object the font resources refer to is not in such a file, fonts and the three counts are null and scope.fonts is { status: "failed", code: "INVALID_PDF", reason, missingObjects }: this is not a document without fonts. When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason } and the Markdown says so in one line: objects of 1 or more (N G obj found there) means an incremental update was probably cut short and this result is the revision before it. The item is absent when only white space follows.

Examples:
- Check if all fonts are embedded (required for PDF/A, PDF/X)
- Identify font types and encodings
- Find which pages use specific fonts

::: details 呼び出し例 — 「どんなフォントが埋め込まれている？」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `responseFormat`: `"json"`

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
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

PDF 文書内の注釈をすべて取り出し、種類別に分類します。注釈フラグ（注釈辞書の F、ISO 32000-2 Table 167）によって画面に表示されない注釈も含めます。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

Total annotation count, breakdown by subtype (Link, Widget, Highlight, Text, etc.) and by page, flags for links/forms/markup presence, and individual annotation details. Each annotation carries annotationFlags (the F value, 0 when absent) and annotationFlagNames (e.g. ["Print", "NoView"]: not shown on screen but printed). rect is the file's Rect as [x1, y1, x2, y2] (lower-left, upper-right), null when absent or not 4 numbers, not the box a viewer draws.
appearance is the file's AP: normal / rollover / down are "stream", "subdict", "absent" (a missing R or D means N is used) or "unreadable"; states lists N's subdictionary keys; sameAsNormal says whether R / D are the same object as N. appearance is null when there is no AP (allowed for Link, Popup, Projection). appearanceState is the AS name. Nothing is judged. hasAppearance is pdf.js's view (true for a widget when NeedAppearances is set); NeedAppearances itself is in inspect_form.
scope says what was read: scope.annotations ({ status: "read" }) and scope.pagesRead (the pages read, in the form pages takes). A response cut at the length limit also has scope.notReturnedPages, equal to truncation.omittedPages.

Examples:
- Check for form fields (Widget annotations)
- Find all links in a document
- Inventory markup annotations (highlights, comments)

::: details 呼び出し例 — 「注釈はあるか」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `responseFormat`: `"json"`

0 件は「読めなかった」ではなく「読んで無い」です。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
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
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

Total signature field count, signed/unsigned breakdown, and details for each field (signer name, reason, location, signing time, filter/subFilter).

Note: This tool inspects signature field structure only. Cryptographic signature verification is not performed.

When non-white-space bytes follow the last %%EOF marker, scope.afterEof gives { bytes, objects, reason }. objects of 1 or more (N G obj found there) means an incremental update was probably cut short: the counts are those of the revision before it, signature fields in the objects after the marker are not counted, and note says so — a count of 0 is then not "no signature".

When the cross-reference table could not be read and was rebuilt from the objects found in the file, scope.crossReference is { status: "rebuilt", reason }, with one line in Markdown: the counts cover only the objects that are in the file.

Examples:
- Check if a PDF has been digitally signed
- Inspect signer information and signing dates
- Verify signature field structure

::: details 呼び出し例 — 「署名フィールドの構造を見せて」
- 実測: v0.15.0
- 標本: `docs/specimens/selfmade-pades-lta.pdf`（呼び出すときは絶対パス）
- `responseFormat`: `"json"`

暗号学的検証はしません。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/selfmade-pades-lta.pdf",
  "responseFormat": "json"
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

## inspect_form

**Inspect PDF Form Fields**

Read the fields of a PDF interactive form (AcroForm): name, kind, and value.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | Path to a local PDF file: absolute, or relative to the input folders / output folder set when the server was started (e.g., "contracts/signed.pdf") |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | Output format: "markdown" for human-readable, "json" for structured data |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

totalFields and one entry per terminal field (ISO 32000-2 §12.7.4): name (the fully qualified name, partial names joined with "."), kind (text / checkbox / radio / dropdown / optionlist / button / signature / unknown), value, defaultValue, options, flags (readOnly / required / noExport), alternateName (/TU), and widgets (page, objectNumber, appearanceState = /AS). Values use the shape a form-filling tool takes: text as a string, checkbox as true/false, radio as the /Opt export value (or the state name when there is no /Opt), choice fields as an array of strings. Signature and push-button fields carry no value. Also hasXfa and needAppearances.

When the fields could not be looked for (an encrypted document whose key cannot be derived, an unreadable catalog, or a file cut short so that /Fields or /Kids points to missing objects), totalFields and fields are null and scope.formFields says why: this is not a document without fields. This tool reports what the file holds; it does not judge whether values and appearances agree.

## extract_tables

**Extract Tables (Tagged PDF)**

Extract every `<Table>` subtree from a Tagged PDF as a structured row/cell list,
optionally rendered as Markdown tables.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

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

::: details 呼び出し例 — 「この表を構造化して」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `responseFormat`: `"json"`

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "responseFormat": "json"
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

Extract a tagged PDF's text in logical content order, with each piece labelled by its structure type.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `pages` | string | 任意 |  | 処理するページ範囲。形式: "1-5"・"3"・"1,3,5-7"。省略時は全ページ。範囲に触れる要素は、範囲外に続いていても丸ごと返る。 |
| `roles` | string[] | 任意 |  | 含める構造タイプ。例: アウトライン抽出なら ["H1","H2"]。省略時は全 role。 |
| `includeBbox` | boolean | 任意 | `false` | 各要素の描画位置も boxes として報告する: PDF 既定ユーザー空間（原点は左下・pt・正規化済み）でページごとに 1 矩形 — pdf-writer-mcp の add_annotation が受け取る形。各矩形には basis が付く: "layout-attribute-bbox"（ファイルが宣言する /BBox）または "text-extent"（要素のテキストから実測。画像・ベクター描画は寄与しない）。矩形の無い要素には理由を述べる boxNote が付く。既定は off: 全ページをもう一巡するコストがかかる。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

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

::: details 呼び出し例 — 「見出しと段落を論理読み順で、位置付きで」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `pages`: `"1"`
- `includeBbox`: `true`
- `responseFormat`: `"json"`

`elements` は先頭 2 件だけ残しています。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "pages": "1",
  "includeBbox": true,
  "responseFormat": "json"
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

Report where the given objects sit on the page.

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath` | string (minLength 1) | **必須** |  | ローカルの PDF ファイルのパス。絶対パス、または、サーバーの起動時に設定した読むフォルダー・書くフォルダーからの相対パス（例: "contracts/signed.pdf"） |
| `objectNumbers` | integer (1–9007199254740991)[] | **必須** |  | 位置を特定するオブジェクト番号。例: [25, 27]。通常は pdf-verify-mcp の verify_integrity が「変更された」と報告したオブジェクト。 |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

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

::: details 呼び出し例 — 「オブジェクト 7 と 9 と 4 はどこか」
- 実測: v0.15.0
- 標本: `docs/specimens/publish-demo.pdf`（呼び出すときは絶対パス）
- `objectNumbers`: `[7, 9, 4]`
- `responseFormat`: `"json"`

pdf-verify-mcp の `verify_integrity` が返した番号を渡す想定です。

**パラメータ**

```jsonc
{
  "filePath": "/absolute/path/to/docs/specimens/publish-demo.pdf",
  "objectNumbers": [7, 9, 4],
  "responseFormat": "json"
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

`page-content-stream` の矩形はページ全体です。段落を指すなら [`extract_structured_text`](#extract-structured-text) の `includeBbox` です。
:::

## compare_structure

**Compare PDF Structures**

2 つの PDF 文書の内部構造を比較し、差分を特定する。

### 引数

| 引数 | 型 | 必須 | 既定値 | 説明 |
|---|---|---|---|---|
| `filePath1` | string (minLength 1) | **必須** |  | 比較する 1 つ目の PDF ファイルのパス（絶対パス、または読むフォルダー・書くフォルダーからの相対パス） |
| `filePath2` | string (minLength 1) | **必須** |  | 比較する 2 つ目の PDF ファイルのパス（絶対パス、または読むフォルダー・書くフォルダーからの相対パス） |
| `responseFormat` | `"markdown"` \| `"json"` | 任意 | `"markdown"` | 出力形式: "markdown" は人が読む用、"json" は構造化データ |
| `allowLargeFile` | boolean | 任意 |  | true reads a file over the size limit (PDF_READER_MAX_FILE_SIZE_MB) in this call only, up to the ceiling (PDF_READER_MAX_FILE_SIZE_CEILING_MB, default 1024 MiB). Memory grows with the file. Ask the user first. Default false. |

### 戻り値

Structural comparison including: property-by-property diff (page count, PDF version, encryption, tagged status, object counts, page dimensions, file size, catalog entries, signatures), font comparison (fonts unique to each file and shared fonts), and a summary.

When non-white-space bytes follow the last %%EOF marker of a file, scope.file1.afterEof / scope.file2.afterEof ({ bytes, objects, reason }, the same values the single-file tools return) is set for that file only, and the Markdown has one line per such file. objects >= 1 means an incremental update was probably cut short: the compared values for that file (for example "Has Signatures") are those of the revision before it, and are not changed by this. Neither key is present when nothing follows the marker.

When the cross-reference table of a file could not be read and was rebuilt from the objects found in the file, scope.file1.crossReference / scope.file2.crossReference ({ status: "rebuilt", reason }) is set for that file only, with one line per such file in Markdown: the compared values for that file cover only the objects that are in the file.

The comparison needs both files, so an unreadable file is an error — but the error names which of the two could not be read, and says that the other one was fine.

Examples:
- Compare two versions of the same document
- Verify structural consistency across PDF exports
- Identify differences in PDF generation pipelines
