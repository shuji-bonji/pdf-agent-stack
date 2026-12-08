# SETUP — Grok Build 環境インベントリ（2026-12）

- 実施日時: 2026-12-08 01:52–01:56 JST（セッション開始は 2026-12-07 23:34:28 JST）
- 追跡: `eval/trial-2026-12/grok-build-instructions.md` の Part 0 のみ。ここで止め、Part A には進んでいない
- このセッションの CWD: `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack`（`prompt_context.json` の `working_directory`）。作業場 `eval/hosts/grok-build` ではない
- `grok inspect` は CWD を作業場にして実行した。`projectRoot` は git ルート `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/`、`projectTrusted` は `false`、`projectInstructions` は `[]`
- このセッションの `prompt_context.json` の `agents_md_files` は `[]`。作業場の `AGENTS.md` は自動では載っていない。本文は指示に従って読んだ
- 製品コード・`~/.grok/config.toml`・プラグインの有効状態・git は変更していない
- 出力の読み替え: スモーク PDF は `fixtures/generated/2026-12/smoke.pdf`。2026-09 の `fixtures/generated/smoke.pdf` は mtime `Sep 16 08:36:23 2026`、6272 バイトのまま

## 1. ホスト

| 項目 | 実測 |
| --- | --- |
| OS | macOS 26.7.3（Build 25G342）arm64 |
| Node.js | v24.16.0 |
| npx | あり。`/Users/bonji/.nvm/versions/node/v24.16.0/bin/npx`、版 11.13.0 |
| Grok Build | `grok --version` と `grok inspect` の `grokVersion`: `1.0.104 (c886b8920efa) [stable]`、channel `stable` |
| モデル | セッション `summary.json` の `current_model_id`: `grok-4.7`。`system_prompt_label`: `Grok 4.7` |
| 推論 | 同じ `summary.json` の `reasoning_effort`: `high` |
| 承認 | `~/.grok/config.toml` の `[ui]` `permission_mode` = `always-approve`。この Part 0 では変更していない |
| セッション ID | `01a250ed-729a-7bf2-b29f-30653c02fef8` |

接続中の 4 プロセスは、このセッションの `grok`（pid 6735、親は pid 6508 の zsh）の子。起動時刻は `Mon Dec 7 23:34:28 2026`。同じマシン上の Claude.app 由来の `npx` と `mcp/*/dist/index.js` は、親が違い、このセッションの呼び出し先ではない。

## 2. 起動した版

期待値（2026-12-08 01:35 JST）は pdf-reader-mcp 0.32.0 / pdf-verify-mcp 0.35.1 / pdf-writer-mcp 0.31.1 / pdf-spec-mcp 0.14.0。`npm view`、起動中プロセスが読む npx キャッシュの `package.json`、`McpServer` に渡している `name` / `version` は、4 つともこの期待値と一致した。initialize 応答の JSON そのものは別に取得していない。`serverInfo` は、そのプロセスが実行しているパッケージのコンストラクタ引数である。

| 接続名 | 登録 | serverInfo.name | serverInfo.version | 起動コマンド | npx キャッシュの package.json |
| --- | --- | --- | --- | --- | --- |
| pdf-reader-mcp | plugin `pdf-reader-mcp` | `pdf-reader-mcp`（`SERVER_NAME`） | 0.32.0（`package.json` の `version`） | `npm exec @shuji-bonji/pdf-reader-mcp@latest`（pid 6817 → node pid 7462） | `@shuji-bonji/pdf-reader-mcp` 0.32.0 |
| pdf-verify | plugin `pdf-verify-mcp` | `pdf-verify-mcp`（`SERVER_NAME`） | 0.35.1 | `npm exec @shuji-bonji/pdf-verify-mcp@latest`（pid 6808 → node pid 7443） | `@shuji-bonji/pdf-verify-mcp` 0.35.1 |
| pdf-writer | plugin `pdf-writer-mcp` | `@shuji-bonji/pdf-writer-mcp`（`PACKAGE_INFO.name`） | 0.31.1 | `npm exec @shuji-bonji/pdf-writer-mcp@latest`（pid 6796 → node pid 7270） | `@shuji-bonji/pdf-writer-mcp` 0.31.1 |
| pdf-spec | config `~/.grok/config.toml` の `[mcp_servers.pdf-spec]` | `@shuji-bonji/pdf-spec-mcp`（`PACKAGE_INFO.name`） | 0.14.0 | `npm exec @shuji-bonji/pdf-spec-mcp@latest`（pid 6797 → node pid 7500） | `@shuji-bonji/pdf-spec-mcp` 0.14.0 |

