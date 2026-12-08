# レーン A — `FILE_TOO_LARGE` の測り直し

## 最初に書くこと

1. 開始は 2026-12-09 03:05:14 JST。Grok Build は `grok --version` の `1.0.106 (f5c6f2a85b5a) [stable]`。モデル名はセッションの自己申告で Grok 4.7。推論の設定は、このセッションに渡された文面には無かった。
2. セッション開始時のコンテキストに、`~/.grok/memory-v2/` の索引があった。このレーンに関係するのは次である。測定の数値には使っていない。
   - 「Grok Build eval workspace」。レーン依頼より前に、同じ会話で本文も読んだ。作業場のパス、製品コード・設定・git を変えないこと、`PDF_READER_MAX_FILE_SIZE_MB` は未設定で上限を変えた測定は未実施になること、期待する版（reader 0.32.0、verify 0.35.1、writer 0.31.1、spec 0.14.0）が書いてある。
   - 「PDF MCP error shapes」。索引の題名だけ。本文は読んでいない。
   - ほかのトピック（contract-like-signed.pdf、pdf-spec の節、pdf-verify の B3、long-report.pdf、ParentTree）は、このレーンの呼び出し対象ではない。
   - 同じ会話で、レーン依頼より前に `eval/trial-2026-12/grok-build-instructions.md` と `reports/2026-12/SETUP.md` を読んでいた。下記の数値は、今回のツール応答、`stat`、`qpdf --check` の出力だけを使っている。
3. 接続中のサーバー説明の先頭に書いてあった版は、pdf-reader-mcp 0.32.0、pdf-verify-mcp 0.35.1、pdf-writer-mcp 0.31.1、pdf-spec-mcp 0.14.0。期待値と違いは無い。pdf-spec-mcp はこのレーンでは呼んでいない。

所要時間は、呼び出しの直前の `date` から、次の `date` までの秒数である。応答が返ったあと、次のコマンドを出すまでの間を含む。5 分で打ち切った呼び出しは無い。

## 手順 1 — 検体

スクリプトは `fixtures/generated/2026-12/lane-a/make-specimens.py`（6,070 バイト、`wc -c`）。Python 3.15.0 で実行した。pdf-writer-mcp は使っていない。

形は両方とも PDF 1.7、1 ページ、オブジェクト 6 個。ページのコンテンツストリームに、非圧縮の 8 ビットグレースケール Image XObject をページサイズへ置く描画と、Helvetica の 1 行 `(lane-a specimen) Tj` がある。画像の高さは 4,096、幅は画像バイト数 ÷ 4,096。サンプルは `random.Random(0x6C616E65).randbytes(1,048,576)` をタイルしたもので、ゼロ埋めではない。`xref` は 20 バイト幅の従来型で、`startxref` はその `xref` の位置を指す。

大きさの境界は、指示書の定義（200 MiB = 209,715,200 バイト）で数えた。

| ファイル | `stat -f %z` | 画像のバイト数 | 幅 × 高さ | 範囲 |
| --- | --- | --- | --- | --- |
| `under-limit.pdf` | 207,618,885 バイト | 207,618,048（198 MiB） | 50,688 × 4,096 | 198 MiB 以上、200 MiB 未満 |
| `over-limit.pdf` | 209,716,037 バイト | 209,715,200（200 MiB） | 51,200 × 4,096 | 200 MiB を超え、202 MiB 以下 |

2 つのファイルサイズの差は 2,097,152 バイト（2 MiB）で、画像のバイト数の差と一致する。200 MiB を超える分は 837 バイト（209,716,037 − 209,715,200）。

`over-limit.pdf` の画像ストリーム先頭 16 バイトは `e26cf548ea62a756cdcb81470905bcfa`。先頭 1,048,576 バイトにゼロでないバイトがある（`any(b != 0 ...)` が真）。

`qpdf --check`（qpdf 12.4.2）の出力は次のとおり。終了コードはどちらも 0。

under-limit.pdf:

```text
checking /Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/generated/2026-12/lane-a/under-limit.pdf
PDF Version: 1.7
File is not encrypted
File is not linearized
No syntax or stream encoding errors found; the file may still contain
errors that qpdf cannot detect
```

over-limit.pdf:

