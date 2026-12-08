# Part B — B1 pdf-reader-mcp 0.32.0、B2 pdf-writer-mcp 0.31.1、B3 pdf-verify-mcp 0.35.1、B4 pdf-spec-mcp 0.14.0、B5 エラーの形

2026-12-08。作業場は `eval/hosts/grok-build`。B1 で呼んだサーバーは pdf-reader-mcp 0.32.0。B2 で呼んだサーバーは pdf-writer-mcp 0.31.1、読み戻しは pdf-reader-mcp 0.32.0、採点は pdf-verify-mcp 0.35.1（`engine` `auto`、veraPDF 1.30.0、`/opt/homebrew/bin/verapdf`、`authoritativeValidation.performed` `true`）。B3 で呼んだサーバーは pdf-verify-mcp 0.35.1（接続時の自己申告）。veraPDF は 1.30.0、`/opt/homebrew/bin/verapdf`。B4 で呼んだサーバーは pdf-spec-mcp 0.14.0。B4-3 と B4-5 は `reports/2026-12/UC05.md` を引き、呼び直していない。B5 の writer は pdf-writer-mcp 0.31.1。reader と verify の、B1-2 と B3-1 に無い行だけ、この節で 1 ツールずつ足した。製品コード、設定、git は変えていない。検証対象 PDF のパスは pdf-spec に渡していない。

応答に所要時間のフィールドは無い。重い呼び出しは並列だったので、個別の秒は測っていない。CHANGELOG に書いてある秒数は、この実行の測定ではない。25,000 字を超えてホストの表示が切れた JSON は、セッションに保存されたファイルを `json.loads` して数えた。本文、しおりの題、`alt`、ページ番号の長い列は貼っていない。

検体:

| ファイル | 大きさ | 使い方 |
| --- | --- | --- |
| `fixtures/incoming/enc-aes256-userpw.pdf` | 21519 バイト | B1-1。利用者パスワードは渡していない。元の文書は `batch-ua-report.pdf`（タグ付き、署名なし） |
| `fixtures/generated/2026-12/b1/empty.pdf` | 0 バイト | B1-2 |
| `fixtures/generated/2026-12/b1/not-a-pdf.pdf` | 18 バイト | B1-2 |
| `fixtures/generated/2026-12/b1/truncated.pdf` | 200 バイト。`scan-no-text-layer.pdf` の先頭 | B1-2。`file` は PDF 1.4 と出る。ヘッダが残っている |
| `fixtures/generated/2026-12/b1/over-limit.pdf` | 210763776 バイト。ゼロ埋め | B1-8 のローカル上限 |
| `fixtures/incoming/long-report.pdf` | 1042075 バイト、21 ページ | B1-5 は UC07 を引く。B1-8〜B1-11 の主検体にはしていない |
| S1000D Issue 4.2 `S1000D_Issue_4.2.pdf` | 46842545 バイト | B1-9〜B1-11。`get_page_count` の `pageCount` `3547`、`scope.declaredCount` `3547`、`pagesReached` `3547`、`pageTree.status` `read` |
| S1000D Issue 7 `S1000D Issue 7.pdf` | 56107163 バイト | B1-8 の 50〜200 MiB とダウンロード、B1-11。`pageCount` `3700`、`declaredCount` `3700`、`pagesReached` `3700`、`pageTree.status` `read` |

## B1-1　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `enc-aes256-userpw.pdf`。パスワードは渡していない。`inspect_tags`、`extract_tables`、`extract_structured_text`。いずれも `response_format` `json` | 0.20.0（#39、F-01）。`inspect_tags` と `extract_tables` は `isTagged` `null`。件数（`maxDepth`、`totalElements`、`roleCounts`、`tables`、`totalTables`）は `null`。構造木が読めなかった、という `note` がある。`extract_structured_text` は構造の読みを失敗とし、`code` `ENCRYPTED_PDF`。`isTagged` `false` でも「タグが無い」でもない。0.19.0（F-07）の `hint` は、このサーバーがパスワードを取らない、と書く | `inspect_tags`: `isTagged` `null`、`rootTag` `null`、`maxDepth` `null`、`totalElements` `null`、`roleCounts` `null`。`note` は、空の利用者パスワードから鍵が導けずカタログと構造木が読めない。タグが無い文書とは違う、と書く。`extract_tables`: `isTagged` `null`、`tables` `null`、`totalTables` `null`、`pagesScanned` `0`。`note` は同じ文。`extract_structured_text`: `code` `ENCRYPTED_PDF`、`retryable` `false`。`error` は `This PDF is password-protected, so its structure tree could not be read`。`hint` は pdf-reader-mcp がパスワードを取らない、と書く。`detail.cause` は text extraction と extractability observation の両方の `ENCRYPTED_PDF`。`next_actions` は無い。`isTagged` `false` は返っていない。F-01 は直っていた。F-07 は直っていた |

`pagesScanned` `0` は 0.20.0 が `null` と名指ししたフィールドではない。件数の `null` とは別に記録する。

## B1-2　想定と違う

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 空、非 PDF、途中で切れた PDF。ファイルを取る 17 ツール。`response_format` がスキーマにあるものは `json`。`render_page` の `pages` は `"1"`。`locate_objects` の `object_numbers` は `[1]`。`search_text` の `query` は `"a"`。`compare_structure` は両パスとも同じ壊れたファイル | 0.19.0（#40、F-05、F-06）。空、PDF でないファイル、途中で切れた PDF は、ファイルを取る 17 ツールすべてが `code` `INVALID_PDF`。`INTERNAL_ERROR` ではない。指示書は 18 ツールと書く。0.19.0 の文は 17 ツール。`read_url` のスキーマに `file_path` は無い | 空と非 PDF は 17 ツールとも `code` `INVALID_PDF`、`retryable` `false`。途中で切れた PDF は 9 ツールが `INVALID_PDF`、8 ツールが成功の JSON。`INTERNAL_ERROR` はどの入力にも無い。`read_url` はこの 3 ファイルには呼んでいない。F-05・F-06 の `INTERNAL_ERROR` は、空と非 PDF では直っていた。途中で切れた PDF の「17 ツールすべて `INVALID_PDF`」は違う。所見は G-32 |

`INVALID_PDF` の `hint` は英語で、ファイルについての所見でありサーバーの失敗ではない、と書く。`next_actions` があるツールは `action` `inspect_structure`。`compare_structure` は `hint` があり、`next_actions` は無い。

空の `detail.cause` は、ページ系 4 ツール（`get_page_count`、`get_metadata`、`read_images`、`inspect_annotations`）が `The PDF file is empty, i.e. its size is zero bytes`。オブジェクト系は `no %PDF- header found (§7.5.2) (at byte 0)`。テキスト系は text extraction と extractability observation の両方。`render_page` は `File not in PDF format or corrupted` で、`code` は `INVALID_PDF`。

非 PDF も 17 ツールが `INVALID_PDF`。ページ系 4 ツールの `detail.cause` は `Invalid PDF structure`。`render_page` は空と同じ文。

途中で切れた PDF の `code`:

| ツール | `code` または成功時のフィールド |
| --- | --- |
| `get_page_count`、`get_metadata`、`read_images`、`inspect_annotations` | `INVALID_PDF`。`detail.cause` `Invalid PDF structure` |
| `read_text`、`search_text`、`summarize` | `INVALID_PDF`。text extraction と extractability observation |
| `render_page` | `INVALID_PDF`。`detail.cause` `File not in PDF format or corrupted` |
| `compare_structure` | `INVALID_PDF`。`next_actions` は無い |
| `inspect_tags` | 成功。`isTagged` `false`、`rootTag` `null`、`maxDepth` `0`、`totalElements` `0`、`roleCounts` `{}` |
| `extract_tables` | 成功。`isTagged` `false`、`tables` `[]`、`totalTables` `0`、`pagesScanned` `0`。`note` は `Document is not tagged` |
| `extract_structured_text` | 成功。`isTagged` `false`、`elements` `[]`。`scope.textExtraction.status` `read`。`scope.extractabilityObservation.status` `failed`、`code` `INVALID_PDF`。`note` はタグが無い、と書く |
| `inspect_structure` | 成功。`pdfVersion` `"1.4"`、`objectStats.totalObjects` `2`、`unreadable` `1`、`pageTree.totalPages` `0`。`note` はページ木が解決できなかった、と書く |
| `inspect_catalog` | 成功。outlines ほかの `status` は `absent`。`isEncrypted` `false` |
| `inspect_fonts` | 成功。`fonts` `[]`、`totalFontCount` `0`、`pagesScanned` `0`。`note` はページ木を歩けずフォントを分析できなかった、と書く |
| `inspect_signatures` | 成功。`totalFields` `0`、`fields` `[]`。`note` は `No AcroForm found in the document` |
| `locate_objects` | 成功。オブジェクト 1 は `found` `true`、`type` `Catalog`。`notes` はページ木を歩けなかった、と書く |

`read_url` は B1-6 と B1-8 で呼んだ。B1-2 の 3 ファイルには渡していない。

## B1-3　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| B1 で返ったエラー。呼び出し直しはしていない | 0.19.0（#44、#43、F-10）。どのエラーにも `retryable` がある。`hint` と `next_actions[].reason` は英語。0.19.0 の時点で `FILE_TOO_LARGE` の `retryable` は `false`。0.24.0 は同じコードを `retryable` `true` に変える。判定は、動いている 0.32.0 までの CHANGELOG に合わせる | 観測したエラーにはすべて `retryable` がある。`hint` は英語。`next_actions` があるとき `reason` は英語。`INVALID_PDF` と `ENCRYPTED_PDF` は `retryable` `false`。`SOURCE_UNAVAILABLE` は `true`。`SOURCE_API_ERROR`（HTTP 404）は `false` で、`next_actions` は `verify_url` だけ（`retry_later` は無い）。`FILE_TOO_LARGE` は `retryable` `true`。これは 0.24.0 の更新に合う。0.19.0 の `false` との差は、後の版が書き換えたもので、この項目の不一致にはしない。`compare_structure` の `INVALID_PDF` と、暗号化の `extract_structured_text` には `next_actions` が無い。0.19.0 は `retryable` を必須とし、`hint` と `next_actions[].reason` の言語を英語とする。`next_actions` が無いこと自体は、言語の不一致ではない |

途中で切れた PDF に対する成功の JSON はエラーではない。そこに `retryable` は無い。

## B1-4　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `get_metadata`、`response_format` `json`。`out/2026-12/b2/b2-5-ua2-pdfa4.pdf`。PDF 2.0。`ensure_pdfa`（`flavour` `pdfa-4`）の `addedRequirements` に `removed the Info dictionary (PDF/A-4 6.1.3-4)` がある | 0.20.0（#42、F-26）。`/Info` が無いとき、`title`、`author`、`subject`、`keywords`、`creator`、`producer`、`creationDate`、`modificationDate` を XMP から読む。対応は `dc:title`、`dc:creator`、`dc:description`、`pdf:Keywords`、`xmp:CreatorTool`、`pdf:Producer`、`xmp:CreateDate`、`xmp:ModifyDate`。`metadataSources`（フィールドごとに `info` / `xmp` / `null`）、`metadataConflicts`、`xmpMetadata`（`read` / `absent` / `unreadable`）。0.20.1 は、両方に日付があるとき `creationDate` と `modificationDate` は Info の `D:` で、`metadataSources` は `info`。日付が XMP だけなら XMP | `pdfVersion` `2.0`、`isTagged` `true`、`fileSize` `17728`。`title` `B2-1 本文`、`author` `評価用`、`creator` と `producer` は `@shuji-bonji/pdf-writer-mcp/0.31.1`。`creationDate` `2026-12-07T19:15:32Z`、`modificationDate` `2026-12-07T19:16:59Z`。この 6 件の `metadataSources` はすべて `xmp`。`subject` と `keywords` は `null`、`metadataSources` も `null`。`metadataConflicts` は `[]`。`xmpMetadata.status` は `read`。日付は `D:` ではない。F-26 は直っていた |

同じ実行の `b2-1-text.pdf`（`create_text_pdf`、`pdfVersion` `2.0`）は、この項目の検体ではない。`creationDate` と `modificationDate` は `D:20261207191532+00'00'` で、`metadataSources` は `info`。`title` と `author` の `metadataSources` は `xmp`。Info の日付が残っている。

## B1-5　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `long-report.pdf`。UC07（2026-12-08 02:30 JST）の `get_page_count`（`response_format` `json`）と `render_page`（`pages` `"1"`）。呼び直していない | 0.20.0（#41、F-25）。既定の `get_page_count` は裸の数字のまま。`json` は `pageCount` と `scope`。`scope` は宣言された `/Count`（`declaredCount`）、歩いて到達したページ数（`pagesReached`）、その歩きができたか（`pageTree.status`）。`render_page` の本文は `## Scope of this reading` で始まる | UC07 の表の 2 行目。`pageCount` `21`。`scope.declaredCount` `21`、`pagesReached` `21`、`pageTree.status` `read`。同じ表は、既定の markdown（裸の数字）を未実施と書く。この Part でも呼び直していない。UC07 の表の 7 行目。`render_page` の本文の先頭は `## Scope of this reading`。`Pages requested: 1`、`Pages rendered: 1`、`Pages not rendered: none`。F-25 の、呼んだ範囲は想定どおり。既定の裸の数字は未実施のまま |