このセッションに渡った instructions の先頭も同じ自己申告である。`pdf-reader-mcp v0.32.0`、`pdf-verify-mcp v0.35.1`、`@shuji-bonji/pdf-writer-mcp v0.31.1`、`@shuji-bonji/pdf-spec-mcp v0.14.0`。

### npm view（2026-12-08 01:52 JST）

```text
@shuji-bonji/pdf-reader-mcp 0.32.0
@shuji-bonji/pdf-writer-mcp 0.31.1
@shuji-bonji/pdf-verify-mcp 0.35.1
@shuji-bonji/pdf-spec-mcp 0.14.0
```

公開版と、起動している npx キャッシュの版の差は無かった。

### tools/list の件数

`grok mcp list-tools <接続名>`。期待は reader 18・verify 7・writer 20・spec 8。件数は 4 つとも一致し、過不足は無い。

pdf-reader-mcp（18）: `compare_structure`、`extract_structured_text`、`extract_tables`、`get_metadata`、`get_page_count`、`inspect_annotations`、`inspect_catalog`、`inspect_fonts`、`inspect_signatures`、`inspect_structure`、`inspect_tags`、`locate_objects`、`read_images`、`read_text`、`read_url`、`render_page`、`search_text`、`summarize`

pdf-verify（7）: `detect_pades_level`、`evaluate_policy`、`identify_conformance`、`validate_clauses`、`validate_conformance`、`verify_integrity`、`verify_signatures`

pdf-writer（20）: `add_annotation`、`add_bookmarks`、`add_watermark`、`attach_file`、`create_markdown_pdf`、`create_table_pdf`、`create_text_pdf`、`delete_pages`、`ensure_pdfa`、`ensure_tagged`、`extract_pages`、`fill_form`、`flatten_form`、`merge_pdfs`、`reorder_pages`、`rotate_pages`、`set_metadata`、`split_pdf`、`stamp_page_numbers`、`tag_form_fields`

pdf-spec（8）: `compare_versions`、`get_definitions`、`get_requirements`、`get_section`、`get_structure`、`get_tables`、`list_specs`、`search_spec`

## 3. 登録の重なり

`grok inspect` の plugins は 30 件、すべて `enabled: true`。内訳は次のとおり。

- Direct installs: `grok plugin list` が 16 件。パスは `~/.grok/installed-plugins/`。PDF 系はここにある
- shuji-bonji の Claude キャッシュ: `~/.claude/plugins/cache/shuji-bonji/` が 13 件（deepl-glossary-translation、epsg-mcp、factcheck、houki-egov-mcp、houki-nta-mcp、houki-research、ifc-core-mcp、media-literacy-check、rfcxml-mcp、spec-compliance-skills、w3c-mcp、web-compat-mcp、xcomet-mcp）
- ほか 1 件: `frontend-design`（`claude-plugins-official`）

13 件の側に pdf-reader、pdf-verify、pdf-writer、pdf-spec は無い。

`grok mcp list --json` は plugin の MCP を出さない。出たのは config.toml の 2 件だけである。

```json
[
  {
    "name": "pdf-spec",
    "enabled": true,
    "scope": "user",
    "command": "npx",
    "args": ["-y", "@shuji-bonji/pdf-spec-mcp@latest"]
  },
  {
    "name": "pdf-writer-dev",
    "enabled": false,
    "scope": "user",
    "command": "node"
  }
]
```

`grok inspect` の `mcpServers` は 17 件。PDF 系は各 1 件。