```text
checking /Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/generated/2026-12/lane-a/over-limit.pdf
PDF Version: 1.7
File is not encrypted
File is not linearized
No syntax or stream encoding errors found; the file may still contain
errors that qpdf cannot detect
```

`render_page` だけ `response_format` を渡していない。`grok mcp list-tools pdf-reader-mcp` の引数は `file_path, pages, dpi, max_width, format, quality` で、`response_format` は無い。ほかの呼び出しは `response_format` が `json`。

## 手順 2 — pdf-reader-mcp

パスは絶対パス。over は `.../fixtures/generated/2026-12/lane-a/over-limit.pdf`、under は `.../under-limit.pdf`。

### over-limit.pdf

| 番号 | ツール | 結果 | 秒 |
| --- | --- | --- | --- |
| A-1 | `get_page_count` | 成功。`pageCount` `1`。`scope.declaredCount` `1`、`scope.pagesReached` `1`、`scope.pageTree.status` `read` | 8 |
| A-2 | `get_metadata` | 成功。`pageCount` `1`、`pdfVersion` `"1.7"`、`fileSize` `209716037`、`isEncrypted` `false`、`isTagged` `false`、`xmpMetadata.status` `absent`。題名と日付は `null` | 3 |
| A-3 | `read_text`（`pages` 無し） | エラー。下の JSON | 4 |
| A-4 | `read_text`（`pages` `"1"`） | 成功。`pages[0].page` `1`、`pages[0].text` `"lane-a specimen"`。`scope.textExtraction.status` `read`、`scope.extractabilityObservation.status` `read`。`extractability.state` `"extracted"`、`textShowingOperators` `1`、`imageOperators` `1` | 2 |
| A-5 | `search_text`（`query` `"lane-a"`、`pages` 無し） | エラー。下の JSON | 3 |
| A-6 | `summarize` | エラー。下の JSON | 2 |
| A-7 | `inspect_structure` | エラー。下の JSON | 3 |
| A-8 | `render_page`（`pages` `"1"`、`dpi` `72`） | 成功。本文は `Pages requested: 1`、`Pages rendered: 1`、`Pages not rendered: none`、`Rendered 1 page(s), 322,239 bytes encoded`。表は Page `1`、Size `612×792` pt、Rendered `612×792` px、Effective dpi `72`、Type `image/png`、Bytes `322,239`。返った画像に `lane-a specimen` の文字列が見える | 12 |

A-3 の全文:

```json
{
  "error": "The file is 200 MiB, over this server's limit of 200 MiB.",
  "code": "FILE_TOO_LARGE",
  "retryable": true,
  "hint": "The limit is this server's own setting, not a limit of the PDF format (ISO 32000-2 Annex C). To read this file this way, set the environment variable PDF_READER_MAX_FILE_SIZE_MB (in MiB) to 201 or more in the configuration that starts this server, then start the server again. The limit applies only to reads that load the whole file into memory or parse every object: read_text, search_text, read_images and inspect_annotations called without pages, summarize, extract_tables, extract_structured_text, inspect_structure, compare_structure, and rebuilding a damaged cross-reference table. Tools that read only the ranges they need are not limited. This server has no tool that splits a PDF.",
  "next_actions": [
    {
      "action": "read_text",
      "reason": "Pass pages to read only those pages. Reading only the ranges they need is not limited by the size of the file.",
      "example": {
        "file_path": "/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/generated/2026-12/lane-a/over-limit.pdf",
        "pages": "1"
      }
    },
    {
      "action": "raise_size_limit",
      "reason": "Set the environment variable PDF_READER_MAX_FILE_SIZE_MB (in MiB) in the configuration that starts this server, then start the server again.",
      "example": {
        "env": {
          "PDF_READER_MAX_FILE_SIZE_MB": "201"
        }
      }
    }
  ],
  "detail": {
    "size_bytes": 209716037,
    "limit_bytes": 209715200,
    "env_var": "PDF_READER_MAX_FILE_SIZE_MB"
  }
}
```

A-5 は `code` `FILE_TOO_LARGE`、`retryable` `true`、`error` と `hint` と `detail` は A-3 と同じ文字列・同じ 3 キー。`next_actions` の 1 件目だけ違う。