`long-report.pdf` は 21 ページである。指示書の 126 ページではない。UC07 がそう書いている。

## B1-6　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `read_url`。`response_format` `json`。URL は `https://b1-no-such-host.invalid/doc.pdf` と `https://example.com/pdf-agent-stack-b1-does-not-exist.pdf` | 0.20.0（#46）。名前解決できないホストは `SOURCE_UNAVAILABLE`。タイムアウトは `SOURCE_TIMEOUT`。`INTERNAL_ERROR` ではない。元のメッセージとコードは `detail.cause`。0.19.0（#43）。成功でない HTTP（404 を含む）は `SOURCE_API_ERROR` で、`retryable` `false` に合わせ `next_actions` は `verify_url`（`retry_later` ではない） | 名前解決できないホスト: `code` `SOURCE_UNAVAILABLE`、`retryable` `true`。`error` は `Failed to reach the remote host`。`hint` は接続拒否、切断、または名前解決の失敗。`next_actions` は `verify_url` と `retry_later`。`detail.cause` は `fetch failed (ENOTFOUND): getaddrinfo ENOTFOUND b1-no-such-host.invalid`。404: `code` `SOURCE_API_ERROR`、`retryable` `false`。`error` は `Failed to fetch PDF: HTTP 404 Not Found`。`next_actions` は `verify_url` だけ。`detail.cause` は `PdfReaderError(FETCH_FAILED)`。HTTP ステータスは `error` にある。0.20.0 の `detail.cause` の文は fetch が投げた失敗についてであり、404 の形をその文の不一致にはしない。どちらも `INTERNAL_ERROR` ではない |

## B1-7　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `extract_structured_text`、`include_bbox` `true`、`response_format` `json`。`out/2026-12/b2/b2-6-lists.pdf`。`create_markdown_pdf` の `tagged` `true`、`pdfVersion` は渡していない（`output.declares.pdfua` `1`、`pdfVersion` `1.7`）。入れ子の箇条書きと入れ子の番号付きリストがある。対照に、同じファイルの `inspect_tags` | 0.22.0（#52）。`LBody` の中の箇条書きは、親の `LI` の直後に、1 段深い `L` と `LI` として返る。`LBody` は返さないので `depth` に数えない。親の `LI.text` は入れ子の箇条書きを含まない。0.23.0（#54）。親の `pages` と `boxes` は入れ子を含まない。入れ子の `L` が自分の `pages` と `boxes` を持つ | `isTagged` `true`、`lang` `ja`。`scope` の 2 件は `status` `read`。`role` `LBody` と `Lbl` は要素に無い。記号は `label`。親の `LI` は `depth` `2`、`text` `親項目アルファ`、`label` `•`。直後の `L` は `depth` `3`。その中の `LI` は `depth` `4`、`text` `子項目ベータ` と `子項目ガンマ`、`label` `•`。親の `text` に子の文は無い。番号側も同じ形。親は `text` `番号の親`、`label` `1.`、`depth` `2`。直後の `L` は `depth` `3`。子は `depth` `4`、`label` `1.`。次の親は `depth` `2`、`label` `2.`。`pages` はすべて `[1]`。親の `boxes` は y 706.972–722.9、入れ子の `L` は y 671.072–704.95、`basis` `text-extent`。番号の親は y 625.172–641.1、その子は y 607.222–623.15。入れ子の矩形は親の矩形に入っていない |

`inspect_tags` は `totalElements` `28`、`maxDepth` `8`。`roleCounts` は `L` `4`、`LI` `7`、`Lbl` `7`、`LBody` `7`。入れ子の `L` は親の `LI` の `LBody` の子である。`ListNumbering` はこの 2 つの応答に無い。ファイルに無かった、とは書いていない。

B2-1 の `b2-1-markdown.pdf`（PDF/UA-2）は木の形が違う。writer 0.27.0 は入れ子のリストを親の `L` の直下、項目の直後に置く。`extract_structured_text` ではその `L` が親の `LI` と同じ `depth` `2` で、親の `text` と `boxes`（y 678.372–694.3）は入れ子（y 642.472–676.35）を含まない。0.22.0 の「1 段深い」は、`LBody` の中に入る形についてである。

## B1-8　想定と違う

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 環境変数は変えていない。ローカルは `over-limit.pdf`（210763776 バイト、ゼロ埋め）に `read_text`（`pages` 無しと `pages` `"1"`）、`summarize`、`get_page_count`（`json`）。50〜200 MiB の実ファイルは Issue 7（56107163 バイト）の `search_text`（`query` `zzqxq-b1-nomatch`、`max_results` `1`、`context_chars` `0`、`json`）。ダウンロードは、止めたあと再起動していない localhost で、同じ Issue 7 を `read_url`（`json`）。拡張子の確認に一度 `.bin` を渡した | 0.27.0。ローカルの既定は 200 MiB。`read_url` のダウンロードの既定は 50 MiB。0.24.0（#56）。`FILE_TOO_LARGE` の `hint` は分割するツールが無い、と書く。`next_actions` は `raise_size_limit`。`detail` は `size_bytes`、`limit_bytes`、`env_var`。`retryable` `true`。このサーバーに `split_pdf` は無い。0.29.0。上限がかかるのはファイル全体を読む読みと、壊れた xref の再構築。`get_page_count` と、`pages` を渡したページツールは、上限を超えるファイルを拒否せず読む。`pages` 無しのページツールの `FILE_TOO_LARGE` は、まず同じツールに `pages` `"1"` を勧める | 一致したところ。`pages` 無しの `read_text` と `summarize` は `code` `FILE_TOO_LARGE`、`retryable` `true`。`error` は `The file is 201 MiB, over this server's limit of 200 MiB`。`detail.size_bytes` `210763776`、`limit_bytes` `209715200`、`env_var` `PDF_READER_MAX_FILE_SIZE_MB`。`hint` は `PDF_READER_MAX_FILE_SIZE_MB` を名指しし、`This server has no tool that splits a PDF` と書く。`split_pdf` は無い。`read_text` の `next_actions` は、まず同じツールの `pages` `"1"`、次に `raise_size_limit`（`example.env` の値 `"201"`）。`summarize` に `pages` は無く、`next_actions` は `raise_size_limit` だけ。Issue 7 の `search_text` は `FILE_TOO_LARGE` ではない。`scope.textExtraction.status` `read`、`extractabilityObservation.status` `read`、`totalMatches` `0`、`matches` `[]`、`truncated` `false`。53.5 MiB の全体読みは、既定の 200 MiB で通った。`read_url` は `code` `FILE_TOO_LARGE`、`retryable` `true`。`error` は `The remote PDF is 53.5 MiB, over this server's limit of 50 MiB`。`detail.size_bytes` `56107163`、`limit_bytes` `52428800`、`env_var` `PDF_READER_MAX_DOWNLOAD_SIZE_MB`。`next_actions` は `raise_size_limit`（`"54"`）。`hint` に `split_pdf` は無い。本文は取っていない。違うところ。同じゼロ埋めファイルで、`get_page_count` も `read_text` の `pages` `"1"` も `FILE_TOO_LARGE`。0.29.0 はどちらも拒否しない、と書く。`hint` 自身も、範囲だけ読む読みは上限の対象外、と書き、`get_page_count` を対象の一覧に入れていない。`pages` `"1"` の `detail` は `size_bytes` ではなく、`detail.cause` が text extraction と extractability observation の両方の `FILE_TOO_LARGE`。`next_actions` は `raise_size_limit` だけ。ゼロ埋めなので、上限の対象に残る壊れた xref の再構築に当たった可能性はある。エラー文はその経路を名指ししない。完全な PDF で 200 MiB を超えるファイルは、この実行には無い。所見は G-33 |

`.bin` の 201 MiB は、サイズの前に拡張子で落ちた。`code` `INVALID_ARGUMENT`、`retryable` `true`、`hint` は `Ensure the file has a .pdf extension`、`detail.cause` `PdfReaderError(INVALID_EXTENSION)`。サイズの確認には使っていない。

## B1-9　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| Issue 4.2。`extract_structured_text`、`response_format` `json`。`pages` `"1"` と、`pages` 無し。続きとして同じ `roles` `["Figure"]` を、`pages` `"1"` と `pages` 無しの両方。`include_bbox` `true` は、`pages` `"1"` かつ `roles` `["Figure"]` と、`pages` `"1"` かつ `roles` `["Document"]` | 0.31.0（#67）。`pages` を渡すと、返る要素が文字を載せるページだけを読む。範囲に触れる要素は、範囲の外まで含めて要素ごと返す。結果は、全体の結果を同じ条件で濾したものと同じ。`pages` 無しの全体読みが `FILE_TOO_LARGE` のときは、まず `pages` を勧める。0.32.0（#76）。`pages` と `include_bbox` を両方渡すと、`boxes` は範囲のページだけ。測らなかったページは `boxesOmittedPages`。宣言された `/BBox` は最初のページの矩形で、そのページが範囲の外なら返さない。`pages` が無い、または `include_bbox` が無いときは 0.31.0 のまま | `pages` 無し（`roles` 無し）は `FILE_TOO_LARGE` ではない。44.7 MiB は 200 MiB 未満。`truncation.path` `elements`、`returned` `1`、`total` `70030`。`nestedCuts` の `extractability` は `returned` `24`、`total` `3547`。`omittedPages` は無く、`scope.notReturnedPages` も無い（G-36）。先頭要素は `role` `Document`、`depth` `0`、`text` `null`、`pages` の長さ `3407`。`pages` `"1"`（`roles` 無し）は `returned` `46`、`total` `51`、`isTagged` `true`、`lang` `null`。`scope.textExtraction.status` `read`、`extractabilityObservation.status` `read`。先頭の `Document` は `pages` の長さ `3407` で、ページの並びは `pages` 無し側の先頭と一致した（ハッシュの先頭 `171a1f168a2c`）。`pages` 無し側は要素を 1 件で切ったので、`pages` `"1"` の残り 45 件はこの応答に無く、役割を指定しない比較は先頭 1 件だけである。`roles` `["Figure"]` かつ `pages` `"1"` は要素 4、`truncation` は無い。4 件とも `role` `Figure`、`depth` `5`、`text` `null`、`pages` `[1]`。`alt` の有無は、あり、あり、なし、あり。`roles` `["Figure"]` で `pages` 無しは、`truncation.path` `extractability`、`returned` `1`、`total` `3547`。`nestedCuts` の `elements` は `returned` `158`、`total` `1293`。`omittedPages` `"2-3547"`。`scope.notReturnedPages` `"2-3547"`。返った先頭 4 件は、`pages` `"1"` の 4 件と、`role`、`depth`、`text` が `null`、`pages` が `[1]`、`alt` の有無が一致する。5 件目の `pages` は `[47]` なので、1 ページに触れる `Figure` は先頭 4 件に揃っている。`include_bbox` `true`、`pages` `"1"`、`roles` `["Figure"]` は要素 4。各 `boxes` は 1 件、`page` `1`、`basis` `layout-attribute-bbox`。`boxesOmittedPages` は無い。4 件の `pages` は `[1]` だけで、範囲の外が無い。`include_bbox` `true`、`pages` `"1"`、`roles` `["Document"]` は要素 1、21615 バイト、`truncation` は無い。`role` `Document`、`depth` `0`、`text` `null`、`pages` の長さ `3407`。`boxes` は 1 件、`page` `1`、`basis` `text-extent`。`boxesOmittedPages` の文字列長は 444、ページ数は 3406。`pages` から `boxes` のページを除いた集合と一致し、ページ 1 は含まれない。0.32.0 の「範囲のページだけを測り、はみ出したページを `boxesOmittedPages` に書く」に合う |

`long-report.pdf` は UC07 で `isTagged` `false`。等しいかどうかの検体にはしていない。