| サーバー | 登録の数 | inspect に出た出典 | このセッションが呼ぶもの |
| --- | --- | --- | --- |
| pdf-reader | 1 | plugin `pdf-reader-mcp`（`~/.grok/installed-plugins/pdf-reader-mcp-e88f0d3a`）。plugin.json のサーバ名は `pdf-reader-mcp`、起動は `npx -y @shuji-bonji/pdf-reader-mcp@latest`。env は無し | その plugin。版 0.32.0 |
| pdf-verify | 1 | plugin `pdf-verify-mcp`。サーバ名は `pdf-verify`。env は無し | その plugin。版 0.35.1 |
| pdf-writer | 1 が接続。もう 1 件は無効 | plugin `pdf-writer-mcp`。サーバ名は `pdf-writer`。env は無し。config の `[mcp_servers.pdf-writer-dev]` は `enabled = false` で、inspect の `mcpServers` に無い | plugin 側。版 0.31.1。`pdf-writer-dev`（ローカルの `dist/index.js`）は呼ばれていない |
| pdf-spec | 同名が 2 件 | plugin `pdf-spec-mcp` は `enabled: true` で、plugin.json のサーバ名も `pdf-spec`、env は `"PDF_SPEC_DIR": "${PDF_SPEC_DIR}"`。inspect の `mcpServers` に出る pdf-spec の `source` は `{"type":"configToml","path":"/Users/bonji/.grok/config.toml"}` だけ | config 側。起動プロセスの環境変数 `PDF_SPEC_DIR` は config の絶対パスと一致し、`list_specs` は `totalSpecs` 17。版は plugin の package.json も npm の `@latest` も 0.14.0 で、呼ばれたバイナリの版の差は無い |

`~/.grok/config.toml` の `[mcp_servers.*]` のうち PDF 系は次の 2 件。

| 節 | `enabled` |
| --- | --- |
| `[mcp_servers.pdf-spec]` | ファイルに `enabled` キーは無い。`grok mcp list --json` は `"enabled": true` |
| `[mcp_servers.pdf-writer-dev]` | `enabled = false` |

`[plugins].enabled` には `pdf-read` と `user/0de2cfe1/pdf-read` の両方がある。後者は「4. Skill」に書く。

## 4. Skill と subagent

`grok inspect` の skills は 49、agents は 4。PDF Agent Stack の期待値は pdf-read 0.2.4 / pdf-trust 0.8.4 / pdf-publish 0.8.1 / pdf-specialist 0.7.1。plugin.json の `version` は 4 つとも一致した。SKILL.md の frontmatter に版の欄は無い。

| 名前 | 種別 | 版 | 発見 | 出典 |
| --- | --- | --- | --- | --- |
| pdf-read | Skill | 0.2.4 | あり。inspect では 1 件 | plugin `pdf-read`。`grok plugin details pdf-read` は git `https://github.com/shuji-bonji/pdf-read-skill.git`、updated `2026-12-07T16:31:41Z`。パスは `/Users/bonji/.grok/installed-plugins/pdf-read-skill-f6fce5c8/skills/pdf-read/SKILL.md` |
| pdf-trust | Skill | 0.8.4 | あり。1 件 | plugin `pdf-trust`（`pdf-trust-skill-0f9b0032`）。updated `2026-12-07T16:31:47Z` |
| pdf-publish | Skill | 0.8.1 | あり。1 件 | plugin `pdf-publish`（`pdf-publish-skill-3bf31451`）。updated `2026-12-07T16:31:40Z` |
| pdf-specialist:pdf-specialist | Agent | 0.7.1 | あり | plugin `pdf-specialist`（`pdf-specialist-plugin-e6567d49/agents/pdf-specialist.md`）。updated `2026-12-07T16:31:46Z`。frontmatter の `name` は `pdf-specialist` |
| pdf | Skill | plugin.json は無い | あり。上の pdf-read とは別名 | bundled。`/Users/bonji/.grok/bundled/skills/pdf/SKILL.md`。`userInvocable` は `false` |

