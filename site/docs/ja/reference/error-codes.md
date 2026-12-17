---
title: PDF family の MCP サーバーのエラーコード一覧
description: PDF family の 4 つの MCP サーバー（pdf-reader・pdf-writer・pdf-verify・pdf-spec）が返すエラーの形と、コードごとの意味と対処。PDF ファイルやビューアのエラーコードの一覧ではありません。
---

# エラーコード一覧

4 サーバーとも、失敗を同じ形で返します（pdf-agent-stack `docs/specs/06` §2.3）。ツール結果は `isError: true` で、本文は平らな JSON のオブジェクト 1 つです。分岐は `code` で、再試行するかは `retryable` で決め、次の手は `next_actions` に従ってください。英語の文を解析して判断しないでください。

```jsonc
{
  "error": "File not found.",          // 必須。英語の 1 文
  "code": "DOC_NOT_FOUND",             // 必須。共通のコードか、そのサーバーのコード
  "retryable": false,                  // 必須。引数・フラグ・環境を変えれば成功しうるか
  "hint": "...",                       // 任意。英語
  "next_actions": [                    // 任意。次に取れる手
    { "action": "verify_file_path", "reason": "...", "example": { "file_path": "/abs/path.pdf" } }
  ],
  "detail": { "cause": "ENOENT: ..." } // 任意。サーバーごとの補足
}
```

- `code`・`next_actions[].action`・`example` のキーは、Skill が分岐と再試行に使います。値を変えるのは破壊的変更として扱います。
- 4 サーバーとも `retryable` の値は `code` ごとに 1 つに決まっていて、同じコードなら同じ値です（spec は 0.14.0 から。0.13.x までは、エラーを投げる箇所によって値が変わっていました）。
- ハンドラに届く前に MCP の SDK が拒んだ要求（必須の引数が無い・ツールが宣言していないキーを渡した）は、この形ではなく、SDK の `Input validation error: …` の文のまま返ります。

## 共通のコード

同じ状況には、どのサーバーも同じコードを返します。`—` はそのサーバーが返さないコードです。

| `code` | 使う状況 | reader | writer | verify | spec |
|---|---|---|---|---|---|
| `INVALID_ARGUMENT` | 引数の誤り（相対パス・範囲外のページ・知らない flavour・URL の誤りなど）。細かい理由は `detail` にある | `true` | `true` | `true` | `true` |
| `DOC_NOT_FOUND` | 渡したパスにファイルが無い | `false` | `false` | `false` | — |
| `INVALID_PDF` | ファイルが ISO 32000 の構造の条文に反していて（0 バイト・PDF でない・途中で切れている）、書かれたとおりに読めない。**文書についての所見で、サーバーの故障ではない。** 「確かめられなかった」ではなく、構造の違反として記録する | `false` | `false` | `false` | — |
| `ENCRYPTED_PDF` | 暗号化されているので、そのツールの仕事をしない。**何をしないかはサーバーで違う**。reader は読めない（`password` 引数が無い）、writer は編集しない、verify は veraPDF に渡さない（`password` を渡せば進む） | `false` | `false` | `true` | — |
| `UNSUPPORTED_PDF_FEATURE` | 文書は正しいが、そのサーバーが扱わない機能を使っている（XFA フォームなど） | `false` | `false` | — | — |
| `FILE_TOO_LARGE` | サイズの上限を超えた。上限はサーバー自身の設定で、既定は 3 サーバーとも 200 MiB。環境変数（`PDF_READER_MAX_FILE_SIZE_MB`・`PDF_WRITER_MAX_FILE_SIZE_MB`・`PDF_VERIFY_MAX_FILE_SIZE_MB`）で変えられるので `true`（reader は 0.24.0、writer は 0.36.0、verify は 0.37.0 から。writer 0.35.x と verify 0.36.x までは 100 MiB で変えられず、`false` でした）。`error` の文は、ファイルの大きさと上限をバイト数で書く。`next_actions` の `raise_size_limit` が、変数の名前とそのファイルが通る値を `example.env` で示す。`detail` に `sizeBytes`・`limitBytes`・`envVar`。**何に上限が当たるかはサーバーで違う**。verify はどのツールも全体を読むので、すべての呼び出しに当たる。writer は入力の 1 つずつに当たり、`merge_pdfs` では入力の合計にも当たる（`detail.reason: "TOTAL_INPUT_SIZE"`。`detail.sizeBytes` は合計）。pdf-reader-mcp 0.29.0 からは、reader の上限はファイル全体を読む読みにだけ当たり、`pages` を渡さずにページを回るツール（0.31.0 からは `extract_structured_text` も）で断るときは、先に `pages` を渡す手を示す。2 GiB を超えるファイルは上限にかかわらず全体を読めないので、`next_actions` に `raise_size_limit` を置かず、`pages` を渡す手だけを示す | `true` | `true` | `true` | — |
| `SOURCE_API_ERROR` | `read_url` で、相手が成功以外の HTTP の状態を返したか、TLS の接続が成り立たなかった（証明書の期限切れ・名前の不一致・中間証明書の欠落・信頼されていない CA や自己署名・TLS の版や暗号スイートの不一致・取得する側の端末の日時のずれ）。同じ URL を呼び直しても直らない | `false` | — | — | — |
| `SOURCE_TIMEOUT` | `read_url` の取得が時間切れになった | `true` | — | — | — |
| `SOURCE_UNAVAILABLE` | `read_url` の取得が相手に届かなかった（接続を拒まれた・切られた・ホスト名を引けない） | `true` | — | — | — |
| `INTERNAL_ERROR` | **サーバー側の故障だけ。** 不具合の可能性があるので、引数を添えて報告する | `false` | `false` | `false` | `false` |