## B1-10　想定と違う

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| Issue 4.2。`inspect_tags`、`inspect_annotations`（`pages` 無し、続けて `hint` の `pages` `"2"`）、`inspect_catalog`（`max_outline_items` `500` のあと、`hint` の `outline_start` を追う）。`response_format` `json` | 0.31.0（#69）。25,000 字を超える JSON は、途中で切れた文字列に Markdown の注を足した形ではなく、読める JSON。トップの `truncation` は `path`、`returned`、`total`、`hint`。ページごとの内容を返すツールは、読んで返さなかったページを `truncation.omittedPages` と `scope.notReturnedPages` に置く。`hint` は、そのツールが本当に持つ引数を名指しする。`inspect_tags` は、出力を狭める引数が無い、と書く。0.32.0（#75）。`inspect_catalog` の `outline_start`（1–10000、既定 1）。`outlines.start` は返した先頭の位置。`count` と `maxDepth` は木全体。`truncated` は、最後の項目の後に項目が残る。最後を過ぎた `outline_start` は空の `items` で、エラーではない。Issue 4.2（しおり 329）を `max_outline_items` `500` で切った JSON の `hint` は `outline_start` `70`。0.32.0（#79）。整数のキーだけのオブジェクトはキーの境界で切る。ページツールはそのキーを `omittedPages` に置く。まだ収まらない応答は短いフィールドを残し、落とした名前を `truncation.droppedKeys` に書く | 一致したところ。3 ツールの保存された JSON は `json.loads` で読めた。`inspect_tags` は 24892 バイト。`isTagged` `true`。`truncation.path` `rootTag.children[0].children`、`returned` `1`、`total` `10`。`nestedCuts` は 1 件、`returned` `2`、`total` `4`。`hint` は、`inspect_tags` には出力を狭める引数が無く、残りの項目は要求できない、と書く。続きは呼んでいない。`inspect_annotations`（`pages` 無し）は 24986 バイト。`totalAnnotations` `22480`、`bySubtype.Link` `22480`。`truncation.path` `annotations`、`returned` `1`、`total` `22480`。入れ子の `byPage` は `returned` `1210`、`total` `3547`。`omittedPages` の文字列長は 3438。`droppedKeys` は、印刷した `truncation` のキーには無かった。`hint` は `pages` を名指しし、先頭に `"2"` を含む。その `pages` `"2"` は、`totalAnnotations` `1`、`byPage` の `"2"` が `1`、`annotations[0].page` `2`、`subtype` `Link`、`truncation` は無い。`inspect_catalog` の最初のスライスは 24649 バイト。`outlines.count` `329`、`maxDepth` `6`、`start` `1`、項目 69。`truncation.truncated` `true`、`path` `outlines.items`、`returned` `69`、`total` `329`。`hint` は `outline_start: 70`。後続は `outline_start` をその `hint` の値にして取り、最後の `outline_start` `277` は項目 53（位置 277–329）、`outlines.truncated` `false`、`truncation` は無い（20048 バイト）。`max_outline_items` `69` の途中スライスは、文字数で 65 件になり、`hint` は要求した開始に 69 を足した位置ではなく、返した件数の次（135、204、273）を名指しした。その 3 つを `max_outline_items` `12` で取り、各 12 件が返った。違うところ。最初のスライスは項目が 70 以降に残るのに、`outlines.truncated` が `false`。0.32.0 は `truncated` を、最後の項目の後に項目が残る、と書く（G-34）。`inspect_annotations`（`pages` 無し）は `omittedPages` があり、`scope` が無い。0.31.0 は `scope.notReturnedPages` も置く、と書く（G-35）。`roles` 無しの `extract_structured_text` は、両方のフィールドが無い（G-36。比較は B1-9） |

`inspect_tags` の続きは、`hint` が「狭める引数は無い」と書くので呼んでいない。

## B1-11　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `inspect_catalog`、`response_format` `json`。Issue 4.2（`count` `329`）と Issue 7（`count` `333`）。`outline_start` で木の位置を最後まで数えた。題は書いていない | 0.31.0（#68）。名前付き宛先のしおりは、名前が解決すれば `page` が `null` ではない。`named` は解決の有無にかかわらず名前を残す。`namedResolution.status` は `resolved` で、`via` は `catalog-dests` または `name-tree`。`page` が `null` の理由は `not_found`、`not_a_page`、`unreadable`。Issue 4.2 の 329 件と Issue 7 の 333 件はすべて解決する、と CHANGELOG は書く。0.32.0 は、文字数で切れるので `outline_start` で木を最後まで取る | Issue 4.2。位置 1–329 を、`outline_start` `1`、`70`、`135`、`139`、`204`、`208`、`273`、`277` で覆った。各スライスで `page` が `null` の件数は 0。`page` は整数。`named` は全件にある。`namedResolution.status` は全件 `resolved`、`via` は全件 `name-tree`。`count` `329`、`maxDepth` `6`。Issue 7。位置 1–333 を、`outline_start` `1`（69 件）、`70`、`130`、`190`、`250`（各 60 件）、`310`（24 件、`outlines.truncated` `false`）で覆った。欠番は無い。`page` が `null` の件数は 0。`named` は全件にある。`status` は全件 `resolved`、`via` は全件 `name-tree`。`count` `333`、`maxDepth` `6`。CHANGELOG の「329 件と 333 件が解決する」に合う。所要時間のフィールドは無い |

Issue 7 の `outline_start` `1` は 22890 バイトで、トップの `truncation` は無い。`outlines.truncated` は `true`（69 件のあと 70–333 が残る）。このスライスでは、0.32.0 の `truncated` の意味と一致する。不一致は B1-10 の、Issue 4.2 の最初のスライスである。

## B2 pdf-writer-mcp 0.31.1

日本語の `fontPath` は `mcp/pdf-writer-mcp/NotoSansJP-Regular.otf`。B2-7 だけ付けていない。`PDF_WRITER_FONT` は接続中のサーバーに届いていない（SETUP）。出力は `out/2026-12/b2/`。S1000D から作ったファイルの本文は書いていない。応答に所要時間のフィールドは無い。writer の成功を規格への適合とは書いていない。PDF/A の採点は veraPDF の `compliant` である。

`form-basic.pdf`（製品の `scripts/uc-oracle/inputs/`、6161 バイト）は読み取り専用のままである。Issue 4.2 は 46842545 バイト、3547 ページ。Issue 7 は 56107163 バイト、3700 ページ。

## B2-1　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `create_text_pdf`、`create_markdown_pdf`、`create_table_pdf`。いずれも `tagged` `true`、`pdfVersion` `"2.0"`、`lang` `ja`、`fontPath` あり。出力は `b2-1-text.pdf`、`b2-1-markdown.pdf`、`b2-1-table.pdf`。続けて `validate_conformance`、`flavour` `pdfua-2`、`engine` `auto`、`json` | 0.27.0（#26）。`tagged: true` と `pdfVersion: "2.0"` は `INVALID_ARGUMENT` ではなく PDF/UA-2 を書く。XMP の `pdfuaid:part` は 2。描いた題名は `Title` で、`H1` ではない。Markdown の見出し段は書いた段のまま。入れ子のリストは親の `L` の直下、項目の直後。veraPDF 1.30.0 の `pdfua-2`（1728 規則）は 3 ツールとも通る、と CHANGELOG は書く | 3 件とも `output.pdfVersion` `2.0`、`output.declares` は `{ pdfua: 2 }`。`font` は `NotoSansJP-Regular.otf`。`bytes` は 16541、19153、13426。`validate_conformance` は 3 件とも `flavour` `PDF/UA-2`、`compliant` `true`、`checkedRules` `1728`、`passedRules` `1728`、`failedRules` `0`、`violations` `[]`。`engine` `verapdf`、`authoritativeValidation.version` `1.30.0`。`scope.chainStop.kind` `complete`、`reconstructed` `false` |

`b2-1-markdown.pdf` の `inspect_tags` は `totalElements` `18`、`maxDepth` `6`。`roleCounts` は `Title` `1`、`H2` `1`、`H1` は 0、`L` `2`、`Lbl` `4`、`LBody` `4`。親の `L` の子は `LI`、入れ子の `L`、`LI` の順で、入れ子は `LBody` の中ではない。`extract_structured_text` の先頭見出しは `role` `Title`。書いた `##` は `H2` のまま。

## B2-2　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| この Part で成功した writer の応答。20 ツールのうち呼ばなかったものは表の外 | 0.28.0。成功のたびに `output` は `{ pdfVersion, declares: { pdfua?, pdfa? } }`。ファイルから読み戻す。`split_pdf` はファイルごと。エラーに `output` は無い | 下の 9 ツールの成功応答には、すべて `output.pdfVersion` と `output.declares` がある。拒否（`INVALID_ARGUMENT`、`FONT_REQUIRED`）と、UC10 の `set_metadata`（`ENCRYPTED_PDF`）に `output` は無い |

| ツール | この Part の成功の `output` |
| --- | --- |
| `create_text_pdf` | `2.0` と `{ pdfua: 2 }`（B2-1）。`1.7` と `{ pdfua: 1 }`（`b2-5-ua1.pdf`）。`1.7` と `{}`（`b2-3-v17.pdf`、`b2-7-winansi.pdf`） |
| `create_markdown_pdf` | `2.0` と `{ pdfua: 2 }`。`1.7` と `{ pdfua: 1 }`（`b2-6-lists.pdf`） |
| `create_table_pdf` | `2.0` と `{ pdfua: 2 }` |
| `merge_pdfs` | `2.0` と `{}`（`b2-3-mix-20.pdf`） |
| `extract_pages` | `1.6` と `{}`（`b2-10-p1500-1510.pdf`） |
| `add_annotation` | `2.0` と `{ pdfua: 2 }`（`b2-8-annot.pdf`）。`1.6` と `{}`（`b2-12-annot.pdf`） |
| `tag_form_fields` | `2.0` と `{ pdfua: 2 }`（`b2-8-form-tagged.pdf`） |
| `ensure_tagged` | `2.0` と `{ pdfua: 2 }` |
| `ensure_pdfa` | `2.0` と `{ pdfua: 2, pdfa: "4" }`、`{ pdfua: 2, pdfa: "4f" }`、フォームは `{ pdfa: "4" }` |

呼んでいない成功は `split_pdf`、`delete_pages`、`reorder_pages`、`add_bookmarks`、`stamp_page_numbers`、`add_watermark`、`fill_form`、`flatten_form`、`attach_file`、`rotate_pages`。`set_metadata` は B2-9（UC10）のエラーだけである。

## B2-3　想定と違う

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `merge_pdfs`。入力は `b2-3-v17.pdf`（`pdfVersion` `1.7`、タグ無し）と `b2-1-text.pdf`（`2.0`、`declares.pdfua` `2`）。1 回目は `pdfVersion` 無し。2 回目は `"1.7"`。3 回目は `"2.0"`、出力 `b2-3-mix-20.pdf`。読み戻しは `get_metadata` | 0.28.0。1.7 と 2.0 が混ざるとき、`pdfVersion` が無ければ `INVALID_ARGUMENT`。各入力の版を名指しする。`next_actions` は `retry_with_pdf_version`、例は `pdfVersion` `"2.0"`。`"1.7"` に 2.0 の入力があると拒否する。版は下げない。`"2.0"` は変換し、最初の入力の Info を XMP へ移す。`output` はファイルから読む | 拒否の 2 件は `code` `INVALID_ARGUMENT`、`retryable` `true`。`output` は無い。ファイルも無い。`pdfVersion` 無しの `error` は、`b2-3-v17.pdf` が PDF 1.7、`b2-1-text.pdf` が PDF 2.0、と書く。`hint` は `Pass pdfVersion: "2.0"`。`next_actions[0].action` は `retry_with_pdf_version`、`example.pdfVersion` は `"2.0"`。`"1.7"` の `error` は `pdfVersion "1.7" was requested, but PDF 2.0 inputs are present`。`hint` は `"2.0"` か、1.x だけを結合する、と書く。`"2.0"` は `pageCount` `2`、`bytes` `14253`、`output` は `{ pdfVersion: "2.0", declares: {} }`。warning は、構造を運ばないので XMP の `pdfuaid` / `pdfaid` を落とした、と書く。別の warning は `converted to PDF 2.0 as requested (inputs were 1.7, 2.0). The Info entries Title, Author, Producer were moved to XMP` |

違うところ。入力 `b2-3-v17.pdf` の `get_metadata` は `producer` `@shuji-bonji/pdf-writer-mcp/0.31.1`、`metadataSources.producer` `info`、`creator` `null`、`xmpMetadata.status` `absent`。結合後は `title` `B2-3 v17` と `author` `Eval` の `metadataSources` が `xmp`。`producer` は `null`、`metadataSources.producer` も `null`。同じ文字列は `creator` にあり、`metadataSources.creator` は `xmp`。`creationDate` と `modificationDate` は `D:` のまま、`metadataSources` は `info`。`metadataConflicts` は `[]`。所見は G-37。