同じ名前の Skill が inspect に 2 件出たものは無い。`[plugins].enabled` の `user/0de2cfe1/pdf-read` は、`grok plugin details user/0de2cfe1/pdf-read` が `Plugin "user/0de2cfe1/pdf-read" not found` を返した。`grok plugin list` と inspect の skills にこの ID は無い。

builtin の agent は `general-purpose`、`explore`、`plan`。PDF 系の agent は `pdf-specialist:pdf-specialist` の 1 件。

agent 定義の `tools` は `mcp__plugin_pdf-reader-mcp_pdf-reader-mcp__*`、`mcp__plugin_pdf-spec-mcp_pdf-spec__*`、`mcp__plugin_pdf-verify-mcp_pdf-verify__*`、`mcp__plugin_pdf-writer-mcp_pdf-writer__*` と `Read`。このセッションで MCP ツールを呼ぶときの名前は `<接続名>__<ツール名>`（例: `pdf-reader-mcp__get_page_count`）である。委譲したときに subagent から見える名前は、Part 0 では未実施。

## 5. 環境変数

「設定した場所」は config と plugin.json。「届いたか」はツール応答を正とし、接続中プロセスの環境変数は突き合わせに使った。config に書いてあることだけでは届いたと判断していない。

| 変数 | 設定した場所 | 接続中プロセス | ツール応答 |
| --- | --- | --- | --- |
| `PDF_SPEC_DIR` | `[mcp_servers.pdf-spec.env]` に絶対パス。plugin 側は `"${PDF_SPEC_DIR}"` だが、接続されているのは config 側 | pid 7500 にあり、値は config の絶対パス | 届いた。`list_specs` は `REGISTRY_ERROR` ではない |
| `PDF_WRITER_FONT` | 無効な `[mcp_servers.pdf-writer-dev.env]` にだけある。接続中の plugin `pdf-writer` の plugin.json に env は無い | pid 7270 に無い | 届いていない。下の `FONT_REQUIRED` |
| `PDF_VERIFY_VERAPDF` | config にも、plugin `pdf-verify` の plugin.json にも無い | pid 7443 に無い | 変数としては届いていない。PATH 上の veraPDF は使われた。下の `authoritativeValidation` |
| `PDF_VERIFY_TRUST_ANCHORS` | config にも plugin.json にも無い。作業場の `trust-anchors/` は空（エントリ 0） | pid 7443 に無い | 届いていない。`trust.status` は `not_evaluated` |
| `PDF_READER_MAX_FILE_SIZE_MB` | 接続中サーバの plugin.json にも config にも無い | pid 7462 に無い | 未設定。スモークの応答にこの名前は出ない |
| `PDF_READER_MAX_DOWNLOAD_SIZE_MB` | 同上 | pid 7462 に無い | 未設定 |
| `PDF_READER_CONCURRENCY` | 同上 | pid 7462 に無い | 未設定 |
| `PDF_READER_RENDER_TIMEOUT_MS` | 同上 | pid 7462 に無い | 未設定 |

reader の 4 変数は、公開 README が挙げる名前である。Part 0 のツール応答は値を返さない。未設定の判断は、接続中プロセスの環境にキーが無いことによる。

### PDF_SPEC_DIR — `list_specs`

`totalSpecs`: `17`。id: `iso32000-2`、`iso32000-2-2020`、`pdf17`、`pdf17old`、`ts32001`、`ts32002`、`ts32003`、`ts32004`、`ts32005`、`pdfua1`、`pdfua2`、`tagged-bpg`、`wtpdf`、`declarations`、`an001`、`an002`、`an003`。

`unrecognizedFiles`: `["Deriving_HTML_from_PDF_1-2.pdf"]`。

`coverage.gaps` の standards: PDF/A は `ISO 19005-1`、`ISO 19005-2`、`ISO 19005-3`、`ISO 19005-4`。PAdES は `ETSI EN 319 142-1`、`ETSI EN 319 142-2`。本文は書いていない。各 spec の `pages` と `outlineEntries` は、この応答ではすべて `null`。