```json
{
  "action": "search_text",
  "reason": "Pass pages to read only those pages. Reading only the ranges they need is not limited by the size of the file.",
  "example": {
    "file_path": "/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/generated/2026-12/lane-a/over-limit.pdf",
    "pages": "1",
    "query": "lane-a"
  }
}
```

2 件目は A-3 と同じ `raise_size_limit`。

A-6 と A-7 は、`code` `FILE_TOO_LARGE`、`retryable` `true`、`error` と `hint` と `detail` は A-3 と同じ。`next_actions` は `raise_size_limit` の 1 件だけ（A-3 の 2 件目と同じ）。

### under-limit.pdf

8 件とも成功。エラーは返っていない。

| 番号 | ツール | 読めた値 | 秒 |
| --- | --- | --- | --- |
| A-1 | `get_page_count` | `pageCount` `1`。`scope.declaredCount` `1`、`scope.pagesReached` `1`、`scope.pageTree.status` `read` | 5 |
| A-2 | `get_metadata` | `pageCount` `1`、`pdfVersion` `"1.7"`、`fileSize` `207618885`、`isEncrypted` `false`、`isTagged` `false` | 2 |
| A-3 | `read_text`（`pages` 無し） | `pages[0].text` `"lane-a specimen"`。`scope` の 2 つの `status` は `read`。`extractability.state` `"extracted"` | 4 |
| A-4 | `read_text`（`pages` `"1"`） | A-3 と同じ `text` と `scope` | 2 |
| A-5 | `search_text`（`query` `"lane-a"`） | `totalMatches` `1`、`matches[0].page` `1`、`matches[0].text` `"lane-a"`、`contextAfter` `" specimen"`、`truncated` `false` | 2 |
| A-6 | `summarize` | `metadata.pageCount` `1`、`metadata.fileSize` `207618885`、`textPreview` `"lane-a specimen"`、`imageCount` `1`、`hasText` `true`、`textExtractability` `"extracted"`、`unreadablePages` `[]` | 2 |
| A-7 | `inspect_structure` | `pageTree.totalPages` `1`、`mediaBoxSamples[0]` は幅 `612` 高さ `792`。`objectStats.totalObjects` `6`、`streamCount` `2`、`unreadable` `0`。`byDocType` は Catalog 1、Pages 1、Page 1、Font 1、XObject 1。`pdfVersion` `"1.7"` | 3 |
| A-8 | `render_page` | `Pages rendered: 1`。`612×792` px、dpi `72`、`image/png`、`321,732` bytes encoded。画像に `lane-a specimen` が見える | 9 |

### 確かめたい 3 点

1. `over-limit.pdf` の A-1 `get_page_count` は `FILE_TOO_LARGE` ではなく、`pageCount` `1` を返した。A-4 `read_text`（`pages` `"1"`）も `FILE_TOO_LARGE` ではなく、`pages[0].text` `"lane-a specimen"` を返した。`pages` を渡さない A-3 `read_text`、A-5 `search_text`、A-6 `summarize`、A-7 `inspect_structure` は `FILE_TOO_LARGE` だった。A-8 `render_page` は描画結果を返した。
2. `under-limit.pdf` では、同じ 8 呼び出しがすべて成功し、ページ数 1 と文字列 `lane-a specimen` が返った。
3. A-3 の `hint` がツール名として挙げているのは `read_text`、`search_text`、`read_images`、`inspect_annotations`、`summarize`、`extract_tables`、`extract_structured_text`、`inspect_structure`、`compare_structure`。このセッションの `grok mcp list-tools pdf-reader-mcp` は `Tools for pdf-reader-mcp (18)` で、この 9 個はすべてその 18 行にある。`hint` の「rebuilding a damaged cross-reference table」はツール名ではない。`hint` は `This server has no tool that splits a PDF.` と書き、文字列 `split_pdf` は `hint` に無い。reader の 18 行に `split_pdf` は無い。`next_actions[].action` の `read_text` と `search_text` は 18 行にある。example の `file_path`、`pages`、`query` は、同じ list-tools のそのツールの引数にある。`raise_size_limit` は 18 行に無い。example は `env.PDF_READER_MAX_FILE_SIZE_MB` で、ツール引数ではない。