## B2-4　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `ensure_tagged`。1 件目はタグの無い PDF 2.0（`b2-4-plain20.pdf`、`declares` `{}`）、`title` `B2-4 タグ無し`、`lang` `ja`、出力 `b2-4-tagged.pdf`。2 件目はすでに `declares.pdfua` `2` の `b2-1-text.pdf`、出力 `b2-4-already-ua2.pdf`。どちらも `validate_conformance` `flavour` `pdfua-2` | 0.25.0（#17）は PDF 2.0 を `INVALID_ARGUMENT` で拒み、ファイルを書かない。0.27.0 はそれを置き換え、PDF 2.0 には PDF/UA-2 を宣言する。版は変えない。0.24.0（#11、F-20）。`addedRequirements` は入力に無かったもの、`replacedRequirements` は値が違って書き換えたもの。同じ値は列挙しない。`requirementsChanged`。すでに宣言がある入力は、足したものが空でもファイルは書く | 1 件目は `output.pdfVersion` `2.0`、`declares.pdfua` `2`。`wasTagged` `false`、`createdStructure` `true`、`wrappedPages` `1`。`addedRequirements` は `StructTreeRoot(Document > P)`、`MarkInfo/Marked`、`Lang`、`ViewerPreferences/DisplayDocTitle`。`replacedRequirements` は `XMP(pdfuaid:part, dc:title)` の 1 件。`requirementsChanged` `true`。`bytes` `11540`。2 件目は `wasTagged` `true`、`createdStructure` `false`、`wrappedPages` `0`、`addedRequirements` `[]`、`replacedRequirements` `[]`、`requirementsChanged` `false`、`declares.pdfua` `2`。`bytes` `16541`。F-20 は直っていた。0.25.0 の拒否は、この版では起きていない。veraPDF はどちらも `compliant` `true`、`checkedRules` `1728`、`passedRules` `1728`、`failedRules` `0` |

2 件目の warning は 1 件で、`This file now CLAIMS PDF/UA-2 (pdfuaid:part=2, rev=2024), but conformance was NOT checked here` で始まる。何も足していない。G-11 と同じ（こちらは PDF/UA-2）。ファイルの差は更新時刻の 3 バイトで、`bytes` は入力と同じ 16541。1 件目には、構造が無かったので各ページを 1 つの `P` で包んだ、という warning が先に付く。

## B2-5　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `ensure_pdfa`。PDF/UA-1（`b2-5-ua1.pdf`、`declares.pdfua` `1`、`pdfVersion` `1.7`）に `pdfa-4` と `pdfa-4f`。PDF/UA-2（`b2-1-text.pdf`）に `pdfa-4`、`pdfa-4f`、対照として `pdfa-3b`。宣言できたファイルにもう一度同じ flavour。採点は書いた宣言の flavour | 0.24.0（#11、F-31）。`wasDeclared` は無く、`previousDeclaration` は `{ part, conformance }` または `null`。`conformance` が無いときは `null`。0.24.0（#9、F-19）。PDF/UA の入力への `pdfa-4` / `pdfa-4f` は `INVALID_ARGUMENT`。`next_actions` の `example.flavour` は `pdfa-3b`。0.27.0 は PDF/UA-2 への `pdfa-4` / `pdfa-4f` を受け、`pdfa-3b` を拒む。`next_actions` の例は `pdfa-4`。CHANGELOG が測った通過は `pdfa-4` の 109/109 と `pdfua-2` の 1728/1728 | `wasDeclared` はどの応答にも無い。UA-1 への `pdfa-4` と `pdfa-4f` は `code` `INVALID_ARGUMENT`、`retryable` `true`。`error` は PDF 1.7 と PDF/UA-1 を名指し、ヘッダが PDF 2.0 になる、と書く。`next_actions[0].action` は `retry_with_flavour`、`example.flavour` は `pdfa-3b`。ファイルは無い。F-19 は直っていた。F-31 は直っていた。UA-2 への `pdfa-3b` は `INVALID_ARGUMENT`。`error` は PDF 2.0 と PDF/UA-2、`pdfa-3b` は `%PDF-1.n` が要る、と書く。`example.flavour` は `pdfa-4`。UA-2 への初回 `pdfa-4` は `previousDeclaration` `null`、`output.declares` は `{ pdfua: 2, pdfa: "4" }`、`bytes` `17728`。`pdfa-4f` は `previousDeclaration` `null`、`declares.pdfa` `"4f"`、`bytes` `17777`。2 回目の `pdfa-4` は `previousDeclaration` `{ part: 4, conformance: null }`。2 回目の `pdfa-4f` は `{ part: 4, conformance: "F" }` |

veraPDF。初回と 2 回目の `pdfa-4` は `compliant` `true`、`checkedRules` `109`、`passedRules` `109`、`failedRules` `0`。同じファイルの `pdfua-2` は `compliant` `true`、1728/1728。`pdfa-4f` は初回も 2 回目も `compliant` `false`、`checkedRules` `109`、`passedRules` `108`、`failedRules` `1`。`violations[0].ruleId` は `ISO 19005-4:2020 6.9-5`、`clause` `6.9`、`description` は PDF/A-4f のファイルはカタログの name 辞書に `EmbeddedFiles` が要る、と書く。`detail` は `1 failed check(s)`。初回の `pdfua-2` は 1728/1728 で `compliant` `true`。添付は渡していない。`declarationRisks` はこの 4 件の応答に無い。所見は G-39。

2 回目の `addedRequirements` は、`pdfa-4` が `XMP pdfaid (part 4, rev 2020)` と `removed the Info dictionary (PDF/A-4 6.1.3-4)`。`pdfa-4f` は `XMP pdfaid (part 4, conformance F, rev 2020)` と同じ Info の行。出力インテントは列に無く、warning は `The document already declares a GTS_PDFA1 output intent; it was left unchanged.` 初回とのバイト差は更新時刻の 3 バイト。所見は G-40。

## B2-6　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `create_markdown_pdf`、`tagged` `true`、`lang` `ja`、`fontPath` あり、`pdfVersion` 無し。入れ子の箇条書きと番号付きリスト。出力 `b2-6-lists.pdf`。読み戻しは `extract_structured_text`（`include_bbox` `true`）。構造の役割は `inspect_tags` | 0.25.0（#12、F-14）。`tagged: true` の各項目は `LI > (Lbl, LBody)`。記号と番号は `Lbl`、本文は `LBody`。入れ子は親項目の `LBody` の中の別のリスト。各 `L` は `ListNumbering`（番号は `Decimal`、箇条書きは `Disc`） | `output` は `pdfVersion` `1.7`、`declares.pdfua` `1`、`bytes` `19289`。`inspect_tags` は `Lbl` `7`、`LBody` `7`、`LI` `7`、`L` `4`。各項目は `LI` の下に `Lbl` と `LBody`。入れ子の `L` は親の `LBody` の子。`extract_structured_text` は `LBody` を返さない。`label` が `•`、`1.`、`2.` で、`text` は記号を含まない項目の文。親の `text` は子を含まない。F-14 は直っていた。`ListNumbering` はどちらの応答にも無い。深さ、矩形、本文の対応は B1-7 |

## B2-7　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `create_text_pdf`。`fontPath` 無し。`PDF_WRITER_FONT` は届いていない。欧文は `Café naïve — €10 • “Zürich”.`、`tagged` `false`、出力 `b2-7-winansi.pdf`。日本語は `日本語の見本です追加分。`。混在は `Café • 日本 ł`。拒否のあと fontPath は付けていない | 0.25.1（#19）。箇条書きの記号 U+2022 は `"` ではなく WinAnsi の bullet。0.26.0（#22）。標準フォントは WinAnsiEncoding の文字を受ける。U+0100 以上で WinAnsi の符号が無い文字だけ `FONT_REQUIRED`。`error` は `"日" (U+65E5)` の形で、先頭 10 字と `and N more`。`detail.characters` は `U+XXXX`、重複なし、出現順、最大 1000。`detail.count` は総数。`retryable` `true`。`next_actions[0].action` は `retry_with_fontPath`。`ł` はフォントが要る | 欧文は `bytes` `946`、`font` `Helvetica`、`output` は `pdfVersion` `1.7`、`declares` `{}`。`read_text` の 1 ページは `B2-7 WinAnsi` と `Café naïve — €10 • “Zürich”.`。記号は `•`。日本語は `code` `FONT_REQUIRED`、`retryable` `true`。`error` は `"日" (U+65E5)` から `"分" (U+5206)` まで 10 字と `and 1 more`。`detail.characters` は 11 件で、11 件目は `U+3002`。`detail.count` `11`。重複の「本」は 1 回。`next_actions[0].action` は `retry_with_fontPath`、`example.fontPath` は `/path/to/NotoSansJP-Regular.otf`。混在の `error` は `"日" (U+65E5)`、`"本" (U+672C)`、`"ł" (U+0142)`。`detail.characters` は `U+65E5`、`U+672C`、`U+0142`、`count` `3`。`é` と `•` は拒否の列に無い。どちらのエラーにも `output` は無く、ファイルも無い |

## B2-8　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| PDF/UA-2 の `b2-1-text.pdf` に `add_annotation`。`page` `1`、`type` `text`、`rect` は 72,72,180,120。`alt` `注記の代替テキスト`。`contents` は渡していない。出力 `b2-8-annot.pdf`。フォームは `form-basic.pdf` を `ensure_pdfa` `pdfa-4`（`b2-8-form-pdfa4.pdf`）、`ensure_tagged`（`b2-8-form-ua2.pdf`）、`tag_form_fields`（`labels` 無し、`b2-8-form-tagged.pdf`）。採点は `pdfua-2` と、フォームの `pdfa-4`。元の `form-basic.pdf` は書いていない | 0.28.1（#31）。PDF/UA-2 では `alt` だけでも注釈の `/Contents` に書く。`contents` が `alt` と違うときは `INVALID_ARGUMENT`。0.28.1（#32）。`tag_form_fields` は、新しく結んだ Widget に `/Contents` を書く。順は `labels`、既存の `/TU`、フィールド名。CHANGELOG が通した採点は、埋め込みフォントのテキスト欄。0.28.0。PDF/UA-2 では足した構造要素に `/NS` が無い、と `warnings` が書く | 注釈は `bytes` `17388`、`output.declares.pdfua` `2`。warning は、足した `Annot` に `/NS` が無く PDF 1.7 の名前空間に入る、と書く。`inspect_annotations` は `totalAnnotations` `1`、`subtype` `Text`、`contents` `注記の代替テキスト`、`rect` `[72, 72, 180, 120]`、`hasAppearance` `true`。`pdfua-2` は `compliant` `true`、1728/1728、`failedRules` `0`。`tag_form_fields` は `taggedWidgets` `5`、`skippedWidgets` `0`、`bytes` `12519`、`declares.pdfua` `2`。フィールドは `user.name`、`agree`、`plan`、`color` の 4。warning は、4 フィールドに label が無くフィールド名を `/TU` にした、と名指しする。もう 1 件は `Form` に `/NS` が無い、と書く。`inspect_annotations` の 5 件は `subtype` `Widget`、`contents` は `user.name`、`agree`、`plan`、`color`、`color`。`inspect_tags` は `Form` `5`、`totalElements` `7` |

採点。`tag_form_fields` の前の `b2-8-form-ua2.pdf` は `pdfua-2` が `compliant` `false`、`failedRules` `2`。`ruleId` は `ISO 14289-2:2024 8.4.5.5.1-1`（フォント）と `ISO 14289-2:2024 8.9.3.3-1`（ページの `Tabs`）。後の `b2-8-form-tagged.pdf` は `failedRules` `1`。残るのは `8.4.5.5.1-1`。`8.10.2.3-1` は違反の列に無い。`8.9.3.3-1` も無い。フォントは Helvetica で、CHANGELOG が通した埋め込みフォントの欄ではない。`b2-8-form-pdfa4.pdf` の `declarationRisks[0].code` は `FONT_NOT_EMBEDDED`、`affected` は `Helvetica (Type1)`、`measuredRuleId` は `ISO 19005-4:2020 6.2.10.4.1-1`。veraPDF の `pdfa-4` は `compliant` `false`、`checkedRules` `109`、`passedRules` `107`、`failedRules` `2`。1 件目はその ruleId。2 件目は `ISO 19005-4:2020 6.3.3-2`、`detail` `3 failed check(s)`。`declarationRisks` にこの ruleId は無い。所見は G-41。

`ensure_tagged` の入力 `b2-8-form-pdfa4.pdf` は `output.declares` `{ pdfa: "4" }`。出力 `b2-8-form-ua2.pdf` は `{ pdfua: 2 }` だけ。`identify_conformance` は `pdfA` `null`、`pdfUa.part` `"2"`。warning は pdfaid を落とした、とは書いていない。所見は G-38。

## B2-9　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 呼び出していない。UC10（`reports/2026-12/UC10.md` の `set_metadata`）を引く。官報 `gazette-or-gov.pdf`。`title` `UC10 metadata probe`。`outputPath` は `out/2026-12/uc10-gazette-metadata.pdf`。`allowBreakingSignatures` は渡していない | 0.24.0（#10、F-21）。暗号化され、署名もある入力は `SIGNED_PDF` ではなく `ENCRYPTED_PDF`。`detail.keyDerived`。案内は `hint`。指示書は 1 回目の `code` と `next_actions`、案内に従った 2 回目 | UC10 の実文。`code` `ENCRYPTED_PDF`、`retryable` `false`、`detail.keyDerived` `true`。`error` は trailer の `/Encrypt`、空の利用者パスワードで開くこと、書き戻すときに再暗号化できないことを分ける。`hint` は `qpdf --decrypt` を作業場の外の例として書き、reader と verify は読める、と書く。応答に `next_actions` は無い。出力ファイルは無い。qpdf は実行していない。2 回目は、案内が `next_actions` では無かったので呼んでいない。F-21 は直っていた。残るのは G-27。この Part では行を足していない |