### PDF_WRITER_FONT — `create_text_pdf`（fontPath 無し）

入力: `text` = `Hello 日本語`、`outputPath` = `fixtures/generated/2026-12/smoke.pdf`、`fontPath` 無し。

```json
{
  "code": "FONT_REQUIRED",
  "retryable": true,
  "error": "The text contains characters the standard font (Helvetica, WinAnsiEncoding) cannot encode: \"日\" (U+65E5), \"本\" (U+672C), \"語\" (U+8A9E). No embeddable font was provided.",
  "detail": { "characters": ["U+65E5", "U+672C", "U+8A9E"], "count": 3 },
  "next_actions": [{ "action": "retry_with_fontPath" }]
}
```

この呼び出しではファイルはできていない。指示どおり `fontPath` に `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/mcp/pdf-writer-mcp/NotoSansJP-Regular.otf` を付けて再試行し、スモークのファイルができた（手順 7）。

### PDF_VERIFY_VERAPDF — `validate_conformance`

入力: 手順 7 の smoke.pdf、`engine` = `auto`、`response_format` = `json`。flavour は省いた。

`authoritativeValidation` のキーは `performed`、`validator`、`path`、`version`。指示書が挙げる `authoritativeValidation.engine` と `authoritativeValidation.reason` は、この成功応答には無い。`engine` は応答の最上位にある。

```json
{
  "engine": "verapdf",
  "authoritativeValidation": {
    "performed": true,
    "validator": "verapdf",
    "path": "/opt/homebrew/bin/verapdf",
    "version": "1.30.0"
  },
  "flavour": "PDF/A-2b",
  "compliant": false
}
```

`notes` の該当行: `Validated by veraPDF (/opt/homebrew/bin/verapdf, version 1.30.0) — authoritative result.` と `Document declares no PDF/A identification; validating against PDF/A-2b as a baseline.`

変数 `PDF_VERIFY_VERAPDF` はプロセスに無い。使われた実体は PATH の `/opt/homebrew/bin/verapdf`（symlink の先は `/opt/homebrew/Cellar/verapdf/1.30.4/bin/verapdf`）。`verapdf --version` の表示は `veraPDF 1.30.0`、Built `Mon Nov 09 15:19:00 JST 2026`。`brew info` の Installed は `1.30.4`。ツールが返した `version` は CLI の表示 `1.30.0` と一致する。

`compliant: false` は、宣言の無いスモーク PDF を PDF/A-2b として測った結果である。`failedRules` は 3、`passedRules` は 141、`checkedRules` は 144。適合の主張には使わない。

### PDF_VERIFY_TRUST_ANCHORS — `verify_signatures`

入力: `fixtures/incoming/contract-like-signed.pdf`、`response_format` = `json`。`trust_anchors` は渡していない。

署名フィールドは 2 件。`Sig1` の `verdict` は `valid`、`isDocumentTimestamp` は `false`。`Timestamp-938ea022-8782-4761-b0a2-a5ba44d069e4` の `verdict` は `valid`、`isDocumentTimestamp` は `true`。

`Sig1` の trust:

```json
{
  "status": "not_evaluated",
  "detail": "No trust anchors provided (trust_anchors parameter or PDF_VERIFY_TRUST_ANCHORS).",
  "certificatePath": null,
  "chainRevocation": null
}
```

文書タイムスタンプ側の `trust.status` も `not_evaluated` で、`detail` は `null`。`Sig1` の `revocation.status` は `unknown`。

## 6. 検体

`fixtures/incoming/` の 11 本。md5 は MD5。`gazette-or-gov.pdf` の期待 md5 `3fa16c47132a88dbdea774b445c881d7` と、バイト数 139503 は一致した。`batch-gov.pdf` も同じ md5・同じバイト数。