Fetch Standard が接続を断るポート（9 など）を指す URL は、`SOURCE_*` ではなく `INVALID_ARGUMENT` です。

pdf-reader-mcp 0.28.0 から、ツールが範囲ごとに読んでいる途中でファイルが書き換わったときは、`INVALID_ARGUMENT`（`detail.reason: "FILE_CHANGED"`）で返します。`retryable` は `true` で、書き換えが終わってから呼び直せば通ります。0.27.0 までは、短くなったファイルは `INTERNAL_ERROR` になっていました。

## サーバーごとのコード

共通のコードのどれにも当たらないときだけ使います。

### pdf-reader-mcp

| `code` | 使う状況・対処 | `retryable` |
|---|---|---|
| `RENDERER_NOT_AVAILABLE` | `render_page` で、任意の部品 `@hyzyla/pdfium` を読み込めない。入れてからもう一度呼ぶ（サーバーの再起動は要らない） | `true` |
| `RENDERER_LIMIT_EXCEEDED` | `render_page` に 4 GiB 以上のファイルを渡した。描画の部品はファイルの位置を 32 ビットで扱うので描けない。大きさの上限を上げても通らず、ほかのツールには当たらない。`detail` に `sizeBytes`・`limitBytes`（0.36.1 から。0.36.0 までは `size_bytes`・`limit_bytes`）。0.26.0 から | `false` |

### pdf-writer-mcp

| `code` | 使う状況・対処 | `retryable` |
|---|---|---|
| `SIGNED_PDF` | 署名を守るために止めた。注釈の追加なら、まず `preserveSignatures: true`（増分更新。タグの無い文書だけ）。それ以外は利用者に確かめてから `allowBreakingSignatures: true` | `true` |
| `TAGGED_PDF` | 構造木を壊す操作（flatten など）なので止めた。先に代わりの手を示し、利用者の了解があれば `allowBreakingTags: true` | `true` |
| `FONT_REQUIRED` | フォントが指定されておらず、標準フォント（Helvetica、WinAnsiEncoding）で書けない字がある → `fontPath` か `PDF_WRITER_FONT`。0.26.0 から、断るのは WinAnsiEncoding に符号の無い U+0100 以上の字（日本語・`ł`・`✔` など）だけで、`“` `—` `€` `…` `™` は描ける。原因の字は `detail.characters`（`U+XXXX`）と `detail.count` に入る | `true` |
| `FONT_NOT_FOUND` | フォントのパスが誤っている → 実在するフォントを渡す | `true` |
| `MISSING_GLYPH` | フォントに無い文字がある → 別のフォントか、`onMissingGlyph: "replace"` / `"ignore"`。0.26.0 から、原因の字は `detail.characters`（`U+XXXX`、最大 1,000 字）と `detail.count` に入る。`error` の文は 10 字で切れる | `true` |

0.36.0 から、`fill_form` の `fields` と `tag_form_fields` の `labels` が文書のフォームと合わないときは、共通の `INVALID_ARGUMENT`（`retryable: true`）で返します。0.35.x までは `INTERNAL_ERROR` でした。理由は `detail.reason` に、渡した名前は `detail.field` に入ります。