## B2-10　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `extract_pages`。Issue 7。`pages` `"1500-1510"`。出力 `b2-10-p1500-1510.pdf`。読み戻しは `inspect_annotations`、`json`。本文は書いていない | 0.30.0（#34）。数ページの取り出しは、届くページだけをコピーする。名前付き宛先は出力のページを指すものだけ残し、`warnings` が件数を書く。0.31.0（#38）。出力に無い名前を指すリンクは、注釈と矩形を残し、`/Dest` または GoTo の `/A` を外す。`warnings` が件数を書く。Issue 7 の `"1500-1510"` は 41、と CHANGELOG は書く。0.31.1（#39）は全ページのコピーがメモリを使い切る件で、この数ページの呼び出しとは別 | `pageCount` `11`、`bytes` `353019`、`output` は `pdfVersion` `1.6`、`declares` `{}`。入力は 56107163 バイト。warning は `Kept 9 of 10396 named destinations`。次は `Removed the destination of 41 link annotation(s)`。ほかに落としたと書いたのは `/AcroForm`、`/Outlines`、`/PageLabels`、`/OpenAction`、`/PageLayout`、`/PageMode`。所要時間のフィールドは無い。`inspect_annotations` は `totalAnnotations` `48`、`bySubtype.Link` `48`。`byPage` は `"1"` `12`、`"2"` から `"6"` は `0`、`"7"` `9`、`"8"` `5`、`"9"` `10`、`"10"` `6`、`"11"` `6`。各注釈のキーは `subtype`、`page`、`rect`、`contents`、`author`、`modificationDate`、`hasAppearance`。宛先のフィールドは無い。41 件が宛先を失ったことは、writer の warning の件数である |

## B2-11　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 接続中の pdf-writer-mcp 0.31.1 のツール説明。`attach_file` と `ensure_pdfa` は `search_tool` が返した `description`。対照は `src/tools/definitions.ts` の `電子帳簿` | 0.23.2（F-33）。説明は PDF/A や添付を電子帳簿保存法の要件と結びつけない。`ensure_pdfa` は CSV / JSON の同梱を法令の型と呼ばない。`attach_file` は、法令が求めるものを書く | 接続中の `attach_file` の説明は、PDF/A-3 と PDF/A-4f が添付を許す、と書いたあと、`Neither PDF/A nor attachments is a requirement of Japan's Electronic Bookkeeping Act (電子帳簿保存法)` と書く。続ける文は、電子取引の規則（施行規則第4条第1項）がタイムスタンプ、訂正を記録するか防ぐシステム、または内部規則を求める、という内容。`ensure_pdfa` の説明に法令の名は無い。添付がある文書は `pdfa-4f`、ただの `pdfa-4` は添付のそれぞれが PDF/A であることが要る、と書く。`definitions.ts` で `電子帳簿` があるのは `attach_file` のこの文だけ。F-33 は直っていた |

## B2-12　再現した

1 回目の見出しは「想定どおり」で、実際の欄は要素の数から「再現していない」と書いた。その測定は表に残してある。取り直しでは、`/StructTreeRoot` が指す `/ParentTree` の形が指示書の再現条件に当てはまる。`add_annotation` は呼び直していない。CHANGELOG の Fixed（`INTERNAL_ERROR` が無く、ファイルが書けた）は 1 回目の応答のままである。直しはしていない。

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 1 回目。`add_annotation` を 1 回。Issue 4.2。`page` `1`、`type` `text`、`rect` は 72,72,144,120。`contents` と `alt` は `B2-12 probe`。出力 `out/2026-12/b2/b2-12-annot.pdf`。前後は `inspect_tags` と `extract_structured_text`（`json`、`pages` 無し）。取り直しは、同じ入力とこの出力に `inspect_structure` と `locate_objects`（`json`）。オブジェクト番号は `inspect_structure` の `StructTreeRoot` が `ref(68591)` だったので、まず 68591。`/ParentTree` の番号は reader の応答に無かったので、`qpdf --show-object=68591` のあと 68593（入力）と 290182（出力）。採点は両方に `validate_conformance`、`flavour` `pdfua-1`、`engine` `auto`、`json`。本文は書いていない | 0.31.0（#41）の Fixed。同じ文書への `add_annotation` は `INTERNAL_ERROR` `Maximum call stack size exceeded` を返さず、ファイルを書く。CHANGELOG の測定は 68854367 バイト、19.7 秒。指示書（取り直し）の再現は、`/StructTreeRoot` が指す `/ParentTree` のオブジェクトを比べる。入力は `/Kids` に子が 12 個。出力が `/Nums` に 1 項目だけの形なら再現。`inspect_tags` と `extract_structured_text` の要素の数では測れない。1 回目に書いた想定は、その要素数が減ること、だった | 1 回目（要素の数）。`INTERNAL_ERROR` は無い。`pageCount` `3547`、`bytes` `68854474`、`output` は `pdfVersion` `1.6`、`declares` `{}`。`warnings` は応答に無い。前の `inspect_tags` は `totalElements` `202559`、`maxDepth` `13`、`roleCounts` の合計 `202559`。`Annot` は無い。`truncation` の `rootTag.children[0].children` は `total` `10`。`extract_structured_text` の `truncation.total` は `70030`（`returned` `1`）。後は `totalElements` `202560`、`maxDepth` `13`、合計 `202560`。増えた役割は `Annot` `1`。他の `roleCounts` は前と同じ。子の `total` は `11`。`extract_structured_text` の `truncation.total` は `70031`。減っていない。この数で「再現していない」と書いた。所要時間のフィールドは無い。取り直し。`inspect_structure` は両方とも `catalog` の `StructTreeRoot` が `type` `ref`、`value` `ref(68591)`。`/ParentTree`、`/Kids`、`/Nums` は応答に無い。`locate_objects` の 68591 は両方 `found` `true`、`type` `StructTreeRoot`、`locations` `[]`。reason は `StructTreeRoot is a document-level object and is not drawn anywhere`。辞書の中身は無い。`qpdf --show-object=68591` の入力は `<< /K 68592 0 R /ParentTree 68593 0 R /ParentTreeNextKey 13326 /RoleMap 68594 0 R /Type /StructTreeRoot >>`。出力は `<< /K 68592 0 R /ParentTree 290182 0 R /ParentTreeNextKey 13327 /RoleMap 68594 0 R /Type /StructTreeRoot >>`。`/K` と `/RoleMap` の参照は同じ。`locate_objects` の 68593 と 290182 は両方 `found` `true`、`type` `null`、`subtype` `null`、`locations` `[]`。reason は `No page references this object, so it has no place on any page.`。`/Kids` も `/Nums` も無い。`qpdf --show-object=68593` は `<< /Kids [ 68595 0 R 68596 0 R 68597 0 R 68598 0 R 68599 0 R 68600 0 R 68601 0 R 68602 0 R 68603 0 R 68604 0 R 68605 0 R 68606 0 R ] >>`。子は 12 個。`qpdf --show-object=290182` は `<< /Nums [ 13326 290180 0 R ] >>`。項目は 1。再現した。所見は G-42 |

採点。`validate_conformance` の `flavour` `pdfua-1`、`engine` `auto`。両方 `engine` `verapdf`、`authoritativeValidation.performed` `true`、`validator` `verapdf`、`path` `/opt/homebrew/bin/verapdf`、`version` `1.30.0`。`violationsTruncated` は `null`。入力は `compliant` `false`、`checkedRules` `106`、`passedRules` `83`、`failedRules` `23`、`scope.objects` `290178`、`scope.sections` `3`、`chainStop.kind` `complete`。出力は `compliant` `false`、`checkedRules` `106`、`passedRules` `84`、`failedRules` `22`、`scope.objects` `290185`、`scope.sections` `1`、`chainStop.kind` `complete`。落ちた `ruleId` の `description` に `ParentTree` は、入力の 23 件にも出力の 22 件にも無い。応答が名指しした veraPDF の PDF/UA-1 プロファイル（`cli-1.30.0.jar` の `org/verapdf/pdfa/validation/PDFUA-1.xml`、106 規則）にも、`ParentTree` という文字列は無い。近い規則は `ISO 14289-1:2014 7.1-12`（構造要素辞書の `/P`。description は ISO 32000-1:2008, 14.7.2, Table 355）と `7.1-11`（カタログの `StructTreeRoot`）。どちらも両方の `violations` に無い。件数だけが大きく動いたのは `7.1-3`（description は `Content shall be marked as Artifact or tagged as real content`）。`detail` は入力 `26956 failed check(s)`、出力 `729112 failed check(s)`。この description は親ツリーとは書いていない。入力にだけあるのは `7.1-1`（`4425 failed check(s)`）と `7.1-2`（`4425 failed check(s)`）。出力にだけあるのは `7.2-24`（`1 failed check(s)`。description は注釈の `Contents` の自然言語）。`compliant` `true` ではない。

## 20 MiB を超えた出力

| パス | 大きさ |
| --- | --- |
| `out/2026-12/b2/b2-12-annot.pdf` | 68854474 バイト |

ほかの `out/2026-12/b2/` の PDF は、最大が `b2-10-p1500-1510.pdf` の 353019 バイトである。

## B3 pdf-verify-mcp 0.35.1

呼ぶ前に `mcp/pdf-verify-mcp/CHANGELOG.md` の 0.33.0、0.34.0、0.35.0、0.35.1 を読んだ。0.35.1 は依存の更新で、ツールとスキーマと判定は変わらない、と書く。想定の欄はその 4 版のフィールド名である。エラーのホスト側の前置きは `Failed to call <ツール名>:` で、その後ろがサーバーの JSON である。知らないキーだけは JSON にならない。

7 ツールは `verify_signatures`、`verify_integrity`、`evaluate_policy`、`validate_conformance`、`validate_clauses`、`identify_conformance`、`detect_pades_level`。`response_format` は `json`。パスワードは渡していない。

## B3-1　想定と違う

語彙の部分は一致した。無いパスは `DOC_NOT_FOUND`、空と PDF でないファイルは `INVALID_PDF`、`detail.legacyCode` と `message` と `suggestion` は無い。知らないキーはサーバーに届かない（F-12 と同じ）。違うのは `truncated.pdf` で、7 ツールが一つの `code` に揃わない。5 ツールは成功の JSON で、「署名が無い」「XMP が無い」側の値を返す。所見は G-43。

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 無いパス。`fixtures/generated/2026-12/b1/does-not-exist.pdf`。7 ツール。`validate_conformance` は `flavour` `pdfa-2b`、`engine` `auto`。`evaluate_policy` は `profile` `general` | 0.33.0（#37、#48）。`FILE_NOT_FOUND` は `DOC_NOT_FOUND`。本体は `error`、`code`、`retryable`、任意の `hint`、`detail`。`retryable` は必ずある。0.34.0。`message`、`suggestion`、`detail.legacyCode` は無い。`detail` は言うことがあるときだけ | 7 ツールとも同じ。`code` `DOC_NOT_FOUND`、`retryable` `false`、`error` は `File not found:` にこのパス。`hint` は `Check that the file exists and the path is correct`。`detail` は無い。`message`、`suggestion`、`legacyCode`、`next_actions` は無い |
| `empty.pdf`（0 バイト）と `not-a-pdf.pdf`（18 バイト）。同じ 7 ツール、同じ追加引数 | 0.33.0。`PARSE_FAILED` は `INVALID_PDF`。ファイルについての発見で、サーバー障害ではない。`hint` は変えない。0.34.0。`detail.legacyCode` は無い。0 バイトと、ヘッダの無い短いファイルを、CHANGELOG は別の `code` として名指ししていない | 14 呼び出しとも同じ。`code` `INVALID_PDF`、`retryable` `false`。`error` は `Failed to parse PDF: no %PDF- header found (§7.5.2) (at byte 0)`。`hint` は、文中の構造上の節を満たさないので書けたとおりには読めない。ファイルについての発見で、サーバの失敗ではない、と書く。`detail` は無い。`legacyCode` は無い |
| 知らないキー。`notAParameter` `probe` を、`empty.pdf` への 7 ツールに足した。スキーマは `additionalProperties` `false` | 0.33.0 と 0.34.0 は、知らないプロパティ名を書いていない。`INVALID_ARGUMENT` は `MISSING_PATH`、`RELATIVE_PATH`、`NOT_A_FILE`、`INVALID_FLAVOUR` で、古い名は `detail.reason`。指示書 B5 は、知らない引数を MCP SDK が先に `Input validation error:` で返す、と書く（F-12。決めたとおり） | 7 ツールともサーバーの JSON は無い。文字列は `Input validation error: Invalid arguments for tool <ツール名>: Unrecognized key: "notAParameter"`。`code`、`retryable`、`detail`、`legacyCode`、`next_actions` は無い。この文字列のあと、キーを外して送り直してはいない。空ファイルへの正しい呼び出しは、その前に済ませてある。F-12 と同じ |
| `truncated.pdf`（200 バイト。`scan-no-text-layer.pdf` の先頭）。同じ 7 ツール | 0.33.0 は、解析エラーのときの `code` が `INVALID_PDF` であることまで書く。先頭が残った 200 バイトを 7 ツールがすべて `INVALID_PDF` にする、とは書いていない。0.34.0。エラーなら `detail.legacyCode` は無い。reader の G-32 と同じファイルで、成功が「無い」と出るかは、この CHANGELOG からは想定が書けない | 下の表。エラー 2 件に `legacyCode` は無い。`INTERNAL_ERROR` は無い。成功 5 件は `code` を返さない |

