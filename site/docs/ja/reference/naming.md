---
title: PDF family の MCP サーバーの命名規則
description: pdf-spec・pdf-reader・pdf-verify・pdf-writer の 4 つの MCP サーバーで、ツール・引数・エラー・応答・環境変数の名前をどう書くかの規則と、名前を変えるときの手順。
---

# 命名規則

PDF family の 4 つの MCP サーバー（pdf-spec・pdf-reader・pdf-verify・pdf-writer）で、名前をどう書くかを定めた規則です。利用者（LLM と、Skill を書く人）がサーバーごとに書き方を覚えなくて済むようにするためのものです。

2026-12 まで、引数の名前は pdf-writer が camelCase、pdf-reader と pdf-verify が snake_case でした（pdf-agent-stack#75）。規則が無かったため、新しい引数を足すたびにどちらの書き方にもなりえました。pdf-reader 0.39.0 と pdf-verify 0.38.0 で引数を camelCase に揃え、このページで規則として残します。

## 名前の書き方

| 対象 | 書き方 | 例 | 機械で確かめるか |
|---|---|---|---|
| ツールの名前 | snake_case | `read_text`・`verify_signatures`・`create_markdown_pdf` | する（`tools/list`） |
| 引数の名前 | camelCase | `filePath`・`responseFormat`・`checkRevocation` | する（`tools/list` の `inputSchema`。入れ子の `properties` も含む） |
| エラーの最上位の項目 | family の契約どおり | `error`・`code`・`retryable`・`hint`・`next_actions`・`detail` | しない |
| `detail` の中の項目 | camelCase | `inputDirs`・`sizeBytes`・`legacyArgument` | しない |
| `code` と `detail.reason` の値 | UPPER_SNAKE_CASE | `INVALID_ARGUMENT`・`CONFLICTING_ARGUMENTS` | しない |
| 応答の項目 | camelCase（目標。下の「応答の項目」を参照） | `signaturesTruncated`・`annotationFlags` | しない |
| 環境変数 | UPPER_SNAKE_CASE。サーバー固有のものは `PDF_SPEC_`・`PDF_READER_`・`PDF_VERIFY_`・`PDF_WRITER_` で始める | `PDF_VERIFY_TRUST_ANCHORS`・`PDF_INPUT_DIRS` | しない |
| 設定ファイルのキー | camelCase | `inputDirs`・`outputDir`・`trustAnchors` | しない |

### 引数の名前の細かい決まり

- 単語が 1 つの名前はそのまま書きます（`pages`・`password`・`query`・`flavour`）。
- 略語も先頭だけ大文字にします（`includeXmp`。`includeXMP` とは書きません）。
- 番号は最後に付けます（`compare_structure` の `filePath1`・`filePath2`）。
- 同じものには、サーバーが違っても同じ名前を使います（ファイルのパスはどのサーバーでも `filePath`、出力の形式は `responseFormat`）。

### エラーの最上位の項目

`next_actions` は snake_case ですが、エラーの形は 4 サーバーで共有する契約（pdf-agent-stack `docs/specs/06` §2.3）なので、そのままにします。Skill が分岐と再試行に使っているため、名前を変えると破壊的変更になります。`next_actions[].example` のキーはツールの引数の名前なので、引数と同じく camelCase です。詳しくは[エラーコード一覧](./error-codes)を見てください。

### 応答の項目

応答の項目も camelCase に揃えるのが目標ですが、今回の規則では引数の名前を先に揃えました。応答の項目は `tools/list` に出ないため機械で確かめられず、変えると応答を読んでいる Skill がすべて影響を受けるので、別の段階として扱います。

いま規則から外れていて、変えていないもの:

| サーバー | 項目 | 備考 |
|---|---|---|
| pdf-verify | `file_path`（成功した応答の先頭） | 0.35.0 から。引数を `filePath` にした 0.38.0 でも変えていません（2026-12-19 決定） |

新しい項目を足すときは camelCase で書いてください。

## 機械で確かめる範囲

pdf-agent-stack の `scripts/naming-check.mjs` が、npm に公開された 4 サーバーの最新版を起動して `tools/list` を読み、ツールの名前と引数の名前を確かめます。GitHub Actions の `Naming check` が毎週月曜 06:00（JST）に実行し、規則から外れた名前があると失敗します。

```bash
node scripts/naming-check.mjs           # npm の最新版を確かめる
node scripts/naming-check.mjs --local   # mcp/<name>/dist を確かめる（公開前の確認）
```

規則を決めた時点で、pdf-spec の 3 つの引数がまだ snake_case のままです。これらはスクリプトの `KNOWN_EXCEPTIONS` に載っていて、表示はされますが失敗にはしません。名前の移行が済んで `tools/list` から消えたら、`KNOWN_EXCEPTIONS` から外すように表示されます。

| ツール | 今の名前 | 移行後の名前 |
|---|---|---|
| `get_structure` | `max_depth` | `maxDepth` |
| `search_spec` | `max_results` | `maxResults` |
| `get_tables` | `table_index` | `tableIndex` |

`KNOWN_EXCEPTIONS` に新しい名前を足して検査を通すことはしません。新しい引数は最初から camelCase で書いてください。

## 名前を変えるとき

引数の名前を変えると、古い名前で呼んでいる利用者の呼び出しが失敗します。pdf-reader 0.39.0 と pdf-verify 0.38.0 では、次の手順で移しました（各リポジトリの `openspec/specs/argument-names`）。名前を変えるときは同じ手順に従ってください。

1. **移行の版（minor）**: `tools/list` の `inputSchema` には新しい名前だけを出します。旧名だけで呼ばれたときは新しい名前として受け付け、応答の `content` の最後に text の項目を 1 つ足して、旧名と新しい名前と、次の minor の版から旧名を受け付けないことを英語で書きます。stderr にも、ツール名と旧名を 1 行で書きます。
2. 新しい名前と旧名を両方渡されたときは、値が同じなら受け付けます。値が違うときは `INVALID_ARGUMENT`（`detail.reason: "CONFLICTING_ARGUMENTS"`、`detail.argument` に新しい名前、`detail.legacyArgument` に旧名）で断ります。
3. エラーの文と `next_actions` には、旧名で呼ばれたときも新しい名前を書きます。
4. **次の minor の版**: 旧名を受け付けなくします。
5. 移行の版を出したら、Skill（pdf-trust・pdf-read・pdf-publish）とこのサイトの例を新しい名前に書き換え、Skill の前提 MCP の推奨版を移行の版に上げます。
