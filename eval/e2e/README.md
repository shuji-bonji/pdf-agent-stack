# eval/e2e — 書いてから読む・起動中に環境を変える

PDF Agent Stack の 4 サーバー（reader / writer / verify / spec）を stdio で起動し、利用者のホストと同じく **1 つのプロセスを使い続けたまま** ファイルや環境を変えて、もう一度呼びます。各リポジトリの単体テストは 1 回の呼び出しの答えを見るだけなので、プロセスが覚えている状態が古くなっても見えません。ここはそれを見るための場所です（[#44](https://github.com/shuji-bonji/pdf-agent-stack/issues/44)）。

## 動かし方

```bash
cd eval/e2e
npm ci
npm run setup   # stack.json の公開版（published）を node_modules に入れる（package-lock は変えない）
npm test
```

`npm ci`（`npm install`）が入れるのは MCP の SDK だけです。4 サーバーは `npm run setup` が入れます。`npm run setup` を飛ばして `npm test` を実行すると、どのテストも「`pdf-reader-mcp が入っていません（…/dist/index.js が無い）`」で落ちます。`stack.json` の版が変わった後も、`npm run setup` をもう一度実行してください。

サーバーが起動しなかったときは、テストの失敗の本文に、起動したファイルのパスとサーバーの標準エラー出力の末尾を書きます。

| 環境変数 | 意味 |
| --- | --- |
| （無し） | `npm run setup` が入れた公開版を起動する |
| `PDF_E2E_LOCAL=1` | このリポジトリの `mcp/<name>`（手元でビルドした `dist`）を起動する。`setup` は何もしない |
| `PDF_E2E_<KEY>_DIR=<dir>` | そのサーバーだけ別の置き場を使う（`dist/index.js` と `node_modules` を持つフォルダー）。`KEY` は `READER` / `WRITER` / `VERIFY` / `SPEC` |

CI（`.github/workflows/e2e.yml`）は、手動（`workflow_dispatch`）と毎週月曜 06:00 JST に公開版で回します。

`.github/workflows/e2e-os-matrix.yml` は、同じテストを ubuntu・macOS・Windows（x64 と arm64）の行列で回します。手動（`workflow_dispatch`）だけで動きます（2026-11 試用の E5・[#47](https://github.com/shuji-bonji/pdf-agent-stack/issues/47)）。`node setup.mjs --print` は、入れる版を出力するだけで何も入れません。 `setup.mjs` は、`npm run setup` から起動されたときは npm の本体（`npm_execpath`）を `node` で実行するので、Windows でも `npm.cmd` を経由しません。

## フォルダーの設定

reader・verify・writer は、設定したフォルダーの中だけを読み書きします（writer 0.35.0・reader 0.35.0・verify 0.36.0 以降）。テストは、使い捨ての作業フォルダーを出力先（`PDF_OUTPUT_DIR`）として 3 サーバーに渡します（`lib.mjs` の `locations(dir)`）。writer には `outputFile`（出力先からの相対パス）で書かせ、同じパスに書き直すときは `overwrite: true` を付けます。

テストを動かす人の設定は使いません。`lib.mjs` の `start` は、設定ファイルの場所（`PDF_AGENT_STACK_CONFIG`）を存在しないパスに向け、`PDF_INPUT_DIRS`・`PDF_OUTPUT_DIR`・`PDF_READER_PRIVATE_HOSTS`・`PDF_VERIFY_PRIVATE_HOSTS` を外してから、テストが渡した値を足します。手元に `~/.config/pdf-agent-stack/config.json` があっても、結果は変わりません。

## シナリオ

| ファイル | 確かめること | 関わる Issue |
| --- | --- | --- |
| `tests/s0-startup-paths.test.mjs` | 4 サーバーが起動し、`tools/list` が `inputSchema` 付きのツールを返す。空白と日本語を含むパスを writer → reader → verify に渡す（Windows では `C:/...` の書き方でも渡す） | #47 |
| `tests/s1-publish.test.mjs` | pdf-publish の流れ。writer で書く → reader で読み戻す → verify で採点 → 同じパスに書き直す → reader と verify が書き直した後の内容（題名・ファイルの大きさ）を返す | — |
| `tests/s2-freshness.test.mjs` | 1 回読んだ PDF を同じパスに 3 回書き直し（メタデータ・注釈・結合）、同じプロセスで読み直す | — |
| `tests/s3-reader-renderer.test.mjs` | `render_page` を描画の部品（`@hyzyla/pdfium`）無しで呼ぶ → 起動したまま部品を戻す → 呼ぶ | pdf-reader-mcp#34 |
| `tests/s4-verify-verapdf.test.mjs` | `validate_conformance` を veraPDF 無しで呼ぶ → 起動したまま置く → 呼ぶ | pdf-verify-mcp#24 |
| `tests/s5-spec-dir.test.mjs` | `PDF_SPEC_DIR` の仕様書を、壊れたものから直す・ページ数の違うものに差し替える・足す | pdf-spec-mcp#29・#30 |
| `tests/s6-error-contract.test.mjs` | 4 サーバーに同じ種類の失敗の入力（存在しないパス・PDF でないファイル・0 バイトのファイル・どのフォルダーにも無い相対パス・設定したフォルダーの外のパス・フォルダーを設定していない起動・宣言に無いキー）を渡し、エラーの本文が family の形（docs/specs/06 §2.3：`error`・`code`・`retryable` が必須、文は英語）か、同じ状況に同じコードを返すかを照合する。宣言に無いキーは SDK の文言のまま返ることを確かめる。reader の `read_url` には取得の失敗を 5 種類（接続拒否・名前解決の失敗・HTTP 404・自己署名の証明書・fetch が断るポート）起こし、`code` と `retryable` を照合する（127.0.0.1 と `.invalid` だけを使い、外の網には触れない。`read_url` は公開のアドレスにだけつなぐので、reader を `PDF_READER_PRIVATE_HOSTS=127.0.0.1` で起動する。証明書は `fixtures/tls/`） | #48・pdf-reader-mcp#46 |
| `tests/selfcheck.test.mjs` | テスト自体の確かめ。2 回目に 1 回目の応答を返す読み手に S2 の検査を当て、食い違いを報告することを確かめる | — |

## 期待値の決まり

- 期待値は緩めません。直っていない不具合は、落ちるテストのまま残します（「落ちることを期待する」とは書きません）。
- 本物の仕様書は配布できないので、S5 は仕様の名前を付けた最小の PDF を使います。S5 はディスクの索引キャッシュを切って（`PDF_SPEC_CACHE=off`）、メモリの層を測ります。
- S4 は `PDF_VERIFY_VERAPDF` の経路で測ります。PATH と決まった場所の経路は、Homebrew の veraPDF がある手元と無い CI で結果が変わるためです。
- S3 は、部品が最初から入っていない環境では飛ばします（戻すものが無いため）。

## 2026-12-29 の結果（フォルダーの設定への追随）

CI は 2026-12-15 の実行から 3 回続けて落ちていました（最後に通ったのは 2026-12-08）。サーバーの不具合ではなく、テストが古い引数のままだったためです。

| 変わったこと | 落ちていたテスト |
| --- | --- |
| writer 0.35.0 が `outputPath` を外し、`outputFile`（出力先からの相対パス）にした | S0-paths・S1・S2・selfcheck・S6 の writer の出力先の件 |
| reader・verify・writer が、設定したフォルダーの中だけを読むようになった。テストはフォルダーを渡していなかった | S3・S4・S6 の reader と verify のファイルの件 |
| reader 0.33.0 から `read_url` は公開のアドレスにだけつなぐ。テストは 127.0.0.1 に立てたサーバーを使う | S6 の `read_url` の 3 件 |

S6 の writer の 4 件（存在しないパスなど）は、`outputPath` が SDK の入力検証で落ちた時点で「対象外」として通っていました。ハンドラまで届いていなかったので、ファイルの失敗の入力が SDK の入力検証で落ちたら、テストを落とすように変えました。相対パスは、いまは設定したフォルダーを基準に探すので、「相対パス → `INVALID_ARGUMENT`」を「どのフォルダーにも無い相対パス → `DOC_NOT_FOUND`（`NOT_FOUND_IN_LOCATIONS`）」に置き換え、「設定したフォルダーの外のパス → `INVALID_ARGUMENT`（`OUTSIDE_LOCATIONS`）」と「フォルダーを設定していない → `INVALID_ARGUMENT`（`LOCATIONS_NOT_SET`）」を 3 サーバーぶん足しました。

公開版（reader 0.53.0・writer 0.44.1・verify 0.50.0・spec 0.15.0）で、linux-x64・Node.js 22 の 45 件のうち 44 件が通り、1 件（読み取り権限の無いファイル。root では `chmod 000` が読み取りを止めない）を飛ばしました。

### Node.js の版で S3 の結果が変わる（2026-12-29）

同じ公開版（reader 0.53.0）でも、Node.js 24.24.0・25.9.0・26.15.1 では S3 が落ちます（22.24.0 では通ります）。Node.js 24 以降は、パッケージが無かったことをスレッドごとに覚えるので、reader が起動中に入れた `@hyzyla/pdfium` を見つけません。reader の修正は [pdf-reader-mcp の PR 157](https://github.com/shuji-bonji/pdf-reader-mcp/pull/157) です。CI が Node.js 22 だけだったので緑のままでした。`e2e.yml` を Node.js 22・24・26 で回すようにし、`e2e-os-matrix.yml` は起動するときに Node.js の版を選べるようにしました。

## 2026-11-06 の結果（S6）

9 件の Issue を直した公開版（reader 0.21.0・writer 0.23.3 → 0.24.0・verify 0.35.0・spec 0.14.0）に向けて、S6 に 3 件を足しました。ファイルシステムのエラー（reader の読み取り権限の無いファイル、writer の書けない出力先）と、spec の知らない `spec` の id です。公開版では 26 件すべて通りました。足した 3 件は、前の版（reader 0.20.1・writer 0.23.3・spec 0.13.0。`PDF_E2E_<KEY>_DIR`）に向けると 3 件とも落ち、残りの 23 件は通りました。reader の件は、Windows と root では `chmod 000` が読み取りを止めないので飛ばします。同じ日に S0・S1・S2・S5 も公開版で 10 件すべて通りました。

## 2026-11-05 の結果（S6）

公開版（reader 0.20.0・writer 0.23.3・verify 0.33.0・spec 0.12.0）で 23 件すべて通りました。旧名を外した verify 0.34.0・spec 0.13.0（reader 0.20.1・writer 0.23.3）でも 23 件すべて通りました。足した `read_url` の 5 件を reader 0.19.0（`PDF_E2E_READER_DIR`）に向けると 4 件が落ち、0.19.0 の時点で正しかった HTTP 404 だけが通りました。時間切れ（`SOURCE_TIMEOUT`）は、`read_url` の時間切れが 30 秒で引数から変えられないので、S6 では測らず、reader の単体テスト（`tests/e2e/19-read-url-network-errors.test.ts`）に任せています。

## 2026-11-04 の結果（S6）

手元のビルド（reader 0.18.1・writer 0.23.2・verify 0.32.2）で 18 件中 5 件が通り、13 件が落ちました。spec は、測った VM でネイティブ部品（`@napi-rs/canvas`）が読み込めず起動しなかったので、未測定です。落ちたのは、§2.3 の移行がまだ済んでいないためです（各リポジトリの Issue は #48 にあります）。

| サーバー | 落ちた点 |
| --- | --- |
| reader | `retryable` が無い。`hint`・`next_actions[].reason` が日本語。0 バイトのファイルが `INTERNAL_ERROR`（pdf-reader-mcp#40） |
| writer | `retryable` が無い。`next_actions[].reason` が日本語 |
| verify | `error: true`・`message`・`suggestion` の形。コードが `FILE_NOT_FOUND`・`PARSE_FAILED`・`RELATIVE_PATH` |

## まだ無いもの

- pdf-trust の流れ（署名付きの検体を監査 → 注釈を増分保存 → verify が署名後の変更を見つける）。署名付きの検体を自作する手段ができてから足します。

## 2026-11-01 の結果

| 起動したもの | S1 | S2 | S3 | S4 | S5（3 件） | selfcheck |
| --- | --- | --- | --- | --- | --- | --- |
| 公開版（reader 0.17.0 / writer 0.22.0 / verify 0.31.0 / spec 0.10.0） | 通る | 通る | 落ちる | 落ちる | 3 件とも落ちる | 通る |
| #34・#24・#29・#30 を直した版（reader・verify・spec は修正のブランチの `dist`、writer は 0.22.0） | 通る | 通る | 通る | 通る | 3 件とも通る | 通る |
