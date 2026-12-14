---
description: 各 MCP サーバーの環境変数一覧 — PDF_SPEC_DIR / PDF_INPUT_DIRS / PDF_OUTPUT_DIR / PDF_SPEC_CACHE / PDF_READER_CONCURRENCY / PDF_READER_MAX_FILE_SIZE_MB / PDF_VERIFY_MAX_FILE_SIZE_MB / PDF_WRITER_MAX_FILE_SIZE_MB / PDF_VERIFY_VERAPDF / PDF_VERIFY_TRUST_ANCHORS / PDF_WRITER_FONT
---

# 環境変数一覧

pdf-spec には `PDF_SPEC_DIR` が必須です。pdf-reader（0.35.0 以降）・pdf-verify（0.36.0 以降）・pdf-writer（0.35.0 以降）は、読み書きするフォルダーの設定が必須です。環境変数（`PDF_INPUT_DIRS`・`PDF_OUTPUT_DIR`）か、3 サーバーが共通で読む設定ファイルのどちらかで渡します。サーバーは設定が無くても起動しますが、ファイルのパスを取る呼び出しはすべて `INVALID_ARGUMENT`（`detail.reason: "LOCATIONS_NOT_SET"`）で断られます。

| 変数 | サーバー | 必須 | 用途 |
|---|---|---|---|
| `PDF_SPEC_DIR` | pdf-spec | **必須** | 仕様 PDF コーパスのディレクトリ |
| `PDF_INPUT_DIRS` | pdf-reader・pdf-verify・pdf-writer | **必須**（設定ファイルでも可） | 読むフォルダー。絶対パスで、`:`（Windows は `;`）で区切って複数書けます。設定ファイルでは `inputDirs` |
| `PDF_OUTPUT_DIR` | pdf-reader・pdf-verify・pdf-writer | **必須**（設定ファイルでも可） | pdf-writer が書くフォルダー。絶対パスで 1 つ。pdf-reader と pdf-verify は、このフォルダーも読めます。設定ファイルでは `outputDir` |
| `PDF_AGENT_STACK_CONFIG` | pdf-reader・pdf-verify・pdf-writer | 任意 | 設定ファイルの場所。既定は `~/.config/pdf-agent-stack/config.json` |
| `PDF_SPEC_CACHE_DIR` | pdf-spec | 任意 | ディスク上の索引キャッシュの置き場所（v0.5.0+）。既定は `${XDG_CACHE_HOME:-~/.cache}/pdf-spec-mcp`、コーパス全体で約 18 MB |
| `PDF_SPEC_CACHE` | pdf-spec | 任意 | `off`（`0` / `false` も可）でキャッシュの読み書きを止める |
| `PDF_READER_MAX_FILE_SIZE_MB` | pdf-reader | 任意 | ファイルの全体を読む読みに当てる、大きさの上限（MiB）。既定 `200`。必要な範囲だけを読むツールには当たりません（[pdf-reader-mcp](/ja/mcp/pdf-reader#環境変数)） |
| `PDF_READER_CONCURRENCY` | pdf-reader | 任意 | `read_url` のリモート取得の同時実行数の上限。既定 `4` |
| `PDF_READER_RENDER_TIMEOUT_MS` | pdf-reader | 任意 | `render_page` の 1 ページあたりの制限時間。既定 20,000 ms。超えたページはサーバーを落とさず「描画できなかったページ」として申告される |
| `PDF_VERIFY_MAX_FILE_SIZE_MB` | pdf-verify | 任意 | 検証するファイルの大きさの上限（MiB）。既定 `200`（0.37.0 から。0.36.x までは 100 MiB で、変えられませんでした）。正の数でない値は既定として読みます。どのツールもファイルの全体をメモリーに載せます |
| `PDF_VERIFY_VERAPDF` | pdf-verify | 任意 | veraPDF 実行パス（無ければ PATH 探索 → 内蔵ルール） |
| `PDF_VERIFY_TRUST_ANCHORS` | pdf-verify | 任意 | 信頼アンカーの証明書。証明書のファイル（`*.pem` `*.crt` `*.cer` `*.der`）か、それを置いたフォルダー。`:`（Windows は `;`）で区切って複数書けます。設定ファイルでは `trustAnchors`。0.36.0 から、ツールの引数では渡せません |
| `PDF_VERIFY_TRUSTED_OCSP_RESPONDERS` | pdf-verify | 任意 | 信頼する OCSP 応答者の証明書。書き方は上と同じ。設定ファイルでは `trustedOcspResponders` |
| `PDF_VERIFY_PRIVATE_HOSTS` | pdf-verify | 任意 | `check_revocation: "online"` が接続してよい、公開されていないホスト（カンマ区切り）。設定ファイルでは `privateHosts` |
| `PDF_WRITER_FONT` | pdf-writer | CJK 出力に実質必須 | 既定フォント（単一フェイス .ttf/.otf） |
| `PDF_WRITER_MAX_FILE_SIZE_MB` | pdf-writer | 任意 | 入力の PDF の大きさの上限（MiB）。既定 `200`（0.36.0 から。0.35.x までは 100 MiB で、変えられませんでした）。`merge_pdfs` は入力の合計にも同じ上限を当てます。正の数でない値は既定として読みます |

上限を超えたファイルは `FILE_TOO_LARGE` で断られ、応答の `next_actions`（`raise_size_limit`）の `example.env` に、そのファイルが通る値が入ります（[エラーコード一覧](/ja/reference/error-codes)）。上限を上げると、使うメモリーも増えます。

開発用に `TEST_FONT_PATH` があります（pdf-writer のフォント依存テストを有効にします）。

## 設定ファイル

`~/.config/pdf-agent-stack/config.json` は、pdf-reader・pdf-verify・pdf-writer が共通で読みます。プラグインで入れた場合は、この設定ファイルを使います。環境変数と設定ファイルの両方に値があるときは、環境変数の値が使われます（各サーバーの README）。

```json
{
  "inputDirs": ["/absolute/path/to/pdf-in"],
  "outputDir": "/absolute/path/to/pdf-out"
}
```

ファイルは、フォルダーの中の絶対パスか、フォルダーからの相対パス（`contracts/draft.pdf`）で渡します。フォルダーの外のパスは `INVALID_ARGUMENT`（`detail.reason: "OUTSIDE_LOCATIONS"`）で断られます。pdf-writer の `outputFile` は、書くフォルダーからの相対パスだけを受け取ります。

::: tip どこに書くか
各変数は、その変数を使うサーバー自身の MCP 設定の `env` ブロックに書きます。サーバーごとの設定例は [導入手順](/ja/guide/getting-started) にあります。

`/plugin` で入れた場合、ホストによって展開が違います。Claude Code は `plugin.json` の `${PDF_SPEC_DIR}` を展開します。Grok Build 1.0.30 はプラグイン env では展開せず、`~/.grok/config.toml` の `[mcp_servers.pdf-spec]` に絶対パスを書きます。Claude デスクトップアプリで「このコンピュータにリンク」したクラウドセッションのプラグインでも展開されませんでした（2026-11 実測）。`PDF_WRITER_FONT` も同じです。詳細は導入手順の「`/plugin` とホストごとの書き場所」を見てください。
:::