`truncated.pdf` の 7 ツール。`scope` を返した 5 件は同じで、`recovered` `true`、`reconstructed` `true`、`chainStop.kind` `unreadable`、`refusal` は `no startxref keyword found (§7.5.5) (at byte 200)`、`sections` `0`、`objects` `3`、`encrypted` `false`、`authenticated` `true`。

| ツール | 実際 |
| --- | --- |
| `verify_signatures` | 成功。`signatures` `[]`。`signaturesTruncated` `null`。`note` は無い |
| `verify_integrity` | 成功。`signatureCount` `0`、`documentTimestampCount` `0`、`revisionCount` `0`、`revisions` `null`、`revisionChain.status` `unwalkable`、`missing` は `oldest` と `newest`。`notes[0]` は `Document contains no signatures; integrity analysis is structural only.` |
| `evaluate_policy` | 成功。`verdict` `use_with_caution`。`firedRules[0].ruleId` `POL-CAUTION-UNSIGNED`。`reason` は `No signatures: authenticity has no technical backing (verify provenance by other means)`。`facts.signatureCount` `0`、`facts.signatures` `[]`、`facts.documentTimestampCount` `0`。`facts.note` は無い。advisory は、2 オブジェクトを歩き、相互参照表が名指す 1 件は読めず、件数は下限、と書く。`facts.content.objectsRead` `2`、`unreadableObjects` `1` |
| `validate_conformance` | `code` `VERAPDF_NO_RESULT`、`retryable` `false`。`error` は `veraPDF report contains no validation result`。`hint` は、検証器は走ったが `validationResult` が無い。暗号化なら `ENCRYPTED_PDF` を期待する。`INTERNAL_ERROR` や pass にしない、と書く。このファイルの他ツールの `scope.encrypted` は `false`。`detail` は無い |
| `validate_clauses` | `code` `INVALID_PDF`、`retryable` `false`。`error` は `Failed to parse PDF: unexpected end of input in object position (at byte 200)`。`hint` は空ファイルと同じ文。`detail` は無い |
| `identify_conformance` | 成功。`hasXmp` `false`、`pdfA` `null`、`pdfUa` `null`、`pdfVersion` `1.4`、`xmpNamespaces` `[]`。`notes` に `No XMP metadata stream found in the document catalog.` |
| `detect_pades_level` | 成功。`levels` `[]`、`levelsTruncated` `null` |

reader の G-32 は、同じ `truncated.pdf` で 9 ツールが `INVALID_PDF`、8 ツールが成功の JSON だった。成功側の例は `inspect_tags` の `isTagged` `false` と、`extract_tables` の `note` `Document is not tagged`。verify の成功 5 件は、`signatures` `[]`、`POL-CAUTION-UNSIGNED`、`hasXmp` `false` で、「無い」側の値である。`scope.chainStop.kind` は `unreadable`。

## B3-2　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `fixtures/incoming/contract-like-signed.pdf`。`evaluate_policy` は `profile` `general`。`verify_integrity`。どちらも `json`。`trust_anchors` は渡していない | 0.35.0（#34、F-17）。`signatureCount` は `/Type /DocTimeStamp` 以外の署名辞書。文書タイムスタンプは `documentTimestampCount`。`verify_integrity` と `evaluate_policy` の `facts` の両方。署名 1 本と文書タイムスタンプ 1 本は、両方とも `signatureCount` `1`、`documentTimestampCount` `1`。以前は `verify_integrity` が `2`、`evaluate_policy` が `1` だった | 両方 `signatureCount` `1`、`documentTimestampCount` `1`。`evaluate_policy` の `facts.signatures` は 2 件。`Sig1` は `isDocumentTimestamp` `false`、`verdict` `valid`。`Timestamp-938ea022-8782-4761-b0a2-a5ba44d069e4` は `isDocumentTimestamp` `true`、`verdict` `valid`。`verdict`（ポリシー）は `use_with_caution`。`firedRules` の `ruleId` は `POL-CAUTION-TRUST-NOT-EVALUATED` と `POL-CAUTION-REVOCATION-UNKNOWN`。`verify_integrity` の `incrementalUpdateCount` `3`、`revisionCount` `4`、`revisionChain.status` `complete`。F-17 は直っていた |

`lastSignatureCoversFile` は両方 `false`。`signaturesWithLaterChanges` には `Sig1`（`bytesAfterSignedRange` `17188`）と、文書タイムスタンプのフィールド名（`2983`）がある。この配列は `signatureCount` とは別のフィールドである。

## B3-3　想定と違う

署名・XMP の pdfaid・タグについて、CHANGELOG が名指ししたフィールドは「読めなかった」側に揃った。元の `batch-ua-report.pdf` は、同じツールが「署名が無い」「pdfaid が無い」を、読んだあとの値で返す。違うのは 2 点。PDF/UA の `engine` `auto` は `authoritativeValidation.performed` `true` のまま `engine` が `native` である（G-44）。`evaluate_policy` の `facts.content` の多くは `0` で、`facts.signatures` は `null` である（G-45）。`verify_integrity` は、この項目の 3 ツールに入っていないので呼んでいない。0.35.0 が同じ段落で書く `verify_integrity` の `signatureCount` `null` は、ここでは未測定。

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 鍵を導けない `fixtures/incoming/enc-aes256-userpw.pdf`。利用者パスワードは渡していない。対照は `fixtures/incoming/batch-ua-report.pdf`（タグ付き、署名なし）。`verify_signatures`。`evaluate_policy` は `profile` `general` と `contract`。`validate_conformance` は `flavour` `pdfa-2b` と `pdfua-1`、それぞれ `engine` `auto` と `native`。flavour を二つにしたのは、0.35.0 が PDF/A と PDF/UA を分けて書き、利用者が XMP とタグをフィールド名で聞くため | 0.35.0（#31、F-02、F-03）。パスワード無し。PDF/A の `validate_conformance` は、エンジンにかかわらず `code` `ENCRYPTED_PDF`、`retryable` `true`。`next_actions` は `action` `validate_conformance`、`example` に `file_path` と `password`。0.34.0 は veraPDF が無いとき「XMP に pdfaid が無い」「OutputIntent が無い」を違反にしていた。PDF/UA は変えない（構造の規則は未検査）。`verify_signatures` は `signatures` `null` と `note`。`[]` は、探して署名が無かった、という意味（ツール説明の v0.35.0）。`evaluate_policy` は `facts.signatures`、`facts.signatureCount`、`facts.documentTimestampCount` が `null`、`facts.note` がある。`POL-CAUTION-UNSIGNED` と `POL-REVIEW-UNSIGNED-REQUIRED` は発火しない。`POL-REVIEW-SIGNATURES-NOT-READ`（`human_review_required`）が発火し、`verdict` は `use_with_caution` から `human_review_required` へ動く | 下にファイルを並べる。PDF/A の 2 エンジンは一致した。署名の 3 フィールドと 2 つの unsigned 規則も一致した。F-02・F-03 は、そのフィールドについては直っていた。PDF/UA の未検査（`skippedRules`、`compliant` `null`、`violations` `[]`）も一致した。`authoritativeValidation.performed` と `facts.content` の `0` は違う |

暗号化側の `scope`（`verify_signatures`、`evaluate_policy` の両 profile、PDF/UA の両 engine）は同じ。`encrypted` `true`、`authenticated` `false`、`reconstructed` `false`、`chainStop.kind` `complete`、`sections` `1`、`objects` `37`。`refusal` は `password does not match /U or /O (§7.6.4.4 Algorithm 11/12; the empty user password was tried by default)`。元の文書の `scope` は `encrypted` `false`、`authenticated` `true`、`refusal` `null`、`objects` `36`、`chainStop.kind` `complete`。

署名。

| フィールド | 暗号化（鍵は導けない） | 元の `batch-ua-report.pdf` |
| --- | --- | --- |
| `verify_signatures` の `signatures` | `null`。`note` は、空の利用者パスワードから鍵が導けず署名欄を探せなかった。署名の無い文書ではない。`password` を渡せ、と書く。`signaturesTruncated` `null` | `[]`。`note` は無い。`signaturesTruncated` `null` |
| `evaluate_policy` の `facts.signatureCount` | `null`（`general` も `contract` も） | `0` |
| `facts.documentTimestampCount` | `null` | `0` |
| `facts.signatures` | `null` | `[]` |
| `facts.note` | 上の `verify_signatures` の `note` と同じ文 | フィールド自体が無い |
| `firedRules[0].ruleId` | `POL-REVIEW-SIGNATURES-NOT-READ`。`reason` は、暗号化で鍵が導けず、署名があるかも署名が持つかも unknown。`password` を渡せ、と書く | `general` は `POL-CAUTION-UNSIGNED`。`reason` は `No signatures:` で始まる。`contract` は `POL-REVIEW-UNSIGNED-REQUIRED`。`reason` は `the document has none` |
| `verdict` | `human_review_required` | `general` は `use_with_caution`。`contract` は `human_review_required` |

暗号化側の `firedRules` に `POL-CAUTION-UNSIGNED` と `POL-REVIEW-UNSIGNED-REQUIRED` は無い。

XMP。PDF/A は `flavour` `pdfa-2b`。

| フィールド | 暗号化 | 元の文書 |
| --- | --- | --- |
| `engine` `auto` | `code` `ENCRYPTED_PDF`、`retryable` `true`。`error` は、空の利用者パスワードから鍵が導けず、PDF/A の検証のために読めたオブジェクトが無い、と書く。`hint` は、`password` を渡せ。暗号化以外は判定できない。PDF/A は暗号化を禁じる（ISO 19005-1, 6.1.3）が、他の規則は未検査であり、pass ではない、と書く。`next_actions[0].action` `validate_conformance`。`example.file_path` はこのパス。`example.password` は `<user password>`。`compliant` も `violations` も無い。`xmp-declaration` は無い | `engine` `verapdf`。`authoritativeValidation.performed` `true`、`validator` `verapdf`、`version` `1.30.0`。`compliant` `false`、`checkedRules` `144`、`passedRules` `141`、`failedRules` `3`。`violations` の `ruleId` は `ISO 19005-2:2011 6.2.4.3-2`、`6.6.4-1`（description は PDF/A の識別拡張スキーマ）、`6.1.3-1`（trailer の `ID`）。読んだあとの違反である |
| `engine` `native` | `auto` と同じ `ENCRYPTED_PDF`。`next_actions` も同じ | `engine` `native`。`authoritativeValidation.performed` `false`、`reason` `native_engine_requested`。`compliant` `false`、`checkedRules` `13`、`passedRules` `10`、`failedRules` `3`。`violations` に `ruleId` `xmp-declaration`、`detail` `No pdfaid:part declaration in XMP metadata`。ほかは `file-id`（`Trailer /ID is missing`）と `output-intent`（`No OutputIntent with subtype GTS_PDFA1`） |

タグ。PDF/UA は `flavour` `pdfua-1`。違反の `ruleId` に、タグが無い、という文は両方のエンジンで出ていない。

| フィールド | 暗号化 | 元の文書 |
| --- | --- | --- |
| `engine` `auto` | 応答の `engine` は `native`。`authoritativeValidation.performed` `true`、`validator` `verapdf`、`path` `/opt/homebrew/bin/verapdf`、`version` `1.30.0`。`compliant` `null`、`checkedRules` `1`、`passedRules` `1`、`failedRules` `0`、`skippedRules` `11`、`violations` `[]`。notes は、空の利用者パスワードでは復号できず、構造に依存する規則は NOT checked（`checked: false`）。通ったことは適合の証拠ではない。native は ISO 14289 の 12 規則の部分集合。`Install veraPDF for authoritative validation`。`Validated by veraPDF` の文は無い。通過した 1 規則の `ruleId` は応答に無い | `engine` `verapdf`。`authoritativeValidation.performed` `true`、`version` `1.30.0`。`compliant` `true`、`checkedRules` `106`、`passedRules` `106`、`failedRules` `0`、`violations` `[]`。notes は veraPDF 1.30.0 が判定した、と書く。`skippedRules` は無い |
| `engine` `native` | `authoritativeValidation.performed` `false`、`reason` `native_engine_requested`、`detail` は `engine: "native" was requested, so veraPDF was not consulted.`。件数と `violations` と、未検査の notes は `auto` と同じ。`compliant` `null`、`skippedRules` `11` | `performed` `false`、`reason` `native_engine_requested`。`compliant` `null`、`checkedRules` `12`、`passedRules` `12`、`failedRules` `0`、`violations` `[]`。`skippedRules` は無い。notes は、部分集合は適合を証明しない、と書く |