list-tools の 18 行は、`compare_structure`、`extract_structured_text`、`extract_tables`、`get_metadata`、`get_page_count`、`inspect_annotations`、`inspect_catalog`、`inspect_fonts`、`inspect_signatures`、`inspect_structure`、`inspect_tags`、`locate_objects`、`read_images`、`read_text`、`read_url`、`render_page`、`search_text`、`summarize`。

0.29.0 の変更履歴（`mcp/pdf-reader-mcp/CHANGELOG.md` の `## [0.29.0] - 2026-12-05`）には、上限の対象として `read_text`、`search_text`、`read_images`、`inspect_annotations` を `pages` 無しで呼ぶ場合と、`summarize`、`extract_tables`、`extract_structured_text`、`inspect_structure`、`compare_structure`、壊れた相互参照表の再構築が書かれている。同じ節は、`get_page_count`、`get_metadata`、`render_page`、および `pages` を渡した 4 つのページツールは、上限を超えるファイルを拒否せず読む、と書いている。

## 手順 3 — `hint` と `next_actions` に従う

`FILE_TOO_LARGE` は over の A-3、A-5、A-6、A-7。

### A-3 `read_text`（`pages` 無し）

応答にあった 1 件目は、同じ `file_path` で `read_text` に `pages` `"1"`。手順 2 の A-4 がすでにその呼び出しで、`text` `"lane-a specimen"` だった。手順 3 として、example の値でもう一度呼んだ。

返った値は A-4 と同じ。`pages[0].text` `"lane-a specimen"`。`scope.textExtraction.status` `read`、`scope.extractabilityObservation.status` `read`。所要 2 秒。この成功応答に `hint` と `next_actions` は無い。もう 1 段は無い。

2 件目の `raise_size_limit`（`PDF_READER_MAX_FILE_SIZE_MB` を `"201"` にしてサーバーを起動し直す）は、未実施（設定を変えない規則のため）。

応答の example に有ったのは `file_path` と `pages` だけである。`response_format` `"json"` は example に無く、手順 2 の指定で足した。環境変数を変えない判断は、エラー応答ではなく `COMMON.md` の規則による。

### A-5 `search_text`（`pages` 無し）

example のとおり、`search_text` に `pages` `"1"`、`query` `"lane-a"`、同じ `file_path` を渡した。`response_format` `"json"` は example に無く、手順 2 の指定で足した。

成功。`totalMatches` `1`、`matches[0].page` `1`、`matches[0].text` `"lane-a"`、`contextAfter` `" specimen"`、`truncated` `false`。`scope` の 2 つの `status` は `read`。所要 3 秒。成功応答に `hint` と `next_actions` は無い。もう 1 段は無い。

`raise_size_limit` は、未実施（設定を変えない規則のため）。

### A-6 `summarize` と A-7 `inspect_structure`

`next_actions` は `raise_size_limit` だけ。`hint` は、上限の対象になる読み方と、範囲だけ読むツールは上限の対象外であること、PDF を分割するツールはこのサーバーに無いことを書く。設定の変更が要る手以外の、ツール呼び出しは書かれていない。

`raise_size_limit` は、未実施（設定を変えない規則のため）。

### 1 ページ目のテキストに行き着いたか

はい。A-3 の `next_actions` に書いてあった `read_text`（`pages` `"1"`）の `pages[0].text` が `"lane-a specimen"` だった。

## 手順 4 — pdf-verify-mcp と pdf-writer-mcp

対象は `over-limit.pdf`。`response_format` は verify の 2 件だけ `json`。writer の `set_metadata` のスキーマに `response_format` は無い。`inputPath` はスキーマの必須で、指示書の「`over-limit.pdf` に」に対応する引数名として渡した。`title` は `lane-a`。`outputPath` は `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/out/2026-12/lane-a/over-limit-meta.pdf`。

| 番号 | 呼び出し | 結果 | 秒 |
| --- | --- | --- | --- |
| A-9 | `identify_conformance` | エラー。下の JSON | 4 |
| A-10 | `verify_integrity` | エラー。A-9 と同じ `error`、`code`、`retryable`。`hint`、`next_actions`、`detail` は応答に無い | 3 |
| A-11 | `set_metadata` | エラー。下の JSON。`out/2026-12/lane-a/` を `ls` するとエントリは 0 件。`over-limit-meta.pdf` はできていない | 12 |