| `detail.reason` | 使う状況 | `detail` に入るもの |
|---|---|---|
| `UNKNOWN_FIELD` | その名前のフィールドがフォームに無い | `availableFields`（`{ name, kind }` の配列。最初の 1,000 個まで）と `count`（全体の数） |
| `VALUE_TYPE_MISMATCH` | 値の型がフィールドの種類と合わない（テキストに真偽値、チェックボックスに文字列など） | — |
| `UNKNOWN_OPTION` | フィールドに無い選択肢を渡した | `availableOptions`（最初の 1,000 個まで）と `count` |
| `FIELD_NOT_FILLABLE` | 記入できないフィールド（署名・押しボタン） | — |

### pdf-verify-mcp

| `code` | 使う状況・対処 | `retryable` |
|---|---|---|
| `INVALID_BYTE_RANGE` | 署名の `/ByteRange` が 4 つの数でないか、ファイルの外を指している | `false` |
| `WRONG_PASSWORD` | パスワードが誤っているか、セキュリティハンドラが Standard でない | `true` |
| `VERAPDF_NOT_FOUND` / `VERAPDF_NOT_AVAILABLE` | veraPDF が入っていないか動かない → `PDF_VERIFY_VERAPDF` を設定するか、`engine: "native"`（適合を証明できない一部の規則だけを見る）を使う | `true` |
| `VERAPDF_NO_RESULT` | veraPDF は動いたが、検証の結果を返さなかった。合格でも `INTERNAL_ERROR` でもない | `false` |

### pdf-spec-mcp

| `code` | 使う状況・対処 | `retryable` |
|---|---|---|
| `REGISTRY_ERROR` | 仕様書のフォルダーが設定されていないか読めない。`next_actions` に従う（`PDF_SPEC_DIR` を設定する） | `false` |
| `CONTENT_ERROR` | コードとしては残っているが、0.14.0 から返す箇所は無い | `false` |
| `PREREQUISITE_ERROR` | ツールに要る仕様書や部品が無い。`next_actions` に入れるものが書いてある | `false` |

0.14.0 から、引数が指しているのに存在しないものは、共通の `INVALID_ARGUMENT`（`retryable: true`）で返します。知らない `spec` の id（`next_actions` は `list_specs` を示します）、無い節（`get_section`・`get_requirements`）、範囲外の `table_index`（`get_tables`）、ISO 32000-2 / PDF 1.7 以外の仕様書への `get_definitions` です。0.13.x までは `REGISTRY_ERROR` か `CONTENT_ERROR` でした。

## `detail` の項目名

`detail` の項目名は camelCase で、同じ意味の項目には reader・verify・writer で同じ名前を使います（`inputDirs`・`outputDir`・`configPath`・`sizeBytes`・`limitBytes`・`envVar` など。pdf-agent-stack `docs/specs/06` §2.3）。

reader は 0.36.0 まで snake_case で返していました。0.36.1 は、新しい名前と旧名の両方を同じ値で返します。旧名は 0.37.0 で外す予定です（pdf-reader-mcp の CHANGELOG）。`detail` を読むときは、新しい名前を読み、無ければ旧名を読んでください。

| サーバー | 旧名 | いまの名前 |
|---|---|---|
| reader | `input_dirs` / `output_dir` / `config_path` | `inputDirs` / `outputDir` / `configPath` |
| reader | `size_bytes` / `limit_bytes` / `env_var` | `sizeBytes` / `limitBytes` / `envVar` |
| reader | `redirected_from`（`read_url`） | `redirectedFrom` |

最上位の項目（`next_actions` など）と、`next_actions[].example` のキー（`file_path` など、ツールの引数の名前）は変わっていません。

## 旧い名前（外した）

verify 0.33.x と spec 0.12.x は移行の版で、新しいコードを返しながら、旧名を `detail.legacyCode` に残していました。**verify 0.34.0 と spec 0.13.0 で旧名を外しました。** 分岐は `code` で行ってください。旧名を読んでいた場合は、次のように置き換えてください。

| サーバー | 旧名 | いまの名前 | 外した版 |
|---|---|---|---|
| verify | `FILE_NOT_FOUND` | `DOC_NOT_FOUND` | 0.34.0 |
| verify | `PARSE_FAILED` | `INVALID_PDF` | 0.34.0 |
| verify | `MISSING_PATH` / `RELATIVE_PATH` / `NOT_A_FILE` / `INVALID_FLAVOUR` | `INVALID_ARGUMENT`（旧名は `detail.reason` にある） | 0.34.0 |
| verify | `message` / `suggestion` | `error` / `hint` | 0.34.0 |
| spec | `VALIDATION_ERROR` | `INVALID_ARGUMENT` | 0.13.0 |