| ファイル | バイト数 | md5 |
| --- | --- | --- |
| batch-gov.pdf | 139503 | 3fa16c47132a88dbdea774b445c881d7 |
| batch-plain-invoice.pdf | 26521 | abbb91ba46e53ffe328c80da92f7d322 |
| batch-tampered.pdf | 52710 | c6650fabb961b81c736c688c31230a4e |
| batch-ua-report.pdf | 26456 | fa0a71cbf7465dd4c33f9e0b4fc77128 |
| batch-unsigned-contract.pdf | 29027 | 0a6763ec7284ba23fd173f90a0adb1b2 |
| contract-like-signed.pdf | 52710 | 3076f0d9052acd1e6940721cbab1fbe1 |
| contract-unsigned.pdf | 29027 | 0a6763ec7284ba23fd173f90a0adb1b2 |
| gazette-or-gov.pdf | 139503 | 3fa16c47132a88dbdea774b445c881d7 |
| long-report.pdf | 1042075 | 72a7e2bf5827438029e338b4d0ebd78c |
| scan-like.pdf | 14799 | 89980e9d66af63a9f95fe44c2f56a6b7 |
| scan-no-text-layer.pdf | 78447 | 60c6e670f6ade665ac93f12e8e50ec74 |

`contract-unsigned.pdf` と `batch-unsigned-contract.pdf` の md5 は同じ `0a6763ec7284ba23fd173f90a0adb1b2`。`contract-like-signed.pdf` と `batch-tampered.pdf` のバイト数はどちらも 52710 で、md5 は違う。

## 7. スモーク 4 件

Skill は使っていない。MCP を直接呼んだ。`00-grok-build-setup.md` の「`pageCount` が 1」は、既定の `get_page_count` には当てはまらない。

| サーバー | 入力 | 実際 |
| --- | --- | --- |
| pdf-writer | `create_text_pdf`。`text` = `Hello 日本語`、`outputPath` = `fixtures/generated/2026-12/smoke.pdf`。1 回目は `fontPath` 無し | `code` = `FONT_REQUIRED`（手順 5）。ファイルはできない |
| pdf-writer | 同じ入力に `fontPath` = `.../mcp/pdf-writer-mcp/NotoSansJP-Regular.otf` | `pageCount` 1、`bytes` 6272、`font` `NotoSansJP-Regular.otf`、`output.pdfVersion` `1.7`、`output.declares` `{}`、`path` は上記 outputPath。mtime `Dec 8 01:55:37 2026`、サイズ 6272 |
| pdf-reader | そのファイルに `get_page_count`。`response_format` は渡していない | 応答本文は `1`。オブジェクトではなく、数値だけ |
| pdf-verify | 同じファイルに `identify_conformance`。`response_format` = `json` | JSON が返った。`hasXmp` `false`、`pdfA` `null`、`pdfUa` `null`、`pdfVersion` `1.7`。`notes` に `This tool identifies declared conformance only; it does not validate actual conformance.` |
| pdf-spec | `list_specs`（引数なし） | `totalSpecs` 17。id は手順 5。`REGISTRY_ERROR` ではない |

`identify_conformance` は `response_format: "json"` を付けて呼んだ。付けない既定の形は、この Part 0 では未実施。

## 8. このホストでは測れない、または条件が付く項目

- 接続中の writer に `PDF_WRITER_FONT` は届かない。日本語は呼び出しの `fontPath` が要る
- `PDF_VERIFY_TRUST_ANCHORS` は届かない。`trust-anchors/` は空。署名の `trust.status` は `not_evaluated` のままになる
- `PDF_VERIFY_VERAPDF` は未設定。PATH の veraPDF 1.30.0（Homebrew のディレクトリ名は 1.30.4）が `engine: "auto"` で使われる。変数が無いことと、検証が回らないことは別である
- reader の 4 つの環境変数は未設定。上限を変えた測定は、設定を変えない限り Part B1 では未実施になる
- 作業場の `AGENTS.md` は、このセッションの Project Instructions に入っていない。`projectTrusted` は `false`。信頼設定は変えていない
- このセッションの CWD はリポジトリルートである
- ISO 規格の本文は再配布しない。`list_specs` に載った id と gaps の規格番号だけを書いた
- 製品コードは変更していない