`facts.content`（暗号化、両 profile で同じ）。`annotations` `0`、`embeddedFiles` `0`、`redactAnnotations` `0`、各 action の件数 `0`、`javaScriptBytes` `0`。`openAction` `null`、`documentAdditionalActions` `null`、`optionalContent` `null`。`objectsRead` `0`、`unreadableObjects` `36`。advisory は `Content inventory walked 0 objects; 36 named by the cross-reference table could not be read, so its counts are lower bounds`。`hasDss` `false`、`padesLevels` `[]`、`conformance` `null`。元の `general` は `openAction` `false`、`objectsRead` `35`、`unreadableObjects` `0`、`annotations` `0`。`0` と `null` が同じ `facts` に並ぶ。CHANGELOG は、鍵が導けないときの `facts.content` と `hasDss` と `padesLevels` を書いていない。

## B3-4　想定どおり

官報への `verify_integrity` は呼び直していない。`reports/2026-12/UC01.md` を引く。増分で足した辞書の `type` は、B3-2 で既に呼んだ `contract-like-signed.pdf` の `verify_integrity` に出ている。

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| UC01。官報 `gazette-or-gov.pdf` の `verify_integrity`（`json`）。リビジョン 2 の `changes`。オブジェクト 65 は増分で足した文書タイムスタンプ。オブジェクト 64 はウィジェット。`type` の列は、UC01 の `verify_integrity` の表（手順の結果のあとの 6 行）には無い。同じファイルの `locate_objects` がオブジェクト 65 の `type` を書いている | 0.35.0（#33、F-24）。`verify_integrity` は、長い `/Contents` のあとの `/Type` を読む。以前は署名辞書が `type` `null`、`changeClass` `unknown` になった。走査は文字列を飛ばし、辞書が閉じるまで読む（上限 1 MiB）。`/Filter`、`/ByteRange`、`/Contents` があり `/Type` が無い辞書は署名辞書として読む（ISO 32000-2 Table 255。`Type` は任意で、既定は `Sig`） | UC01 の `verify_integrity`。リビジョン 2 の `changeCount` `6`、`changesTruncated` `false`。オブジェクト 65 は `change` `added`、`changeClass` `signature`、`role` `document timestamp`。オブジェクト 64 は `added`、`changeClass` `form-fill`、`role` `form field widget`。この表に `type` 列は無い。UC01 の `locate_objects` はオブジェクト 65 の `type` `DocTimeStamp`、`locations` `[]`。署名後の表の括弧の `type` `DocTimeStamp` は、その `locate_objects` の値と並んでいる。F-24 の `changeClass` `unknown` は、官報については直っていた、と UC01 と G-02 が書いている |
| B3-2 の `verify_integrity`。`contract-like-signed.pdf`。増分のリビジョン 2 と 3 | 上と同じ。足された署名辞書と文書タイムスタンプ辞書の `type` が返る | リビジョン 2 のオブジェクト 27 は `change` `added`、`type` `Sig`、`subtype` `null`、`role` `signature dictionary`、`changeClass` `signature`。隣の 26 は `type` `Annot`、`subtype` `Widget`。リビジョン 3 のオブジェクト 36 は `added`、`type` `DocTimeStamp`、`subtype` `null`、`role` `document timestamp`、`changeClass` `signature`。`changesTruncated` は `false`。`type` `null` の追加もある。25（AcroForm）、30・31・32（stream）、34（DSS。`role` は `DSS / validation-related data`、`changeClass` `signature`）。0.35.0 が名指しするのは署名辞書の `/Type` で、27 と 36 は `null` ではない |

## B3-5　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `batch-*.pdf` のうち 4 本に `evaluate_policy`。`profile` `general`、`json`、`trust_anchors` 無し。順は `batch-gov.pdf`、`batch-plain-invoice.pdf`、`batch-tampered.pdf`、`batch-unsigned-contract.pdf`。`batch-ua-report.pdf` は B3-3 の対照に使い、この 4 本には入れていない。4 件は並べて呼んだ | 0.35.0（#34、F-29）。成功応答は先頭が `file_path`。受け取ったパスそのもの。Markdown では見出しの下の `File: <path>`。エラー本体は変えない（`file_path` を足さない） | 4 件とも先頭の `file_path` が、渡した絶対パスと一致した。ファイル名の文字列が他のフィールドに入っている応答は無かった。F-29 は直っていた。エラー本体は、この 4 件では出ていない。B3-1 の `DOC_NOT_FOUND` と `INVALID_PDF` の JSON に `file_path` は無い |

`verdict` と `firedRules[0].ruleId` だけでは 4 本は分かれない。`batch-plain-invoice.pdf` と `batch-unsigned-contract.pdf` はどちらも `verdict` `use_with_caution`、`ruleId` `POL-CAUTION-UNSIGNED`、`facts.signatureCount` `0`、`facts.signatures` `[]`。この 2 本を分けるのは `file_path` のほか、`scope.objects`（`40` と `11`）と `facts.content.embeddedFiles`（`1` と `0`）。残り 2 本は `file_path` が無くても、この応答の組では分かれる。`batch-gov.pdf` は `use_with_caution`、`ruleId` は `POL-CAUTION-TRUST-NOT-EVALUATED` と `POL-CAUTION-REVOCATION-UNKNOWN`、`facts.signatureCount` `1`、`facts.signatures[0].fieldName` `Signature1`、`scope.encrypted` `true`、`scope.objects` `66`。`batch-tampered.pdf` は `verdict` `reject`、`ruleId` `POL-REJECT-INVALID`、`fieldName` `Sig1`、`signatureCount` `1`、`scope.objects` `38`。パスを名指しするフィールドは `file_path` である。

## B4 pdf-spec-mcp 0.14.0

規格の本文は書いていない。書くのは節番号、題名、件数、要求の ID までである。

## B4-1　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| 無い spec id。`get_section`。`spec` `no-such-spec`、`section` `7.5.2` | 0.14.0（#32）。無い spec id は `code` `INVALID_ARGUMENT`。`REGISTRY_ERROR` ではない。`retryable` は `code` ごとに固定で、`INVALID_ARGUMENT` は `true`。`list_specs` の next action は残る。0.13.0。どのエラーも `detail` を書かない。`detail.legacyCode` は無い | `code` `INVALID_ARGUMENT`、`retryable` `true`。`error` は `Specification "no-such-spec" not found` のあと、使える id を 17 件挙げる。`next_actions[0].action` は `call_list_specs`。`reason` は英語。`detail`、`hint`、`legacyCode`、`REGISTRY_ERROR` は無い |
| 無い節番号。`get_section`。`spec` `pdf17` と `iso32000-2`。`section` `99.99.99`。続けて `get_requirements`。`spec` `pdf17`、同じ節番号 | 0.14.0（#32）。無い節は `INVALID_ARGUMENT`。`CONTENT_ERROR` ではない。対象は `get_section` と `get_requirements`。`retryable` `true`。0.13.0。`detail` は無い | 3 件とも `code` `INVALID_ARGUMENT`、`retryable` `true`。`next_actions[0].action` は `call_get_structure`。`detail` と `CONTENT_ERROR` は無い。`get_section` の `error` は `Section "99.99.99" not found. Did you mean: 9?`。pdf17 と iso32000-2 で同じ文。`get_requirements` の `error` は `Section "99.99.99" not found. Use get_structure to see available sections.`。`code` は同じで、文だけ違う |
| 知らない引数。`get_section`。`section` `7.5.2`、`notAParameter` `probe`。`spec` は省いた | 0.12.0。ハンドラの前に MCP SDK が落とす入力（宣言していないキー、必須の欠落）は、SDK の文のまま。サーバーの `code` は無い。0.13.0 の `detail.legacyCode` はこの経路には乗らない。指示書 B5 は、この文字列を `Input validation error:` と書く（F-12。決めたとおり） | サーバーの JSON は無い。文字列は `Input validation error: Invalid arguments for tool get_section: Unrecognized key: "notAParameter"`。`code`、`retryable`、`next_actions`、`detail` は無い。この文字列のあと、キーを外した同じ呼び出しは送り直していない。`spec` を省いた正しい `get_section` は、B4-2 で別に呼んである |

## B4-2　想定どおり

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `spec` を省く。`search_spec` は `query` `number tree`、`max_results` `1`。`get_requirements` は `section` `7.5.2`。`get_section` は `section` `7.5.2` | 0.14.0（#32、F-30）。`spec` を取る 6 ツールは、読んだ id を `spec` として結果の先頭に返す。省いたときは既定の id。`compare_versions` は `specs`。この項目が名指しするのは 3 ツール | 3 件とも先頭のフィールドは `spec`、値は `iso32000-2`。`get_section` は `sectionNumber` `7.5.2`、`title` `File header`、`boundary.start` `heading`、`boundary.end` `heading`。`get_requirements` は `totalRequirements` `7`、`statistics.shall` `6`、`statistics.may` `1`、`sectionsCutByPage` `[]`。先頭の id は `R-7.5.2-1`。要求の文は書いていない。`search_spec` は `totalResults` `1`。同じ query を `spec` `iso32000-2`、`max_results` `15` で呼ぶと `totalResults` は `15`。この 2 回の `totalResults` は返した件数で、15 を超える総数は分からない。`compare_versions` は、この項目の 3 ツールに入っていないので呼んでいない。F-30 は、この 3 ツールでは直っていた |

## B4-3　想定どおり

呼び出していない。`reports/2026-12/UC05.md` の手順 1 を引く。

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| UC05。`list_specs`。引数なし | 0.14.0（#32、F-27）。`unrecognizedFiles` は、`PDF_SPEC_DIR` にある `.pdf` のうち、どのパターンにも当たらず読まなかったファイル。全部読めたときは `[]` | UC05 の `totalSpecs` は `17`。`unrecognizedFiles` は `Deriving_HTML_from_PDF_1-2.pdf` の 1 件。`[]` ではない。F-27 は直っていた、と UC05 と G-13 が書いている。この Part では行を足していない |

## B4-4　想定どおり

数の木と構造の親ツリーは、両方の spec で節・表・要求が返った。pdf17 の `get_tables` は `totalTables` `1` で、0.7.0 より前の「全節 0」ではない。附属書の子は、アウトラインの文字列 `F.1 General` で引けて、`boundary.start` は `heading` である。番号 `F.1` だけでは `INVALID_ARGUMENT` になる。0.7.0 は、番号だけで引ける、とは書いていない。番号だけの結果は G-46。

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| `search_spec`。`query` `number tree` と `parent tree`。`spec` は `pdf17` と `iso32000-2`。`max_results` `15`。当たった節に `get_requirements` と `get_tables`。数の木は両方 `7.9.7`。親ツリーは、検索の先頭が pdf17 `14.7.4.4`、iso32000-2 `14.7.5.4`。本文は書いていない | 0.7.0（#15、#16）。pdf17 の `get_section`、`get_requirements`、`get_tables`、`search_spec` は、ページ全体ではなく節で切る。`get_tables` は全節 0 ではない。見出しは、アウトラインの項目（番号と題。附属書の子は題全体もあり得る）に一致する `P` から作る。iso32000-2 の 987 節は 0.6.2 とバイト同一、と 0.7.0 は書く。0.8.0。`boundary` は `start` と `end`。`get_requirements` は `sectionsCutByPage`。0.9.0。附属書の表の題を読む。件数の期待値は、この CHANGELOG には数の木と親ツリーの節番号としては書いていない | 下の表。検索の `totalResults` は 4 回とも `15` で、`max_results` と同じ。15 を超える総数は分からない。`number tree` の返した先頭は、両方とも `7.7.3.2`（題は pdf17 `Page Tree Nodes`、iso32000-2 `Page tree nodes`）。数の木の節 `7.9.7` はその中にある。`parent tree` の先頭は、pdf17 `14.7.4.4`、iso32000-2 `14.7.5.4`。同じ検索に `14.7.2`（題は pdf17 `Structure Hierarchy`、iso32000-2 `Structure hierarchy`）もある。`14.7.2` は親節なので、`get_requirements` と `get_tables` は呼んでいない |
| 附属書の子。`get_section`。`section` `F.1`、`H.5`。pdf17 は加えて `F.3.7`。両方の spec。通ったキーの確認に `F.1 General` と `Annex F` | 0.7.0。附属書の子は、アウトラインの項目を見出しにする。本文の節は番号で切れる（上の `7.9.7`）。CHANGELOG は、附属書の子を番号だけ（`F.1`）で引ける、とは書いていない。項目が問うのは、番号だけで引けるか | 番号だけは 5 件とも `code` `INVALID_ARGUMENT`、`retryable` `true`。`next_actions[0].action` は `call_get_structure`。`detail` は無い。`error` の `Did you mean` は、pdf17 の `F.1` が `F.1 General?`、`H.5` が `H.5 Page Tree Example?`、`F.3.7` が `F.3.7 First-Page Section (Part 6)?`。iso32000-2 の `F.1` は `F.1 General?`、`H.5` は `H.5 Page tree example?`。`F.1 General` は両方とも成功。`sectionNumber` と `title` はどちらも `F.1 General`。`boundary.start` `heading`、`boundary.end` `heading`。pdf17 の `pageRange` は `683`–`684`。iso32000-2 は `894`–`895`。要求は pdf17 が `totalRequirements` `6`（`may` `3`、`should` `2`、`shall` `1`。id は `R-F.1 General-1` から `R-F.1 General-6`）。iso32000-2 は `5`（`may` `3`、`should` `1`、`shall` `1`。`R-F.1 General-1` から `R-F.1 General-5`）。`sectionsCutByPage` は両方 `[]`。`Annex F` は両方成功。`sectionNumber` `Annex F`、`title` `Linearized PDF`。`boundary.end` は `page`。pdf17 の `pageRange` は `683`–`702`。iso32000-2 は `894`–`915`。この 2 件の本文は、応答が長く、報告書には載せていない |