A-11 の 12 秒は、次の `date` までに `FINDINGS.md` の G-33 の行を読むコマンドを挟んでいる。サイズ拒否の応答は、A-9・A-10 と同じターンの返り方だった。

A-9:

```json
{
  "error": "File too large: 209716037 bytes (limit 104857600)",
  "code": "FILE_TOO_LARGE",
  "retryable": false
}
```

A-11:

```json
{
  "error": "\"/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/generated/2026-12/lane-a/over-limit.pdf\" is too large (200MB, max 100MB)",
  "code": "FILE_TOO_LARGE",
  "retryable": false
}
```

### 上限を超えたときの形

reader の列は、エラーになった A-3（`pages` 無しの `read_text`）。A-6 と A-7 は `next_actions` が `raise_size_limit` の 1 件だけである。A-1、A-4、A-8 はこのファイルでは `FILE_TOO_LARGE` を返していない。

| 項目 | reader（A-3） | verify（A-9 と A-10） | writer（A-11） |
| --- | --- | --- | --- |
| `code` | `FILE_TOO_LARGE` | `FILE_TOO_LARGE` | `FILE_TOO_LARGE` |
| `retryable` | `true` | `false` | `false` |
| `error` | `The file is 200 MiB, over this server's limit of 200 MiB.` | `File too large: 209716037 bytes (limit 104857600)` | `"…/over-limit.pdf" is too large (200MB, max 100MB)` |
| `detail` の項目名 | `size_bytes`、`limit_bytes`、`env_var` | 応答に `detail` は無い | 応答に `detail` は無い |
| `hint` | 有る（手順 2 の A-3 に全文） | 応答に無い | 応答に無い |
| `next_actions` | 有る（2 件） | 応答に無い | 応答に無い |
| 応答に書かれた上限 | `limit_bytes` `209715200` | `limit 104857600` | `max 100MB` |

3 サーバーとも `code` は `FILE_TOO_LARGE`。`error` の文、`retryable`、`detail` の有無、`next_actions` の有無は同じではない。

## G-33 の行と、今回の応答

G-33 の「実際」列（`reports/2026-12/FINDINGS.md` の表の 1 行）:

> どちらも `code` `FILE_TOO_LARGE`、`retryable` `true`。`error` は `The file is 201 MiB, over this server's limit of 200 MiB`。`get_page_count` の `next_actions` は `raise_size_limit` だけ。`pages` 無しの `read_text` は同じツールに `pages` `"1"` を勧めたが、その呼び出しも `FILE_TOO_LARGE` で、`detail.cause` は text extraction と extractability observation の両方。エラー文は、壊れた xref の再構築とは書いていない。ゼロ埋めなので、0.29.0 が上限の対象に残すその再構築に当たった可能性は残る。同じファイルの `pages` 無し `read_text` と `summarize` は `detail.size_bytes` `210763776`、`limit_bytes` `209715200`、`env_var` `PDF_READER_MAX_FILE_SIZE_MB`。`hint` に `split_pdf` は無い

G-33 の入力は `fixtures/generated/2026-12/b1/over-limit.pdf`、`stat` 210,763,776 バイト、中身はゼロ、とある。今回の入力は `fixtures/generated/2026-12/lane-a/over-limit.pdf`、`stat` 209,716,037 バイト、`qpdf --check` の終了コード 0、画像の先頭はゼロではない。

