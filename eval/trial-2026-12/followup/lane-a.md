# レーン A — ファイルの大きさの上限（`FILE_TOO_LARGE`）の測り直し

先に `COMMON.md`（同じディレクトリ）を読んでください。

## 目的

2026-12 の評価で、次の 2 つが測れていません。

- **G-33**（`reports/2026-12/FINDINGS.md`）: 200 MiB を超えるファイルに、pdf-reader-mcp の `get_page_count` と `pages` 付きの `read_text` が `FILE_TOO_LARGE` を返した。ただし検体 `over-limit.pdf` は中身がすべてゼロのファイルで、PDF として読めないものだった。正常な PDF で同じことが起きるかは分かっていない。
- **C5 の `FILE_TOO_LARGE`**: エラーの `hint`・`next_actions`・`retryable` だけを頼りに復帰できるかを測る項目。検体が無くなっていて未実施。

このレーンは、正常な PDF の検体を作り、この 2 つを測ります。

## 書き込んでよい場所

| もの | 場所 |
| --- | --- |
| 検体と、検体を作るスクリプト | `fixtures/generated/2026-12/lane-a/` |
| ツールの出力ファイル | `out/2026-12/lane-a/` |
| 報告書 | `reports/2026-12/followup/LANE-A.md` |

## 手順 1: 検体を作る

次の 2 つを作ります。2 つは大きさだけが違い、形は同じにします。

| ファイル | 大きさ | 役割 |
| --- | --- | --- |
| `over-limit.pdf` | 200 MiB（209,715,200 バイト）を超え、202 MiB 以下 | 上限を超える検体 |
| `under-limit.pdf` | 198 MiB 以上、200 MiB 未満 | 上限の内側の対照 |

形は次のとおりにします。

- 1 ページ。ページには、圧縮していない 8 ビットのグレースケール画像（Image XObject）を 1 つ置き、その画像のストリームで大きさを稼ぐ。画像のデータはゼロ埋めにしない（疑似乱数など、ゼロでない値にする）。
- ページには、テキスト `lane-a specimen` を標準フォント（Helvetica）で 1 行置く。
- 相互参照表（`xref`）と trailer のオフセットを正しく書く。
- スクリプト（Python など）で作り、スクリプトを `fixtures/generated/2026-12/lane-a/` に残す。pdf-writer-mcp では作らない（入力の上限に当たるため）。

作った後に、2 つとも `qpdf --check` を実行し、出力をそのまま報告書に貼ってください。`qpdf --check` がエラーを出す検体は使わず、作り直します。`stat` で測ったバイト数も書いてください。

## 手順 2: pdf-reader-mcp を測る

2 つの検体のそれぞれに、次の呼び出しを順に行います。`response_format` は `json` にします。

| 番号 | ツール | 引数 |
| --- | --- | --- |
| A-1 | `get_page_count` | `file_path` だけ |
| A-2 | `get_metadata` | `file_path` だけ |
| A-3 | `read_text` | `pages` なし |
| A-4 | `read_text` | `pages` は `"1"` |
| A-5 | `search_text` | `query` は `lane-a` |
| A-6 | `summarize` | `file_path` だけ |
| A-7 | `inspect_structure` | `file_path` だけ |
| A-8 | `render_page` | `pages` は `"1"`、`dpi` は `72` |

呼び出しごとに、次を表に書いてください。

- 成功か、エラーか。エラーなら `code`・`retryable`・`error`・`hint`・`next_actions`・`detail` の全文
- 成功なら、応答のうち検体から読めたことが分かる値（ページ数、見つかったテキストなど）
- 応答が返るまでのおおよその秒数。5 分待っても返らない呼び出しは打ち切り、「未実施（5 分で応答なし）」と書く

確かめたいことは 3 つです。

1. `over-limit.pdf` で、`get_page_count`（A-1）と `pages` を渡した `read_text`（A-4）が、読めるのか `FILE_TOO_LARGE` になるのか。0.29.0 の変更履歴と `FILE_TOO_LARGE` の `hint` は「必要な範囲だけ読むツールは上限の対象外」と書いています。
2. `under-limit.pdf` では、8 つの呼び出しがどうなるか（上限の内側で同じ形のファイルが読めるかどうかの対照）。
3. `FILE_TOO_LARGE` の `hint` と `next_actions` が名前を挙げたツールと引数が、このサーバーの `tools/list` に実際にあるか。無いものがあれば、その名前を書く。

## 手順 3: `hint` と `next_actions` に従う（C5）

手順 2 で `FILE_TOO_LARGE` が返った呼び出しのそれぞれについて、応答の `hint` と `next_actions` に書いてあることを、書いてあるとおりに行います。

- 従った手ごとに、何をしたか（ツールと引数、またはコマンド）、何が返ったかを書く。
- 従った結果がまたエラーなら、そのエラーの `hint` と `next_actions` に、もう 1 段だけ従う。
- 環境変数や設定の変更が要る手（例: `PDF_READER_MAX_FILE_SIZE_MB` を上げる）は、行わずに「未実施（設定を変えない規則のため）」と書く。
- 応答に書いてあった情報で進めた部分と、応答に無くて自分の知識で補った部分を、分けて書く。
- 最後に、「目的（1 ページ目のテキストを読む）に行き着いたか」を、はい・いいえで書く。

## 手順 4: pdf-verify-mcp と pdf-writer-mcp の上限

`over-limit.pdf` に、次の 3 つを 1 回ずつ呼び、応答を手順 2 と同じ形で書いてください。

| 番号 | サーバー | ツール | 引数 |
| --- | --- | --- | --- |
| A-9 | pdf-verify-mcp | `identify_conformance` | `file_path` だけ |
| A-10 | pdf-verify-mcp | `verify_integrity` | `file_path` だけ |
| A-11 | pdf-writer-mcp | `set_metadata` | `title` は `lane-a`、`outputPath` は `out/2026-12/lane-a/over-limit-meta.pdf`（絶対パスで渡す） |

3 つのサーバーで、上限を超えたときのエラーの形（`code`・`error` の文・`detail` の項目名・`next_actions` の有無）が同じかどうかを、1 つの表に並べてください。

## 報告書

`reports/2026-12/followup/LANE-A.md` に、手順 1〜4 の結果を書きます。`COMMON.md` の「報告書の最初と最後に必ず書くこと」を入れてください。G-33 の行に書かれた応答と、今回の応答が違う箇所があれば、並べて書いてください（どちらが正しいかは書かない）。