数の木 `7.9.7` と、親ツリーの節。要求の文と表のセルは書いていない。

| spec | 節 | 題 | 表 | 要求 |
| --- | --- | --- | --- | --- |
| `pdf17` | `7.9.7` | `Number Trees` | `totalTables` `1`。題 `Table 37 – Entries in a number tree node dictionary`。行 `3`。`boundary.start` `heading`、`end` `page`。`pageRange` `99`–`99` | `totalRequirements` `7`。`shall` `6`、`may` `1`。id は `R-7.9.7-1` から `R-7.9.7-7`。`sectionsCutByPage` `[]` |
| `iso32000-2` | `7.9.7` | `Number trees` | `totalTables` `1`。題 `Table 37 — Entries in a number tree node dictionary`。行 `3`。`boundary.start` `heading`、`end` `heading`。`pageRange` `137`–`138` | `totalRequirements` `7`。`shall` `6`、`may` `1`。id は `R-7.9.7-1` から `R-7.9.7-7`。`sectionsCutByPage` `[]` |
| `pdf17` | `14.7.4.4` | `Finding Structure Elements from Content Items` | `totalTables` `1`。題 `Table 326 – Additional dictionary entries for structure element access`。行 `2`。`boundary` は両端 `heading`。`pageRange` `572`–`575` | `totalRequirements` `23`。`shall` `17`、`may` `4`、`should` `1`、`shall not` `1`。id は `R-14.7.4.4-1` から `R-14.7.4.4-23`。`sectionsCutByPage` `[]` |
| `iso32000-2` | `14.7.5.4` | `Finding structure elements from content items` | `totalTables` `1`。題 `Table 359 — Additional dictionary entries for structure element access`。行 `2`。`boundary` は両端 `heading`。`pageRange` `749`–`752` | `totalRequirements` `21`。`shall` `17`、`may` `3`、`shall not` `1`。`should` のキーは無い。id は `R-14.7.5.4-1` から `R-14.7.5.4-21`。`sectionsCutByPage` `[]` |

pdf17 の `7.9.7` は `boundary.end` が `page` で、`sectionsCutByPage` は `[]`。0.8.0 が page-cut と数えた 11 節は Bibliography だと書いてあり、この節の `start` は `heading` である。ここを不一致にはしていない。

## B4-5　想定どおり

呼び出していない。`reports/2026-12/UC05.md` の `list_specs` と、`search_spec` の `ISO 19005`、`B-LTA` を引く。

| 入力 | 想定（CHANGELOG の引用箇所） | 実際 |
| --- | --- | --- |
| UC05。`list_specs` の `coverage.gaps`。`search_spec` の `query` `ISO 19005`（`max_results` `10`）と `query` `B-LTA`（`max_results` `5`）。`spec` は省いた | 項目の想定は版の行が「—」。サーバーの説明は、ヒット 0 を「このコーパスは答えられない」とし、ISO 19005 と ETSI PAdES は外、と書く。`list_specs` が `coverage.gaps` を指す。0.14.0 はこのフィールドを消した、とは書いていない | UC05。`coverage.gaps` は 2 件。PDF/A の `standards` は `ISO 19005-1` から `ISO 19005-4`。PAdES は `ETSI EN 319 142-1` と `ETSI EN 319 142-2`。`coverage.note` は、この領域の検索が 0 件でも「要求が無い」ではなく「答えられない」、と書く。`query` `ISO 19005` の `totalResults` は `6`。0 件ではない。UC05 は、当たった節を PDF/A の要求としては引用していない。`query` `B-LTA` は `totalResults` `0`、`results` `[]`、`spec` `iso32000-2`。UC05 は、この 0 件を「要求が存在しない」とは書いていない。gaps の PAdES に、B-LTA は ETSI 側だとある |

## B5　想定と違う

行は入力、列は 4 サーバー。各セルは `code`、`retryable`、`next_actions` の有無。reader の空・非 PDF・途中で切れた PDF は B1-2（ファイルを取る 17 ツール）。verify の無いパス・空・非 PDF・途中で切れた PDF・知らない引数は B3-1（7 ツール）。spec の知らない引数は B4-1。それ以外で空欄になる行は、この節で 1 ツールだけ呼んだ。writer は `set_metadata`（編集）、`extract_pages`（`pages` `1`）、`ensure_pdfa`（`flavour` `pdfa-3b`）の 3 つで、6 行とも 3 つが同じだった。出力先は `out/2026-12/b5/`。ディレクトリは空のままである。ファイルは書いていない。

指示書は、知らない引数と相対パスを、MCP SDK が先に `Input validation error:` という文字列で返す、と書く（F-12。決めたとおり）。知らない引数は、呼んだ 4 サーバーともその文字列で、`code` も `retryable` も `next_actions` も無い。相対パスは writer の 3 ツールだけが同じ文字列で、reader と verify はサーバーの JSON だった。所見は G-47。

Grok Build はこの文字列を、ツールの失敗として返した。JSON の `code` には分解していない。知らないキーを外して送り直してはいない。相対パスを絶対パスに直して、同じ呼び出しを送り直してもいない。絶対パスの行は、別の入力として先に呼んである。

| 入力 | reader 0.32.0 | writer 0.31.1 | verify 0.35.1 | spec 0.14.0 |
| --- | --- | --- | --- | --- |
| 存在しないパス | `code` `DOC_NOT_FOUND`、`retryable` `false`、`next_actions` 有り。B5 で `get_page_count` を 1 回。B1-2 は無いパスを呼んでいない。`next_actions[0].action` は `verify_file_path` | `code` `DOC_NOT_FOUND`、`retryable` `false`、`next_actions` 有り。3 ツール同じ。`action` は `verify_file_path`。パスは `fixtures/generated/2026-12/b1/does-not-exist.pdf` | `code` `DOC_NOT_FOUND`、`retryable` `false`、`next_actions` 無し。B3-1 の 7 ツール | ファイルパスを取らない。B4-1 の無い spec id は別の入力で、`INVALID_ARGUMENT`、`retryable` `true`、`next_actions` 有り |
| 0 バイト `empty.pdf` | `code` `INVALID_PDF`、`retryable` `false`。`next_actions` はツールによる。有るときの `action` は `inspect_structure`。`compare_structure` は無い。B1-2 の 17 ツール | `code` `INVALID_PDF`、`retryable` `false`、`next_actions` 無し。3 ツール同じ。`hint` も無い | `code` `INVALID_PDF`、`retryable` `false`。B3-1 は `hint` を書き、`next_actions` は挙げていない | ファイルパスを取らない |
| PDF でない `not-a-pdf.pdf` | 空と同じ。B1-2。`code` `INVALID_PDF`、`retryable` `false`。`next_actions` はツールによる | 空と同じ。`INVALID_PDF`、`retryable` `false`、`next_actions` 無し | 空と同じ。B3-1。`INVALID_PDF`、`retryable` `false`。`next_actions` は記録に無い | ファイルパスを取らない |
| 途中で切れた `truncated.pdf` | 9 ツールは `INVALID_PDF`、`retryable` `false`（`next_actions` は空と同じ割れ）。8 ツールは成功で、`code` 無し、`retryable` 無し、`next_actions` 無し。B1-2。G-32 | 3 ツールとも `INVALID_PDF`、`retryable` `false`、`next_actions` 無し。成功は無い | 5 ツールは成功で `code` 無し。`validate_clauses` は `INVALID_PDF`、`retryable` `false`。`validate_conformance` は `VERAPDF_NO_RESULT`、`retryable` `false`。B3-1 はこの 2 件の `next_actions` を挙げていない。G-43 | ファイルパスを取らない。このファイルは渡していない |
| 知らない引数 `notAParameter` `probe` | 文字列 `Input validation error: Invalid arguments for tool get_page_count: Unrecognized key: "notAParameter"`。`code` 無し、`retryable` 無し、`next_actions` 無し。B5 で `get_page_count` を 1 回。B1-2 には無い | 3 ツールとも同じ形の文字列。ツール名だけ違う。`code` 無し、`retryable` 無し、`next_actions` 無し | B3-1 の 7 ツール。同じ形の文字列。`code` 無し、`retryable` 無し、`next_actions` 無し | B4-1。`get_section`。同じ形の文字列。`code` 無し、`retryable` 無し、`next_actions` 無し |
| 相対パス | `code` `INVALID_ARGUMENT`、`retryable` `true`、`next_actions` 有り。B5 の `get_page_count`。`file_path` は `fixtures/generated/2026-12/b1/empty.pdf`。`action` は `verify_file_path`。`detail.cause` は `PdfReaderError(RELATIVE_PATH)`。SDK の文字列ではない | 3 ツールとも文字列。`inputPath` を相対にしたときと、`set_metadata` の `outputPath` を `out/2026-12/b5/set-metadata-rel-out.pdf` にしたとき（入力は絶対パスの `smoke.pdf`）の両方。文は `Input validation error: Invalid arguments for tool <ツール名>: <フィールド>: must be an absolute path (e.g. "/path/to/file.pdf")`。`code` 無し、`retryable` 無し、`next_actions` 無し | `code` `INVALID_ARGUMENT`、`retryable` `true`、`next_actions` 無し。B5 の `verify_signatures`。`file_path` は reader と同じ相対パス。`detail.reason` は `RELATIVE_PATH`。SDK の文字列ではない。B3-1 は相対パスを呼んでいない | ファイルパスを取らない |

途中で切れた `truncated.pdf`（200 バイト。`scan-no-text-layer.pdf` の先頭）について、writer の 3 ツールは成功を返さず、`code` `INVALID_PDF` と `error` の `no startxref keyword found (§7.5.5) (at byte 200)` で読めなかったことを知らせる。成功応答のフィールドは無い。reader（G-32）は 9 ツールが `INVALID_PDF`、8 ツールが成功で、成功側の `inspect_tags` は `isTagged` `false` と `totalElements` `0` だけで読めなかったフィールドが無く、`extract_tables` の `note` は `Document is not tagged`、`extract_structured_text` は `scope.extractabilityObservation.status` `failed` とそこでの `code` `INVALID_PDF` で読めなかったことを書きつつ `isTagged` `false` とタグが無いという `note` も返し、`inspect_structure` は `objectStats.unreadable` `1` とページ木が解決できなかったという `note`、`inspect_fonts` の `note` はページ木を歩けなかったこと、`inspect_catalog` は各 `status` が `absent`、`inspect_signatures` の `note` は `No AcroForm found in the document`、`locate_objects` はオブジェクト 1 を `found` `true` とし `notes` にページ木を歩けなかったと書く。verify（G-43）の成功 5 件は `scope.chainStop.kind` `unreadable` と `scope.refusal` の `no startxref keyword found (§7.5.5) (at byte 200)` で読めなかったことを書き、同じ応答の `signatures` `[]`、`signatureCount` `0`、`verdict` `use_with_caution` の `ruleId` `POL-CAUTION-UNSIGNED`、`hasXmp` `false`、`levels` `[]` は無い側の値で、`validate_clauses` は `INVALID_PDF`、`validate_conformance` は `VERAPDF_NO_RESULT` である。spec はこのファイルを開いていない。所見は G-48。