| 箇所 | G-33 の「実際」 | 今回 |
| --- | --- | --- |
| `get_page_count` | `code` `FILE_TOO_LARGE`、`retryable` `true`。`next_actions` は `raise_size_limit` だけ | 成功。`pageCount` `1`。`code` は無い |
| `read_text` の `pages` `"1"` | `code` `FILE_TOO_LARGE`。`detail.cause` は text extraction と extractability observation の両方 | 成功。`pages[0].text` `"lane-a specimen"`。`scope.textExtraction.status` `read`、`scope.extractabilityObservation.status` `read`。`detail.cause` は無い |
| `pages` 無しの `read_text` の `error` | `The file is 201 MiB, over this server's limit of 200 MiB` | `The file is 200 MiB, over this server's limit of 200 MiB.` |
| `detail.size_bytes` | `210763776` | `209716037` |
| `detail.limit_bytes` | `209715200` | `209715200` |
| `detail.env_var` | `PDF_READER_MAX_FILE_SIZE_MB` | `PDF_READER_MAX_FILE_SIZE_MB` |
| `pages` 無しの `read_text` の `next_actions` | 同じツールに `pages` `"1"` を勧めた | `action` `read_text` の example が `pages` `"1"`。もう 1 件は `raise_size_limit` |
| その `pages` `"1"` の結果 | その呼び出しも `FILE_TOO_LARGE` | `text` `"lane-a specimen"` |
| `hint` と `split_pdf` | `hint` に `split_pdf` は無い | 今回の `hint` にも文字列 `split_pdf` は無い。`This server has no tool that splits a PDF.` とは書いてある |
| エラー文と xref | 壊れた xref の再構築とは書いていない | 今回の `FILE_TOO_LARGE` の `error` にも、xref の再構築とは書いていない |

## 最後に書くこと

### やらなかったこと

- `raise_size_limit`。`PDF_READER_MAX_FILE_SIZE_MB` を変えてサーバーを起動し直す手は、未実施（設定を変えない規則のため）。A-3、A-5、A-6、A-7 の各応答にこの手がある。
- `hint` が名指ししただけで、手順 2 の呼び出しに含まれないツール（`read_images`、`inspect_annotations`、`extract_tables`、`extract_structured_text`、`compare_structure`）は呼んでいない。名前が list-tools にあることだけを見た。
- `under-limit.pdf` に対する verify と writer は、手順 4 の対象が `over-limit.pdf` だけなので呼んでいない。
- pdf-spec-mcp は呼んでいない。版は接続説明の自己申告だけである。
- `render_page` に `response_format` を渡したときの応答は、未実施（スキーマの引数一覧に無いため、付けずに呼んだ）。
- 推論の設定は、未実施（セッションの文面に無い）。

### 指示書に書かれていない調査

- `mcp/pdf-reader-mcp/CHANGELOG.md` の 0.26.0 から 0.29.0 付近（130 行目から 309 行目）を読んだ。報告書に引用したのは 0.29.0 の上限の対象の箇条書きである。
- `grok mcp list-tools pdf-reader-mcp`。手順 2 の 3 点目で使うため。
- `over-limit.pdf` の画像ストリーム先頭を Python で読んだ。ゼロ埋めでないことの確認。コマンドは `Path.read_bytes()` で `/Length 209715200` の直後の `stream\n` から 16 バイトと、続く 1,048,576 バイトの非ゼロ検査。
- 本番の 2 ファイルの前に、同じスクリプトで画像 4,096 バイトの PDF を `/tmp/lane-a-test/test.pdf` に作り、`qpdf --check` が終了コード 0 であることを見た。その後 `rm -rf /tmp/lane-a-test` で消した。作業場には残していない。
- `reports/2026-12/FINDINGS.md` の G-33 の行（43 行目）だけを読んだ。ほかのレーンの指示書と報告書は読んでいない。

### 作ったファイル

| パス | 大きさ |
| --- | --- |
| `fixtures/generated/2026-12/lane-a/make-specimens.py` | 6,070 バイト（`wc -c`） |
| `fixtures/generated/2026-12/lane-a/under-limit.pdf` | 207,618,885 バイト（`stat -f %z`） |
| `fixtures/generated/2026-12/lane-a/over-limit.pdf` | 209,716,037 バイト（`stat -f %z`） |
| `out/2026-12/lane-a/` | ディレクトリだけ。`ls` のエントリは 0 件。`over-limit-meta.pdf` は無い |
| `reports/2026-12/followup/LANE-A.md` | 23,222 バイト（`wc -c`、終了の文を直す前） |

### 終了

終了は 2026-12-09 03:09:36 JST（報告書本文を書いた後の `date`）。同じ時刻の `wc -c` は 23,222 バイトで、その後この終了の文だけを直した。製品コード、`~/.grok/config.toml`、環境変数、git は変えていない。
