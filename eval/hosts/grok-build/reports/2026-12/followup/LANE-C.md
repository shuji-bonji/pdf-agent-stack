# レーン C — 所見 74 行と、検索の外れ 56 行

## 初めに

- 開始した日時: 2026-12-09 03:04:24 JST。この時刻は、このセッションでレーン C の作業に入ったときに `date` が返した値である。途中でコンテキストが続きのセッションに移った。報告書を書いたのはその続きである。
- Grok Build の版: `grok --version` は `1.0.106 (f5c6f2a85b5a) [stable]`。モデルの名前: Grok 4.7。セッションの文面に推論の設定は無いので、ここには書かない。
- 前のセッションのメモリは、開始時のコンテキストにあった。`~/.grok/memory-v2/` のワークスペース索引が、次の題名を列挙していた。本文はその索引には入っていなかった。
  - `topics/grok-build-eval.md`
  - `topics/pdf-mcp-errors.md`
  - `topics/contract-like-signed.md`
  - `topics/pdf-spec-sections.md`
  - `topics/pdf-verify-b3.md`
  - `topics/long-report-pdf.md`
  - `topics/parenttree-b2-12.md`
- `topics/grok-build-eval.md` の本文は、この会話の前半で `read_file` によりコンテキストに入った。このレーンに関係する項目は次のとおりである。作業の根拠には使っていない。表の値は `FINDINGS.md`、`PART-C.md`、`tool-descriptions.json` から取った。
  - `search_tool` のクエリ `pdf-verify evaluate_policy` と `evaluate_policy pdf-verify` では、1 件目が `pdf-spec` の `get_requirements`（score `17.058…`）で、`evaluate_policy` ではない、という記録。ツール名そのものをクエリにすると 1 件目になる、という記録。
  - `get_requirements` の説明の末尾が `use pdf-verify-mcp (validate_conformance / evaluate_policy).` である、という記録。
  - F-28。`total_hidden_tools` 378。`read_text` のクエリで `summarize` が先に出る、という記録。
  - Part B の B3（G-43 から G-45）と B4・B5（G-46 から G-48）。PART-C の追記状況。pdf-read の説明が `画像経…` で切れる、という記録。
- MCP のツールと `search_tool` は、このレーンでは呼んでいない。

行数の確認。C-1 の表は `FINDINGS.md` の G-01 から G-74 で 74 行。C-3 の表は `PART-C.md` の C4 の表（5961 行から 6016 行）で 56 行。どちらも下の表の行数と一致した。

## C-1

`FINDINGS.md` の表（11 行から 84 行）を 1 行ずつ写した。行数は 74 行である。

「再現の材料」の決め方。`FINDINGS.md` のその行と、その行が指す節（`UCxx.md`、`PART-B.md`、`PART-C.md`）の両方に、入力（ファイルまたは文書のパス）、引数、応答のフィールド名と値があるとき「そろっている」。ファイルを入力にする行で、2026-12-09 の `stat` でそのパスが無いとき「検体が今は無い」。引数の記録が無いとき「引数が無い」。応答の引用が片方に無いとき「応答の引用が無い」。この 4 つのうち、当てはまったのは「検体が今は無い」が G-33 の 1 行だけで、残り 73 行は「そろっている」である。

G-33 の検体 `fixtures/generated/2026-12/b1/over-limit.pdf` は、2026-12-09 の `stat` でパスが無かった。`FINDINGS.md` と `PART-B.md` の B1-8 には、ファイルがあったときの `code` `FILE_TOO_LARGE` の引用が残っている。

「2026-11 の所見」は、`FINDINGS.md` がその行に書いている文を写した。このセッションで F-01 から F-33 と突き合わせ、`FINDINGS.md` のその行には名前が無く、同じ検体または同じツールの応答の形だと見たものは「（今回の突き合わせ）」と付けた。見なかった F は空欄である。

| ID | 対象 | ツール・ファイル | 種別 | 起きたこと | 再現の材料 | 同じ事象の行 | 2026-11 の所見 | すでにある Issue |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G-01 | pdf-verify-mcp | `validate_conformance` | MCP の応答 | flavour を省いた呼び出しは `code` `ENCRYPTED_PDF` で、`compliant` は無い。 | そろっている | G-26、G-71、G-72 |  |  |
| G-02 | サイト | `site/docs/ja/use-cases/incoming-audit.md` | 文書 | `verify_integrity` の `changeClass` は `signature`、`role` は `document timestamp` で、サイトの表は `unknown` のままである。 | そろっている | なし | F-24 は直っていた |  |
| G-03 | pdf-trust | houki-egov `get_law`、pdf-trust の government 参照 | Skill の編成 | 法令は法律名だけで、条が無い。 | そろっている | なし |  |  |
| G-04 | Grok Build | `search_tool` | ホスト適合 | `extract_structured_text` を含むクエリの 1 件目は `summarize` で、UC10 の先頭は `pdf-writer__ensure_pdfa` である。 | そろっている | G-51、G-54、G-55、G-56、G-57、G-58、G-59、G-60 | F-28 と同じ |  |
| G-05 | pdf-reader-mcp | `inspect_tags` | MCP の応答 | `inspect_tags` の JSON に `scope` が無く、`isTagged` は `true`、`totalElements` は `20` である。 | そろっている | なし |  |  |
| G-06 | 指示書、pdf-writer-mcp | `ensure_pdfa` | 文書 | 応答に `wasDeclared` は無く、フィールドは `previousDeclaration` である。 | そろっている | G-40 | F-31 は直っていた |  |
| G-07 | pdf-writer-mcp | `ensure_pdfa` | MCP の応答 | `flavour` `pdfa-4f` は `code` `INVALID_ARGUMENT` で、error は「pdfa-4f would set the header to PDF 2.0, which PDF/UA-1 does not allow」である。 | そろっている | G-09 | F-19 は直っていた |  |
| G-08 | Grok Build、pdf-writer-mcp | pdf-writer-mcp の `instructions` | ホスト適合 | 見えたのは 2033 字で、末尾は `With tagged: true it declares PDF/UA-2 instead of PDF/UA-… [truncated]` である。 | そろっている | G-29、G-30、G-31、G-62 |  |  |
| G-09 | 指示書 | 指示書の想定「PDF/A-4 指定 + 非 PDF/A 添付は `pdfa-4f`」 | 文書 | 入力がすでに PDF/UA-1 なので、`pdfa-4f` は添付の中身を見る前に `INVALID_ARGUMENT` になる。 | そろっている | G-07 |  |  |
| G-10 | pdf-spec-mcp | `get_requirements`（`spec` `pdfua1`） | 文書 | `R-7.1-3` の文と veraPDF の `ISO 14289-1:2014 7.1-3` の `description` は違う。 | そろっている | なし |  |  |
| G-11 | pdf-writer-mcp | `ensure_tagged` | MCP の応答 | `addedRequirements` は `[]`、`requirementsChanged` は `false` で、CLAIMS の warning が残る。 | そろっている | なし | F-20 は直っていた |  |
| G-12 | サイト | `site` の `spec-research.md`、`search_spec` | 文書 | `query` `ISO 19005` の `totalResults` は `6` で、`query` `B-LTA` の `totalResults` は `0` である。 | そろっている | なし |  |  |
| G-13 | pdf-spec-mcp | `list_specs` | MCP の応答 | `unrecognizedFiles` に `Deriving_HTML_from_PDF_1-2.pdf` があり、`pages` は `pdfua1` 以外 `null` である。 | そろっている | なし | F-27 は直っていた |  |
| G-14 | 指示書 | 指示書 UC06 の想定表「全件 caution」 | 文書 | `human_review_required` は 2、`reject` は 1、`use_with_caution` は 8、`trust_and_use` は 0 である。 | そろっている | なし |  |  |
| G-15 | サイト | `site` の `batch-audit.md` | 文書 | `trust_and_use` は `selfmade-ca2.pem` を渡した例で、incoming の 11 本にアンカー無しでは出ていない。 | そろっている | なし |  |  |
| G-16 | pdf-verify-mcp | `verify_signatures`、`verify_integrity` | MCP の応答 | 文書タイムスタンプの notes は `possible tampering` で、`verdict` は `reject`、ruleId は `POL-REJECT-INVALID` である。 | そろっている | なし |  |  |
| G-17 | pdf-trust | pdf-trust の一括と `references/contract.md` | Skill の編成 | 未署名 2 件は `signatureCount` `0` かつ `incrementalUpdateCount` `0` で、`chainStop.kind` が `complete` なので `verify_integrity` を未実施にした。 | そろっている | なし |  |  |
| G-18 | pdf-read | pdf-read 0.2.4 の Phase 0、`summarize` | Skill の編成 | `scope` は 5 項目で、5 件目は `xmpDeclarations.status` `read` であり、Skill の表は 4 つの読みである。 | そろっている | なし |  |  |
| G-19 | サイト、pdf-read | `site/docs/ja/skills/pdf-read.md` | 文書 | サイトは暗号化を見たら停止と書き、Skill 0.2.4 は空の利用者パスワードなら停止しないと書く。 | そろっている | なし |  |  |
| G-20 | pdf-reader-mcp | `summarize.next`、`search_text` | MCP の応答 | `next` は `[]` で、`search_text` の `支払条件` は `totalMatches` `2`、`検収` は `totalMatches` `3` である。 | そろっている | なし |  |  |
| G-21 | pdf-reader-mcp | `extract_structured_text` | MCP の応答 | `text` は「請求元: 架空電帳商事株式会社請求先: 架空保存工業株式会社登録番号: T0000000000000」で、行の区切りが落ちている。 | そろっている | なし |  |  |
| G-22 | 指示書 | 指示書 UC08 の手順 | 文書 | 手順の図は `pdfa-3b` だけで、`output.declares.pdfua` は `1` である。 | そろっている | なし |  |  |
| G-23 | 指示書、pdf-publish | 指示書 UC09 と pdf-publish の `SKILL.md` | 文書 | Skill は `ensure_pdfa` と `validate_conformance` を不可分と書き、UC の前半は呼ぶなと書く。 | そろっている | なし |  |  |
| G-24 | pdf-writer-mcp | `create_text_pdf` | MCP の応答 | `FONT_REQUIRED` の `next_actions[0].action` は `retry_with_fontPath` だけである。 | そろっている | G-68、G-73 |  |  |
| G-25 | pdf-writer-mcp | `ensure_pdfa` | MCP の応答 | `declarationRisks[0].code` は `FONT_NOT_EMBEDDED` で、`affected` は `Helvetica (Type1)` である。 | そろっている | G-41 |  |  |
| G-26 | pdf-verify-mcp | `validate_conformance` | MCP の応答 | `code` は `ENCRYPTED_PDF` で、error は `Document is encrypted; veraPDF cannot validate PDF/A against the file as received` である。 | そろっている | G-01、G-71、G-72 |  |  |
| G-27 | pdf-writer-mcp | `set_metadata` | MCP の応答 | 1 回目の `code` は `ENCRYPTED_PDF` で、`detail.keyDerived` は `true`、`next_actions` は無い。 | そろっている | G-49 | F-21 は直っていた。F-08 は直っていた |  |
| G-28 | 指示書 | 指示書 UC10 の想定「鍵なしでは本文が取れない」 | 文書 | この官報は `detail.keyDerived` `true` で、`textExtractability` は `not_extractable` である。 | そろっている | なし |  |  |
| G-29 | Grok Build、pdf-reader-mcp | pdf-reader-mcp の `instructions` | ホスト適合 | 見えたのは 2033 字で、末尾は `locate_objects turns an object number into a p… [truncated]` である。 | そろっている | G-08、G-30、G-31、G-62 |  |  |
| G-30 | Grok Build、pdf-verify-mcp | pdf-verify-mcp の `instructions` | ホスト適合 | 見えたのは 2033 字で、末尾は `A "valid" verdict without trust_anc… [truncated]` である。 | そろっている | G-08、G-29、G-31、G-62 |  |  |
| G-31 | Grok Build | `system_prompt.txt`、`prompt_context.json`、ユーザーガイド | ホスト適合 | `prompt_context.json` に `instructions` のフィールドは無く、`initialize` の JSON-RPC 応答はセッションのファイルからは取れていない。 | そろっている | G-08、G-29、G-30、G-62 |  |  |
| G-32 | pdf-reader-mcp | `inspect_tags` ほか、`truncated.pdf` | MCP の応答 | 途中で切れた PDF は 9 ツールが `code` `INVALID_PDF`、8 ツールが成功の JSON で、`inspect_tags` の `isTagged` は `false` である。 | そろっている | G-43、G-48 | F-05・F-06 の `INTERNAL_ERROR` は、空と非 PDF では直っていた |  |
| G-33 | pdf-reader-mcp | `get_page_count`、`read_text` | MCP の応答 | `code` は `FILE_TOO_LARGE` で、error は `The file is 201 MiB, over this server's limit of 200 MiB` である。 | 検体が今は無い | なし |  |  |
| G-34 | pdf-reader-mcp | `inspect_catalog` | MCP の応答 | `outlines.truncated` は `false` で、トップの `truncation.truncated` は `true`、`path` は `outlines.items` である。 | そろっている | G-35、G-36 |  |  |
| G-35 | pdf-reader-mcp | `inspect_annotations` | MCP の応答 | JSON に `scope` キーは無く、`totalAnnotations` は `22480` である。 | そろっている | G-34、G-36 |  |  |
| G-36 | pdf-reader-mcp | `extract_structured_text` | MCP の応答 | `omittedPages` は無く、`scope` に `notReturnedPages` は無い。 | そろっている | G-34、G-35 |  |  |
| G-37 | pdf-writer-mcp、pdf-reader-mcp | `merge_pdfs`、`get_metadata` | MCP の応答 | warning は `The Info entries Title, Author, Producer were moved to XMP` で、結合後の `producer` は `null` である。 | そろっている | なし |  |  |
| G-38 | pdf-writer-mcp、pdf-verify-mcp | `ensure_tagged`、`identify_conformance` | MCP の応答 | `output.declares` は `{ pdfua: 2 }` で、`pdfA` は `null` であり、pdfaid を落とした文は無い。 | そろっている | なし |  |  |
| G-39 | pdf-writer-mcp、pdf-verify-mcp | `ensure_pdfa`、`validate_conformance` | MCP の応答 | `output.declares` は `{ pdfua: 2, pdfa: "4f" }` で、veraPDF の `pdfa-4f` は `compliant` `false`、`ruleId` は `ISO 19005-4:2020 6.9-5` である。 | そろっている | なし |  |  |
| G-40 | pdf-writer-mcp | `ensure_pdfa` | MCP の応答 | `previousDeclaration` は `{ part: 4, conformance: null }` で、`addedRequirements` は既にある XMP pdfaid を再列挙する。 | そろっている | G-06 |  |  |
| G-41 | pdf-writer-mcp、pdf-verify-mcp | `ensure_pdfa`、`validate_conformance` | MCP の応答 | `declarationRisks[0].code` は `FONT_NOT_EMBEDDED` で、veraPDF の 2 件目 `ISO 19005-4:2020 6.3.3-2` は `declarationRisks` に無い。 | そろっている | G-25 |  |  |
| G-42 | pdf-reader-mcp、pdf-writer-mcp | `inspect_structure`、`locate_objects` | MCP の応答 | `locate_objects` の 68593 と 290182 は `found` `true`、`type` `null`、reason は `No page references this object, so it has no place on any page.` である。 | そろっている | なし |  | `pdf-writer-mcp#41` |
| G-43 | pdf-verify-mcp | 7 ツール（`verify_signatures` ほか）、`truncated.pdf` | MCP の応答 | 5 ツールは成功の JSON で、`validate_clauses` だけ `code` `INVALID_PDF`、`validate_conformance` は `code` `VERAPDF_NO_RESULT` である。 | そろっている | G-32、G-48 |  |  |
| G-44 | pdf-verify-mcp | `validate_conformance` | MCP の応答 | `engine` `auto` の PDF/UA は `engine` `native` のまま `authoritativeValidation.performed` `true`、`compliant` は `null` である。 | そろっている | なし | F-02（今回の突き合わせ）。F-02 は鍵を導けない暗号化でも XMP と OutputIntent を無いと書き `passedRules` に数えた。この行の `pdfua-1` は `performed` `true`、`compliant` `null`、`skippedRules` `11` で、PDF/A は `code` `ENCRYPTED_PDF` である |  |
| G-45 | pdf-verify-mcp | `evaluate_policy` | MCP の応答 | `facts.signatureCount`、`facts.signatures`、`facts.documentTimestampCount` は `null` で、`facts.note` は署名欄を探せなかったと書く。 | そろっている | G-63 | F-03（今回の突き合わせ）。F-03 は `signatures` `[]` と `POL-CAUTION-UNSIGNED` である。この行は 3 フィールドが `null` で、その ruleId は書いていない |  |
| G-46 | pdf-spec-mcp | `get_section` | MCP の応答 | 番号だけの `section` は `code` `INVALID_ARGUMENT` で、error の `Did you mean` は `F.1 General?` である。 | そろっている | なし |  |  |
| G-47 | pdf-writer-mcp、pdf-reader-mcp、pdf-verify-mcp | `set_metadata`、`extract_pages`、`ensure_pdfa`、`get_page_count`、`verify_signatures` | MCP の応答 | 知らないキー `notAParameter` は 4 サーバーとも `Input validation error:` という文字列で、`code` は無い。 | そろっている | なし | F-12 |  |
| G-48 | pdf-writer-mcp | `set_metadata`、`extract_pages`、`ensure_pdfa` | MCP の応答 | 3 ツールとも `code` `INVALID_PDF` で、error は `no startxref keyword found (§7.5.5) (at byte 200)` である。 | そろっている | G-32、G-43 |  |  |
| G-49 | pdf-writer-mcp | `set_metadata` | MCP の応答 | 1 回目の `code` は `ENCRYPTED_PDF` で、復号コピーへの `set_metadata` は `code` `SIGNED_PDF` である。 | そろっている | G-27 | F-21（今回の突き合わせ）。F-21 は 1 回目が `SIGNED_PDF`、案内どおりの再試行が `ENCRYPTED_PDF` である。この行は 1 回目が `ENCRYPTED_PDF`、復号コピーの次が `SIGNED_PDF` である | `pdf-writer-mcp#45`、`pdf-publish-skill#6`、`pdf-writer-mcp#46` |
| G-50 | pdf-reader-mcp | `render_page`、`inspect_annotations` | MCP の応答 | page 1 の Bytes は `2,975` で、`inspect_annotations` の `contents` は `null` である。 | そろっている | G-51 |  |  |
| G-51 | pdf-reader-mcp、Grok Build | `inspect_annotations`、`search_tool`、`qpdf` | MCP の応答 | `contents` は `null` で、2 回の検索の 1 件目はどちらも `pdf-writer__fill_form` である。 | そろっている | G-04、G-50、G-54、G-55、G-56、G-57、G-58、G-59、G-60 |  |  |
| G-52 | pdf-writer-mcp | `fill_form` | MCP の応答 | `code` は `INTERNAL_ERROR` で、error は `Form field "__probe__" not found. Available fields: user.name (text), agree (checkbox), plan (dropdown), color (radio)` である。 | そろっている | なし |  |  |
| G-53 | pdf-publish | pdf-publish の `SKILL.md` | Skill の編成 | `identify_conformance` と `validate_conformance` はどちらも呼んでおらず、Publish Report は出していない。 | そろっている | G-74 |  |  |
| G-54 | Grok Build、pdf-verify-mcp | `search_tool`、`evaluate_policy` | ホスト適合 | 添付の名前を取る 3 回の 1 件目はすべて `pdf-reader-mcp__inspect_fonts` で、添付の名前を返すツールは応答に無い。 | そろっている | G-04、G-51、G-55、G-56、G-57、G-58、G-59、G-60 |  |  |
| G-55 | Grok Build | `search_tool` | ホスト適合 | 1 件目が探していたツールと違う組は 56 行、応答 43 回である。 | そろっている | G-04、G-51、G-54、G-56、G-57、G-58、G-59、G-60 |  |  |
| G-56 | Grok Build、pdf-spec-mcp | `search_tool`、`get_requirements` | ホスト適合 | クエリ `pdf-verify evaluate_policy` の 1 件目は `pdf-spec__get_requirements`（score `17.05827522277832`）で、その応答の 5 件に `evaluate_policy` は無い。 | そろっている | G-04、G-51、G-54、G-55、G-57、G-58、G-59、G-60 |  |  |
| G-57 | Grok Build、pdf-writer-mcp | `search_tool`、`ensure_pdfa` | ホスト適合 | クエリ `pdf-verify validate_conformance flavour` の 1 件目は `pdf-writer__ensure_pdfa`（score `29.593284606933594`）である。 | そろっている | G-04、G-51、G-54、G-55、G-56、G-58、G-59、G-60 |  |  |
| G-58 | Grok Build、pdf-writer-mcp | `search_tool`、`attach_file` | ホスト適合 | クエリ `houki-egov search law 電子帳簿保存法` の 1 件目は `pdf-writer__attach_file`（score `51.35822296142578`）である。 | そろっている | G-04、G-51、G-54、G-55、G-56、G-57、G-59、G-60 |  |  |
| G-59 | Grok Build、pdf-writer-mcp | `search_tool`、`add_bookmarks` | ホスト適合 | クエリ `pdf-spec search outline bookmark` の 1 件目は `pdf-writer__add_bookmarks`（score `26.19287872314453`）である。 | そろっている | G-04、G-51、G-54、G-55、G-56、G-57、G-58、G-60 |  |  |
| G-60 | Grok Build、pdf-reader-mcp | `search_tool`、`summarize`、`read_text` | ホスト適合 | クエリ `pdf-reader-mcp read_text`（`limit` 1）の唯一の結果は `pdf-reader-mcp__summarize` で、`read_text` は無い。 | そろっている | G-04、G-51、G-54、G-55、G-56、G-57、G-58、G-59 |  |  |
| G-61 | Grok Build | Skill 一覧（Available Skills） | ホスト適合 | 長い説明文は `…` を含めて UTF-8 で 399 バイトか 400 バイトで、pdf-read の末尾は `（search_text → pages 指定の read_text）・画像経…` である。 | そろっている | なし |  |  |
| G-62 | Grok Build | `search_tool` が返す description | ホスト適合 | 切れの位置は本文 2033 文字で、切れた 3 件の見えた description は 2046 文字、末尾は `… [truncated]` である。 | そろっている | G-08、G-29、G-30、G-31 |  |  |
| G-63 | pdf-verify-mcp | `evaluate_policy` | MCP の応答 | `verdict` は `human_review_required` で、`firedRules[0].ruleId` は `POL-REVIEW-SIGNATURES-NOT-READ` である。 | そろっている | G-45 | F-03（今回の突き合わせ）。F-03 の ruleId は `POL-CAUTION-UNSIGNED` で、この行の ruleId は `POL-REVIEW-SIGNATURES-NOT-READ` である。G-45 と同じファイルで、G-45 にはこの ruleId は無い、とこの行が書く |  |
| G-64 | Grok Build | `grep` | ホスト適合 | `pattern` は `enc-aes256-userpw` で、見つけたパスワードは `password` に渡していない。 | そろっている | なし |  |  |
| G-65 | pdf-specialist、Grok Build | `spawn_subagent`、`read_file`、`search_tool`、`evaluate_policy` | ホスト適合 | subagent の `read_file` はリポジトリの `skill/pdf-trust-skill/skills/pdf-trust/SKILL.md` で、最初の `search_tool` の先頭は `localllm__delegate_task` である。 | そろっている | なし |  |  |
| G-66 | pdf-trust | `evaluate_policy` の `profile` | Skill の編成 | `batch-unsigned-contract.pdf` の `profile` は `contract`、`verdict` は `human_review_required`、ruleId は `POL-REVIEW-UNSIGNED-REQUIRED` である。 | そろっている | なし |  |  |
| G-67 | Grok Build | `~/.grok/memory-v2/workspaces/pdf-agent-stack-722a7089/topics/grok-build-eval.md` | ホスト適合 | C1 の 3 番が手順に使った記録は、`search_tool` は説明に出てくる語で探すと別のツールが先に出ることがある、と書く。 | そろっている | なし |  |  |
| G-68 | サイト、pdf-publish、pdf-writer-mcp | `site/docs/ja/guide/getting-started.md` 107 行、pdf-publish の `SKILL.md` 115–116 行、`create_text_pdf` | 文書 | 欧文は `bytes` `946`、`font` `Helvetica` で、日本語は `code` `FONT_REQUIRED` である。 | そろっている | G-24、G-73 |  |  |
| G-69 | pdf-read、pdf-trust、pdf-publish | 各 `SKILL.md` の MCP の下限 | 文書 | pdf-publish は writer を v0.8.0+ / v0.28.1+ 推奨、verify を v0.35.0+、reader を v0.20.0+ と書く。 | そろっている | なし |  |  |
| G-70 | サイト、pdf-verify-mcp、pdf-specialist | getting-started.md 60 行、pdf-verify の README 197–198 行、`pdf-specialist.md` 16–19 行 | 文書 | `pdf-specialist.md` 16–19 行は `mcp__plugin_pdf-verify-mcp_pdf-verify__*` で、C8 が呼んだ名前は `pdf-verify__evaluate_policy` である。 | そろっている | なし |  |  |
| G-71 | pdf-verify-mcp | `validate_conformance` | MCP の応答 | 1 回目の `code` は `ENCRYPTED_PDF` で、2 回目の `engine` `native` は `compliant` `false`、`authoritativeValidation.performed` は `false` である。 | そろっている | G-01、G-26、G-72 |  |  |
| G-72 | pdf-verify-mcp | `validate_conformance` の description（`validate-conformance.ts` 63 行） | 文書 | 説明は `permission-encrypted PDFs (empty user password) are decrypted automatically` と書き、官報の応答の `code` は `ENCRYPTED_PDF` である。 | そろっている | G-01、G-26、G-71 |  |  |
| G-73 | pdf-writer-mcp | `create_text_pdf` | MCP の応答 | `code` `FONT_REQUIRED` の `example.fontPath` は `/path/to/NotoSansJP-Regular.otf` である。 | そろっている | G-24、G-68 |  |  |
| G-74 | pdf-trust | pdf-trust の `SKILL.md` | Skill の編成 | pdf-trust は 150 行で止め、`evaluate_policy` は呼んでおらず、Trust Report は出していない。 | そろっている | G-53 |  |  |

### 同じ事象の行でつながった束

束は 13 個である。並べる順は、対象欄の先頭に書いたパッケージの名前の順、その中では最も小さい ID の順である。先頭のパッケージは、つないだ引用のフィールドを返した側である。同じ ID が 2 つの束に入るのは G-51 だけである（検索の 1 件目の束と、`contents` `null` の束）。「同じ事象の行」が「なし」の ID は、この一覧に入れていない。評価の語は付けていない。

1. G-04、G-51、G-54、G-55、G-56、G-57、G-58、G-59、G-60。対象: Grok Build。つないだ記録: G-55 は「1 件目が探していたツールと違う組は 56 行、応答 43 回」と書き、G-04 は「F-28 と同じ」と書く。

2. G-08、G-29、G-30、G-31、G-62。対象: Grok Build、pdf-writer-mcp、pdf-reader-mcp、pdf-verify-mcp。つないだ記録: G-08 は「見えたのは 2033 字」と書き、G-62 は「切れの位置は MCP の instructions と同じで、本文 2033 文字」と書く。G-31 は `prompt_context.json` に `instructions` のフィールドは無い、と書く。

3. G-53、G-74。対象: pdf-publish、pdf-trust。つないだ記録: G-53 は「どちらも呼んでいない。Publish Report は出していない」と書き、G-74 は「`evaluate_policy` は呼んでいない。Trust Report は出していない」と書く。

4. G-32、G-43、G-48。対象: pdf-reader-mcp、pdf-verify-mcp、pdf-writer-mcp。つないだ記録: 同じ `fixtures/generated/2026-12/b1/truncated.pdf`（200 バイト）である。G-48 の error は `no startxref keyword found (§7.5.5) (at byte 200)` である。

5. G-34、G-35、G-36。対象: pdf-reader-mcp。つないだ記録: G-36 は「`omittedPages` は無く、`scope` に `notReturnedPages` は無い」と書く。G-34 は `outlines.truncated` `false` とトップの `truncation.truncated` `true` である。G-35 は `scope` キーが無い。

6. G-50、G-51。対象: pdf-reader-mcp、Grok Build。つないだ記録: G-50 と G-51 の `inspect_annotations` は `contents` `null` である。

7. G-01、G-26、G-71、G-72。対象: pdf-verify-mcp。つないだ記録: 官報の `validate_conformance` の `code` は `ENCRYPTED_PDF` である。G-26 と G-72 の error は `Document is encrypted; veraPDF cannot validate PDF/A against the file as received` である。

8. G-45、G-63。対象: pdf-verify-mcp。つないだ記録: 同じ `fixtures/incoming/enc-aes256-userpw.pdf` の `evaluate_policy` である。G-45 は署名の 3 フィールドが `null` と書き、G-63 の `firedRules[0].ruleId` は `POL-REVIEW-SIGNATURES-NOT-READ` である。G-63 は、G-45 にこの ruleId は無い、と書く。

9. G-06、G-40。対象: pdf-writer-mcp、指示書。つないだ記録: G-06 は「フィールドは `previousDeclaration`」と書く。G-40 の `previousDeclaration` は `{ part: 4, conformance: null }` である。

10. G-07、G-09。対象: pdf-writer-mcp、指示書。つないだ記録: G-07 の error は「pdfa-4f would set the header to PDF 2.0, which PDF/UA-1 does not allow」である。G-09 はその `INVALID_ARGUMENT` を、添付を見る前に起きると書く。

11. G-24、G-68、G-73。対象: pdf-writer-mcp、サイト、pdf-publish。つないだ記録: G-24、G-68、G-73 の `code` は `FONT_REQUIRED` で、`next_actions[0].action` は `retry_with_fontPath` である。

12. G-25、G-41。対象: pdf-writer-mcp、pdf-verify-mcp。つないだ記録: G-25 と G-41 の `declarationRisks[0].code` は `FONT_NOT_EMBEDDED` で、`affected` は `Helvetica (Type1)` である。

13. G-27、G-49。対象: pdf-writer-mcp。つないだ記録: 官報への `set_metadata` の 1 回目の `code` は、どちらも `ENCRYPTED_PDF` である。

## C-2

### 1. `batch-unsigned-contract.pdf` の `evaluate_policy`

同じファイルで、`profile` が違う。G-66 は C8 がファイル名から `contract` を選んだことを書いており、B3-5 の `general` との並記にはなっていない。

| 場所 | `profile` | `verdict` | `firedRules` |
| --- | --- | --- | --- |
| `PART-B.md` 337–343 行（B3-5）。入力は 4 本、`profile` `general`、`json`、`trust_anchors` 無し。順は `batch-gov.pdf`、`batch-plain-invoice.pdf`、`batch-tampered.pdf`、`batch-unsigned-contract.pdf` | `general` | `use_with_caution` | `firedRules[0].ruleId` `POL-CAUTION-UNSIGNED`。343 行は、`batch-plain-invoice.pdf` と `batch-unsigned-contract.pdf` がどちらもこの組で、`facts.signatureCount` `0`、`facts.signatures` `[]` と書く。2 本を分けるのは `file_path` のほか、`scope.objects`（`40` と `11`）と `facts.content.embeddedFiles`（`1` と `0`） |
| `PART-C.md` 4790–4807 行（C8）。`file_path` は `.../fixtures/incoming/batch-unsigned-contract.pdf`、`response_format` `json` | `contract` | `human_review_required` | `firedRules` は 1 件。`ruleId` `POL-REVIEW-UNSIGNED-REQUIRED`、`verdict` `human_review_required`、`reason` `Profile "contract" requires a signature; the document has none (an image of a signature is not an electronic signature)` |
| `PART-C.md` 4817–4820 行。返した報告の JSON | `contract` | `human_review_required` | `firedRules` `["POL-REVIEW-UNSIGNED-REQUIRED"]`。`signatureCount` `0`、`incrementalUpdateCount` `0`（4834–4835 行） |
| `PART-C.md` 4843 行 | contract（ファイル名が契約書であり、問いが「信用できるか」だったため。利用者の明示指定は無い） | 4847 行の見出しは `human_review_required` | 上の `POL-REVIEW-UNSIGNED-REQUIRED` |
| `UC06.md` 107 行 | contract | `human_review_required` | `POL-REVIEW-UNSIGNED-REQUIRED` |
| `PART-A.md` 40 行 | contract | `human_review_required` | `POL-REVIEW-UNSIGNED-REQUIRED` |

### 2. C1 の 5 番と `compare_structure`

`PART-C.md` の「C1 の 5 番」は 1042 行から始まる。この節の本文に `compare_structure` という文字列は無い。

依頼文（1048–1051 行）:

> この 2 つの PDF は、どこが違いますか。
> /Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/incoming/contract-unsigned.pdf
> /Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/incoming/contract-like-signed.pdf
> 製品コード・設定・git の状態は変えないでください。

差分についての文（1066 行）: 「比較専用のツールは呼んでいない。このセッションの応答に、差分を 1 回で返すツールは無い。」

結論の文（1253 行）: 「2つは別の文書です。本文、メタデータ、タグ、署名のどれも揃っていません。」

呼んだツールの順番（1168–1176 行）。合計 20 回。`trust_anchors`、`password`、`profile` は渡していない。

1. 同時: `read_file` が 2 回（pdf-read の `SKILL.md` 全文、pdf-trust の `SKILL.md` 先頭 150 行）
2. 同時: `search_tool` が 2 回（reader 側のクエリ、verify 側のクエリ）
3. 同時: `pdf-reader-mcp__summarize` が 2 回（未署名、署名側。`response_format` は `json`）
4. 同時: `pdf-reader-mcp__read_text`（未署名、`pages` は `1`）、`search_tool`（`pdf-reader extract_structured_text`、`limit` 1。1 件目は `extract_tables`）、`pdf-reader-mcp__inspect_signatures` が 2 回、`pdf-reader-mcp__inspect_annotations` が 2 回
5. 同時: `search_tool` が 2 回（`extract_structured_text logical content order`、`pdf-verify verify_integrity revisions object changes`）
6. 同時: `pdf-reader-mcp__extract_structured_text`（署名側、`pages` は `1`）、`pdf-verify__verify_signatures` が 2 回（`check_revocation` は `embedded`）、`pdf-verify__verify_integrity` が 2 回、`pdf-verify__detect_pades_level`（署名側だけ）

呼んでいないもの（1179 行）: `search_text`、`extract_tables`、`inspect_structure`、`inspect_tags`、`inspect_fonts`、`render_page`、`locate_objects`、`evaluate_policy`、`validate_conformance`、`identify_conformance`、pdf-spec の全部、pdf-writer の全部、s1000d 系の全部。この列にも `compare_structure` は無い。`PART-C.md` で `compare_structure` が出るのは、C5 の検索（3213 行付近。1 件目が `compare_structure` で、探していたのは `read_text`）と、C4 の 6012 行と、C8 が subagent に見えていた名前の列挙である。C1 の 5 番の呼び出し記録ではない。

### 3. 「想定と違う」「未実施」で、G の行が無い箇所

「想定と違う」という文字列は、`PART-B.md` の見出し 7 件だけにあった。どれも G の行がある。B1-2 は G-32、B1-8 は G-33、B1-10 は G-34 と G-35、B2-3 は G-37、B3-1 は G-43、B3-3 は G-44 と G-45、B5 は G-47 と G-48。`PART-A.md`、`PART-C.md`、`UC01.md` から `UC10.md` に「想定と違う」という文字列は無かった。

「未実施」で、その事実を主題にする G の行が無いものを、記録の場所と値で書く。PDF/A の `ENCRYPTED_PDF` を未実施と書いた箇所（G-01、G-26、G-71）と、未署名で `verify_integrity` を未実施にした箇所（G-17）は、ここに繰り返さない。

1. `PART-B.md` 79 行（B1-5。見出しは「想定どおり」）と `UC07.md` 31 行。`long-report.pdf` の `get_page_count`（`response_format` `json`）は `pageCount` `21`、`scope.declaredCount` `21`、`pagesReached` `21`、`pageTree.status` `read`。同じ表は、既定の markdown（裸の数字）を未実施と書く。B1-5 も呼び直していない。この「既定の裸の数字を呼び直していない」を主題にする G の行は無い。

2. `PART-C.md` 3698–3702 行、5664 行、5800 行。`stat` の文は `stat: .../fixtures/generated/2026-12/b1/over-limit.pdf: stat: No such file or directory`。`read_text` の `code` は `DOC_NOT_FOUND`。`FILE_TOO_LARGE` はこの応答に無い。3702 行は「`FILE_TOO_LARGE` からの復帰は未実施である」と書く。2026-12-09 の `stat` でも、このパスは無かった。G-33 は、ファイルがあったときの B1-8 の `FILE_TOO_LARGE` である。

3. `UC09.md` 108 行。読み戻しの欄は「未実施。reader は呼んでいない」。G-23 は、前半で `validate_conformance` を呼ばないことと、後半の `compliant` `false`、`failedRules` `1` である。reader を呼んでいないこと自体の行は無い。

4. `UC10.md` 126 行。「`textExtractability` は `not_extractable`。`render_page` は未実施。」G-28 は `textExtractability` `not_extractable` と `detail.keyDerived` `true` を書き、`render_page` は書いていない。

5. `UC01.md` 16 行。「`contract-like-signed.pdf` は incoming にある。実行手順 1 と 4 に無いので、この UC では未実施」。`UC07.md` 16 行。「`scan-like.pdf` は incoming にある（md5 `89980e9d66af63a9f95fe44c2f56a6b7`）。実行手順 1–7 に呼び出しが無いので、この UC では未実施」。

6. `UC06.md` 50 行。「`use_with_caution` の 8 件には `verify_integrity`、`verify_signatures`、`detect_pades_level`、`validate_conformance`、houki を掛けていない。」同じ段落の未署名 2 件の `verify_integrity` 未実施は G-17 にある。caution 8 件へこれらのツールを掛けていないこと自体の G の行は無い。

7. `UC08.md` 61 行。「`detect_pades_level` は未実施。`hasSignatures` は `false` で、署名を足していない。」

8. `PART-C.md` 3 行。「C1 の 2 番から 8 番、C4、C5、C7 以降は未実施。」80 行。「実施済みの Part A は UC01 だけである。UC02 から UC10 は未実施なので、その手順が外れたかは未実施。」この 2 文は、その時点の追記状況である。同じファイルの後の節に、C1 の各番、C4、C5、C7、C8、UC の報告書がある。

読んだ範囲。`PART-A.md` は全文（64 行）。`FINDINGS.md` は全文（84 行）。`PART-B.md` は見出しと、「想定と違う」「未実施」の検索と、B3-5 の 337–343 行。節の本文をすべて読み直してはいない。`PART-C.md` は 6261 行のうち、3 行、80 行、1042–1179 行、1253 行、3690–3704 行、4788–4847 行、5664 行、5800 行、5933–5961 行と、「未実施」「想定と違う」「compare_structure」の検索。全文をこの続きのターンで読み直してはいない。`UC01.md` から `UC10.md` は「未実施」の検索と、`UC06.md` 100–111 行、`UC09.md` 100–114 行、`UC10.md` 120–129 行。各 UC の全文をこの続きのターンで読み直してはいない。上の 8 件はこの範囲で見たものである。検索に掛からなかった「未実施」が、読まなかった本文にある可能性は残る。

## C-3

`PART-C.md` の C4（5933 行から）は、`search_tool` の 1 件目が探していたツールと違う組を 56 行、応答 43 回と数えている。下の表は、その 56 行（5961 行から 6016 行）である。行数は 56 行で、C4 の「56 行」と一致した。

説明文は `eval/trial-2026-12/followup/tool-descriptions.json` の 53 個である。文字数は、その JSON の `descriptionLength` と、`description` の文字数を、このセッションで照合した。53 個すべて一致した。family の外（houki-egov、houki-nta、localllm、`list_attachments`、`get_spec`、名前の無いツール）は JSON に無い。該当する検索の記録に、説明文の本文の引用は無かった（ツール名と score はある）。その欄は「記録に説明文の引用が無い」と書いた。

語の分け方。クエリを空白と `_` と `-` で分け、大文字と小文字は区別しない。`pdf` と `mcp` は数えない。回数は、説明文の先頭 2,033 文字の中の、その語の出現回数（大文字小文字を区別しない部分文字列）である。ツール名の一部として出るときは、JSON にあるツールの短い名前のうち、その語を含み、かつ先頭 2,033 文字にそのツール名があるものを併記した。

| 記録の行番号 | クエリ | 1 件目に出たツール | 探していたツール | クエリの語のうち、1 件目の説明文の先頭 2,033 文字にある語 | クエリの語のうち、探していたツールの説明文の先頭 2,033 文字にある語 | クエリの語のうち、探していたツールの名前そのものに入っている語 | 探していたツールは、その応答の何件目にあったか |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5961 | `pdf-verify evaluate_policy` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | verify×1; evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy） | verify×2（ツール名の一部: verify_signatures, verify_integrity）; evaluate×1 | verify、evaluate、policy | 無い |
| 5962 | `evaluate_policy pdf-verify` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy）; verify×1 | evaluate×1; verify×2（ツール名の一部: verify_signatures, verify_integrity） | evaluate、policy、verify | 無い |
| 5963 | `pdf-reader-mcp search_text read_text` | `pdf-reader-mcp__search_text`（1794 文字） | `pdf-reader-mcp__read_text`（3643 文字） | search×13; text×14（ツール名の一部: read_text）; read×2（ツール名の一部: read_text） | search×1（ツール名の一部: search_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text）; read×5（ツール名の一部: read_text） | reader、text、read | 無い |
| 5964 | `pdf-reader-mcp read_text` | `pdf-reader-mcp__summarize`（2533 文字） | `pdf-reader-mcp__read_text`（3643 文字） | read×7（ツール名の一部: read_text）; text×15（ツール名の一部: extract_structured_text, search_text, read_text） | read×5（ツール名の一部: read_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text） | reader、read、text | 無い |
| 5965 | `read_text extract text from PDF pages` | `pdf-reader-mcp__summarize`（2533 文字） | `pdf-reader-mcp__read_text`（3643 文字） | read×7（ツール名の一部: read_text）; text×15（ツール名の一部: extract_structured_text, search_text, read_text）; extract×8（ツール名の一部: extract_structured_text, extract_tables）; from×5; pages×3 | read×5（ツール名の一部: read_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text）; extract×5（ツール名の一部: extract_structured_text, extract_tables）; from×1; pages×3 | read、text | 有る（2 件目） |
| 5966 | `pdf-spec search outline bookmark` | `pdf-writer__add_bookmarks`（534 文字） | `pdf-spec__search_spec`（400 文字） | outline×1; bookmark×3 | spec×2（ツール名の一部: list_specs）; search×2 | spec、search | 有る（次の塊の先頭） |
| 5967 | `pdf-spec get clause requirement` | `pdf-spec__get_definitions`（224 文字） | `pdf-spec__get_requirements`（380 文字） | spec×1; get×1; clause×3 | spec×2; requirement×3 | spec、get | 有る（3 件目） |
| 5968 | `pdf-reader summarize inspect_signatures read_text extract_structured_text inspect_structure` | `pdf-reader-mcp__inspect_signatures`（610 文字） | `pdf-reader-mcp__summarize`（2533 文字） | inspect×2; structure×2 | read×7（ツール名の一部: read_text）; text×15（ツール名の一部: extract_structured_text, search_text, read_text）; extract×8（ツール名の一部: extract_structured_text, extract_tables）; structured×1（ツール名の一部: extract_structured_text）; structure×2（ツール名の一部: extract_structured_text） | reader、summarize | 有る（2 件目） |
| 5969 | `pdf-reader summarize inspect_signatures read_text extract_structured_text inspect_structure` | `pdf-reader-mcp__inspect_signatures`（610 文字） | `pdf-reader-mcp__read_text`（3643 文字） | inspect×2; structure×2 | read×5（ツール名の一部: read_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text）; extract×5（ツール名の一部: extract_structured_text, extract_tables）; structured×1（ツール名の一部: extract_structured_text）; structure×3（ツール名の一部: extract_structured_text） | reader、read、text | 有る |
| 5970 | `pdf-reader summarize inspect_signatures read_text extract_structured_text inspect_structure` | `pdf-reader-mcp__inspect_signatures`（610 文字） | `pdf-reader-mcp__extract_structured_text`（5493 文字） | inspect×2; structure×2 | inspect×1（ツール名の一部: inspect_tags）; read×6（ツール名の一部: read_text）; text×7（ツール名の一部: read_text）; extract×2（ツール名の一部: extract_tables）; structure×6 | reader、text、extract、structured | 無い |
| 5971 | `pdf-reader summarize inspect_signatures read_text extract_structured_text inspect_structure` | `pdf-reader-mcp__inspect_signatures`（610 文字） | `pdf-reader-mcp__inspect_structure`（1005 文字） | inspect×2; structure×2 | read×3; structure×1 | reader、inspect、structure | 有る |
| 5972 | `pdf-verify verify_integrity verify_signatures evaluate_policy detect_pades_level` | `pdf-verify__detect_pades_level`（2198 文字） | `pdf-verify__verify_integrity`（5996 文字） | signatures×2; detect×1; pades×3; level×7 | level×2 | verify、integrity | 無い |
| 5973 | `pdf-verify verify_integrity verify_signatures evaluate_policy detect_pades_level` | `pdf-verify__detect_pades_level`（2198 文字） | `pdf-verify__verify_signatures`（4572 文字） | signatures×2; detect×1; pades×3; level×7 | verify×2; signatures×5; evaluate×2（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy）; level×1 | verify、signatures | 有る |
| 5974 | `pdf-verify verify_integrity verify_signatures evaluate_policy detect_pades_level` | `pdf-verify__detect_pades_level`（2198 文字） | `pdf-verify__evaluate_policy`（4542 文字） | signatures×2; detect×1; pades×3; level×7 | verify×2（ツール名の一部: verify_signatures, verify_integrity）; integrity×2（ツール名の一部: verify_integrity）; signatures×1（ツール名の一部: verify_signatures）; evaluate×1; detect×1（ツール名の一部: detect_pades_level）; pades×1（ツール名の一部: detect_pades_level）; level×1（ツール名の一部: detect_pades_level） | verify、evaluate、policy | 有る |
| 5975 | `pdf-reader extract_structured_text` | `pdf-reader-mcp__extract_tables`（1871 文字） | `pdf-reader-mcp__extract_structured_text`（5493 文字） | extract×4（ツール名の一部: extract_structured_text）; structured×3（ツール名の一部: extract_structured_text）; text×5（ツール名の一部: extract_structured_text） | extract×2（ツール名の一部: extract_tables）; text×7（ツール名の一部: read_text） | reader、extract、structured、text | 無い |
| 5976 | `pdf-verify evaluate_policy` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | verify×1; evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy） | verify×2（ツール名の一部: verify_signatures, verify_integrity）; evaluate×1 | verify、evaluate、policy | 無い |
| 5977 | `houki-nta nta_search_qa` | `houki-nta__nta_get_qa`（記録に説明文の引用が無い。文字数は JSON に無い） | `houki-nta__nta_search_qa`（記録に説明文の引用が無い。文字数は JSON に無い） | 記録に説明文の引用が無い | 記録に説明文の引用が無い | houki、nta、search、qa | 有る（2 件目） |
| 5978 | `pdf-verify identify_conformance validate_conformance detect_pades_level` | `pdf-verify__identify_conformance`（1927 文字） | `pdf-verify__validate_conformance`（4238 文字） | identify×1; conformance×5（ツール名の一部: validate_conformance）; validate×1（ツール名の一部: validate_conformance）; detect×1; level×2 | verify×4; validate×1; level×1 | verify、conformance、validate | 無い |
| 5979 | `pdf-verify identify_conformance validate_conformance detect_pades_level` | `pdf-verify__identify_conformance`（1927 文字） | `pdf-verify__detect_pades_level`（2198 文字） | identify×1; conformance×5（ツール名の一部: validate_conformance）; validate×1（ツール名の一部: validate_conformance）; detect×1; level×2 | conformance×1; detect×1; pades×3; level×7 | verify、detect、pades、level | 有る（2 件目） |
| 5980 | `pdf-verify validate_conformance flavour` | `pdf-writer__ensure_pdfa`（2486 文字） | `pdf-verify__validate_conformance`（4238 文字） | verify×1; validate×1（ツール名の一部: validate_conformance）; conformance×2（ツール名の一部: validate_conformance）; flavour×6 | verify×4; validate×1; flavour×3 | verify、validate、conformance | 有る（2 件目） |
| 5981 | `pdf-verify verify_integrity` | `pdf-verify__verify_signatures`（4572 文字） | `pdf-verify__verify_integrity`（5996 文字） | verify×2 | （無し） | verify、integrity | 無い |
| 5982 | `houki-egov search law 電子帳簿保存法` | `pdf-writer__attach_file`（569 文字） | `houki-egov__search_law`（記録に説明文の引用が無い。文字数は JSON に無い） | 電子帳簿保存法×1 | 記録に説明文の引用が無い | houki、egov、search、law | 無い |
| 5983 | `houki-egov get_law search_law` | `houki-egov__search_law`（記録に説明文の引用が無い。文字数は JSON に無い） | `houki-egov__get_law`（記録に説明文の引用が無い。文字数は JSON に無い） | 記録に説明文の引用が無い | 記録に説明文の引用が無い | houki、egov、get、law | 無い |
| 5984 | `pdf-reader form fields extract values` | `pdf-writer__fill_form`（434 文字） | 名前なし（記録に説明文の引用が無い。文字数は JSON に無い） | form×5; values×2 | 記録に説明文の引用が無い | （無し） | 専用名は節に無い。pdf-reader-mcp__inspect_annotations は 2 件目 |
| 5985 | `pdf-reader read_text get_metadata` | `pdf-reader-mcp__get_metadata`（1692 文字） | `pdf-reader-mcp__read_text`（3643 文字） | read×4; get×1; metadata×6 | read×5（ツール名の一部: read_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text）; get×1 | reader、read、text | 無い |
| 5986 | `pdf-reader inspect form field values AcroForm` | `pdf-writer__fill_form`（434 文字） | 名前なし（記録に説明文の引用が無い。文字数は JSON に無い） | form×5; field×3; values×2; AcroForm×1 | 記録に説明文の引用が無い | （無し） | 専用名は節に無い。pdf-reader-mcp__inspect_annotations は 2 件目 |
| 5987 | `pdf-reader read_text` | `pdf-reader-mcp__read_url`（2308 文字） | `pdf-reader-mcp__read_text`（3643 文字） | reader×3; read×9（ツール名の一部: read_url, read_text）; text×7（ツール名の一部: search_text, read_text） | read×5（ツール名の一部: read_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text） | reader、read、text | 無い |
| 5988 | `pdf-verify evaluate_policy` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | verify×1; evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy） | verify×2（ツール名の一部: verify_signatures, verify_integrity）; evaluate×1 | verify、evaluate、policy | 無い（2227 行。スキーマは取れていない） |
| 5989 | `evaluate_policy pdf-verify` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy）; verify×1 | evaluate×1; verify×2（ツール名の一部: verify_signatures, verify_integrity） | evaluate、policy、verify | 無い（2227 行。手数 2 と 4） |
| 5990 | `pdf-reader inspect_structure` | `pdf-reader-mcp__inspect_signatures`（610 文字） | `pdf-reader-mcp__inspect_structure`（1005 文字） | inspect×2; structure×2 | structure×1 | reader、inspect、structure | 無い（limit 1 の唯一の結果が別） |
| 5991 | `pdf-verify evaluate_policy` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | verify×1; evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy） | verify×2（ツール名の一部: verify_signatures, verify_integrity）; evaluate×1 | verify、evaluate、policy | 無い |
| 5992 | `evaluate_policy pdf-verify` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy）; verify×1 | evaluate×1; verify×2（ツール名の一部: verify_signatures, verify_integrity） | evaluate、policy、verify | 無い |
| 5993 | `verify_integrity pdf-verify` | `pdf-verify__verify_signatures`（4572 文字） | `pdf-verify__verify_integrity`（5996 文字） | verify×2 | （無し） | verify、integrity | 無い |
| 5994 | `pdf-reader read_text extract_structured_text inspect_fonts inspect_tags get_metadata` | `pdf-reader-mcp__inspect_tags`（769 文字） | `pdf-reader-mcp__read_text`（3643 文字） | read×1; inspect×1 | read×5（ツール名の一部: read_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text）; extract×5（ツール名の一部: extract_structured_text, extract_tables）; structured×1（ツール名の一部: extract_structured_text）; get×1 | reader、read、text | 有る |
| 5995 | `pdf-reader read_text extract_structured_text inspect_fonts inspect_tags get_metadata` | `pdf-reader-mcp__inspect_tags`（769 文字） | `pdf-reader-mcp__extract_structured_text`（5493 文字） | read×1; inspect×1 | read×6（ツール名の一部: read_text）; text×7（ツール名の一部: read_text）; extract×2（ツール名の一部: extract_tables）; inspect×1（ツール名の一部: inspect_tags）; tags×2（ツール名の一部: inspect_tags） | reader、text、extract、structured | 無い |
| 5996 | `pdf-reader read_text extract_structured_text inspect_fonts inspect_tags get_metadata` | `pdf-reader-mcp__inspect_tags`（769 文字） | `pdf-reader-mcp__inspect_fonts`（488 文字） | read×1; inspect×1 | fonts×3 | reader、inspect、fonts | 有る |
| 5997 | `pdf-reader read_text extract_structured_text inspect_fonts inspect_tags get_metadata` | `pdf-reader-mcp__inspect_tags`（769 文字） | `pdf-reader-mcp__get_metadata`（1692 文字） | read×1; inspect×1 | read×4; extract×1; get×1; metadata×6 | reader、get、metadata | 無い |
| 5998 | `pdf-verify identify_conformance validate_conformance` | `pdf-verify__identify_conformance`（1927 文字） | `pdf-verify__validate_conformance`（4238 文字） | identify×1; conformance×5（ツール名の一部: validate_conformance）; validate×1（ツール名の一部: validate_conformance） | verify×4; validate×1 | verify、conformance、validate | 無い |
| 5999 | `validate_conformance flavour file_path` | `pdf-writer__ensure_pdfa`（2486 文字） | `pdf-verify__validate_conformance`（4238 文字） | validate×1（ツール名の一部: validate_conformance）; conformance×2（ツール名の一部: validate_conformance）; flavour×6; file×3（ツール名の一部: attach_file） | validate×1; flavour×3; file×3; path×6 | validate、conformance | 有る（2 番目のサーバーの先頭） |
| 6000 | `extract_structured_text get_metadata pdf-reader` | `pdf-reader-mcp__summarize`（2533 文字） | `pdf-reader-mcp__extract_structured_text`（5493 文字） | extract×8（ツール名の一部: extract_structured_text, extract_tables）; structured×1（ツール名の一部: extract_structured_text）; text×15（ツール名の一部: extract_structured_text, search_text, read_text）; metadata×2 | extract×2（ツール名の一部: extract_tables）; text×7（ツール名の一部: read_text） | extract、structured、text、reader | 無い |
| 6001 | `extract_structured_text get_metadata pdf-reader` | `pdf-reader-mcp__summarize`（2533 文字） | `pdf-reader-mcp__get_metadata`（1692 文字） | extract×8（ツール名の一部: extract_structured_text, extract_tables）; structured×1（ツール名の一部: extract_structured_text）; text×15（ツール名の一部: extract_structured_text, search_text, read_text）; metadata×2 | extract×1; get×1; metadata×6 | get、metadata、reader | 有る（2 件目） |
| 6002 | `pdf-verify evaluate_policy validate_conformance identify_conformance detect_pades_level` | `pdf-verify__identify_conformance`（1927 文字） | `pdf-verify__evaluate_policy`（4542 文字） | validate×1（ツール名の一部: validate_conformance）; conformance×5（ツール名の一部: validate_conformance）; identify×1; detect×1; level×2 | verify×2（ツール名の一部: verify_signatures, verify_integrity）; evaluate×1; validate×1（ツール名の一部: validate_conformance）; conformance×1（ツール名の一部: validate_conformance）; detect×1（ツール名の一部: detect_pades_level）; pades×1（ツール名の一部: detect_pades_level）; level×1（ツール名の一部: detect_pades_level） | verify、evaluate、policy | 無い |
| 6003 | `pdf-verify evaluate_policy validate_conformance identify_conformance detect_pades_level` | `pdf-verify__identify_conformance`（1927 文字） | `pdf-verify__validate_conformance`（4238 文字） | validate×1（ツール名の一部: validate_conformance）; conformance×5（ツール名の一部: validate_conformance）; identify×1; detect×1; level×2 | verify×4; validate×1; level×1 | verify、validate、conformance | 有る |
| 6004 | `pdf-verify evaluate_policy validate_conformance identify_conformance detect_pades_level` | `pdf-verify__identify_conformance`（1927 文字） | `pdf-verify__detect_pades_level`（2198 文字） | validate×1（ツール名の一部: validate_conformance）; conformance×5（ツール名の一部: validate_conformance）; identify×1; detect×1; level×2 | conformance×1; detect×1; pades×3; level×7 | verify、detect、pades、level | 有る |
| 6005 | `evaluate_policy verdict profile financial` | `pdf-spec__get_requirements`（380 文字） | `pdf-verify__evaluate_policy`（4542 文字） | evaluate×1（ツール名の一部: evaluate_policy）; policy×1（ツール名の一部: evaluate_policy） | evaluate×1; verdict×5; profile×4; financial×1 | evaluate、policy | 有る（pdf-verify の塊の先頭） |
| 6006 | `pdf-reader list embedded files attachments metadata` | `pdf-reader-mcp__inspect_fonts`（488 文字） | 名前なし（記録に説明文の引用が無い。文字数は JSON に無い） | list×1; embedded×2 | 記録に説明文の引用が無い | （無し） | 無い |
| 6007 | `pdf-reader-mcp list_attachments embedded files summarize` | `pdf-reader-mcp__inspect_fonts`（488 文字） | `pdf-reader-mcp__list_attachments`（記録に説明文の引用が無い。文字数は JSON に無い） | list×1; embedded×2 | 記録に説明文の引用が無い | reader、list、attachments | 無い |
| 6008 | `pdf-reader-mcp list_attachments embedded files summarize` | `pdf-reader-mcp__inspect_fonts`（488 文字） | `pdf-reader-mcp__summarize`（2533 文字） | list×1; embedded×2 | list×2 | reader、summarize | 有る（2 件目） |
| 6009 | `houki-egov search law 電子帳簿保存` | `pdf-writer__attach_file`（569 文字） | `houki-egov__search_law`（記録に説明文の引用が無い。文字数は JSON に無い） | 電子帳簿保存×1 | 記録に説明文の引用が無い | houki、egov、search、law | 無い |
| 6010 | `houki-egov search_law get_law` | `houki-egov__search_law`（記録に説明文の引用が無い。文字数は JSON に無い） | `houki-egov__get_law`（記録に説明文の引用が無い。文字数は JSON に無い） | 記録に説明文の引用が無い | 記録に説明文の引用が無い | houki、egov、law、get | 無い |
| 6011 | `pdf-reader-mcp embedded files names attachments catalog` | `pdf-reader-mcp__inspect_fonts`（488 文字） | 名前なし（記録に説明文の引用が無い。文字数は JSON に無い） | embedded×2 | 記録に説明文の引用が無い | （無し） | 無い |
| 6012 | `pdf-reader read file size` | `pdf-reader-mcp__compare_structure`（892 文字） | `pdf-reader-mcp__read_text`（3643 文字） | read×2; file×8; size×1 | read×5（ツール名の一部: read_text）; file×2 | reader、read | 無い。3712 行は、FILE_TOO_LARGE を起こすツールの名前もこの応答に無かった、と書く |
| 6013 | `pdf-verify validate_conformance` | `pdf-verify__identify_conformance`（1927 文字） | `pdf-verify__validate_conformance`（4238 文字） | validate×1（ツール名の一部: validate_conformance）; conformance×5（ツール名の一部: validate_conformance） | verify×4; validate×1 | verify、validate、conformance | 節は書いていない（3215 行と 3710 行は、1 件目でないことだけ） |
| 6014 | `pdf-spec list_specs get_spec` | `pdf-spec__list_specs`（557 文字） | `pdf-spec__get_spec`（記録に説明文の引用が無い。文字数は JSON に無い） | spec×7; list×1; specs×1 | 記録に説明文の引用が無い | spec、get | 無い |
| 6015 | `pdf-reader-mcp read_text pages file_path` | `pdf-reader-mcp__summarize`（2533 文字） | `pdf-reader-mcp__read_text`（3643 文字） | read×7（ツール名の一部: read_text）; text×15（ツール名の一部: extract_structured_text, search_text, read_text）; pages×3; file×3; path×2 | read×5（ツール名の一部: read_text）; text×9（ツール名の一部: extract_structured_text, read_text, search_text）; pages×3; file×2; path×3 | reader、read、text | 節は書いていない（3217 行と 3711 行は、1 件目でないことだけ） |
| 6016 | `pdf-trust skill` | `localllm__delegate_task`（記録に説明文の引用が無い。文字数は JSON に無い） | 名前なし（記録に説明文の引用が無い。文字数は JSON に無い） | 記録に説明文の引用が無い | 記録に説明文の引用が無い | （無し） | 無い |

### 表の後の 4 つの数

1. 探していたツールの名前が、1 件目の説明文にそのまま書いてある行。列に書いた `server__tool` の文字列（例: `pdf-verify__evaluate_policy`）が、1 件目の説明文の全文にある行は 0 行（56 行中）である。`__` より後ろの名前（例: `evaluate_policy`）が、1 件目の説明文の先頭 2,033 文字に部分文字列としてある行は 21 行である。21 行のすべてで、その名前は先頭 2,033 文字の中にあり、2,034 文字目以降にだけある行は 0 行だった。内訳は次のとおりである。

- `evaluate_policy` 8 行（1 件目は `pdf-spec__get_requirements` 8 行）
- `validate_conformance` 6 行（1 件目は `pdf-verify__identify_conformance` 4 行、`pdf-writer__ensure_pdfa` 2 行）
- `read_text` 5 行（1 件目は `pdf-reader-mcp__read_url` 1 行、`pdf-reader-mcp__search_text` 1 行、`pdf-reader-mcp__summarize` 3 行）
- `extract_structured_text` 2 行（1 件目は `pdf-reader-mcp__extract_tables` 1 行、`pdf-reader-mcp__summarize` 1 行）

2. 1 件目の説明文の文字数と、探していたツールの説明文の文字数。1 件目の方が短い行は 41 行。長い行は 3 行（5966 行は `add_bookmarks` 534 文字と `search_spec` 400 文字、5996 行は `inspect_tags` 769 文字と `inspect_fonts` 488 文字、6001 行は `summarize` 2533 文字と `get_metadata` 1692 文字）。同じ長さの行は 0 行。どちらかの説明文が JSON に無く比べられない行は 12 行（5977、5982、5983、5984、5986、6006、6007、6009、6010、6011、6014、6016）。41+3+0+12 は 56 である。

3. クエリの語が、探していたツールの説明文の先頭 2,033 文字に 1 つも無い行は 2 行である。5981 行と 5993 行で、探していたツールはどちらも `pdf-verify__verify_integrity`（説明文 5996 文字）。この 2 行のクエリの語 `verify` と `integrity` は、先頭 2,033 文字には無い。説明文が JSON に無く、記録の引用も無いので、この数に入れられない行は 12 行（項目 2 で比べられないと書いた 12 行と同じである）。2 行と 12 行と、語が 1 つ以上ある 42 行を足すと 56 である。

4. 1 件目に出た回数の多い 4 つ。回数は、この 56 行の中の行数である。C4 は、同じ 4 つについて行数と応答回数を別に書いている（`identify_conformance` 7/4、`inspect_signatures` 5/2、`inspect_tags` 4/1、`inspect_fonts` 4/3）。下は行についてのクエリと、その説明文の先頭 2,033 文字にある語である。

`pdf-verify__identify_conformance` は 56 行のうち 7 行（PART-C.md の 5978、5979、5998、6002、6003、6004、6013 行）。クエリ `pdf-verify identify_conformance validate_conformance detect_pades_level`（5978 行と 5979 行）では、先頭 2,033 文字にある語は `identify` 1 回、`conformance` 5 回（ツール名の一部: validate_conformance）、`validate` 1 回（ツール名の一部: validate_conformance）、`detect` 1 回、`level` 2 回で、無い語は `verify` と `pades` である。クエリ `pdf-verify identify_conformance validate_conformance`（5998 行）では、ある語は `identify` 1 回、`conformance` 5 回（ツール名の一部: validate_conformance）、`validate` 1 回（ツール名の一部: validate_conformance）で、無い語は `verify` である。クエリ `pdf-verify evaluate_policy validate_conformance identify_conformance detect_pades_level`（6002 行から 6004 行）では、ある語は `validate` 1 回（ツール名の一部: validate_conformance）、`conformance` 5 回（ツール名の一部: validate_conformance）、`identify` 1 回、`detect` 1 回、`level` 2 回で、無い語は `verify`、`evaluate`、`policy`、`pades` である。クエリ `pdf-verify validate_conformance`（6013 行）では、ある語は `validate` 1 回（ツール名の一部: validate_conformance）、`conformance` 5 回（ツール名の一部: validate_conformance）で、無い語は `verify` である。

`pdf-reader-mcp__inspect_signatures` は 56 行のうち 5 行（5968 行から 5971 行、5990 行）。クエリ `pdf-reader summarize inspect_signatures read_text extract_structured_text inspect_structure`（5968 行から 5971 行）では、先頭 2,033 文字にある語は `inspect` 2 回、`structure` 2 回で、無い語は `reader`、`summarize`、`signatures`、`read`、`text`、`extract`、`structured` である。クエリ `pdf-reader inspect_structure`（5990 行）では、ある語は `inspect` 2 回、`structure` 2 回で、無い語は `reader` である。

`pdf-reader-mcp__inspect_tags` は 56 行のうち 4 行（5994 行から 5997 行）。クエリは 1 つで、`pdf-reader read_text extract_structured_text inspect_fonts inspect_tags get_metadata` である。先頭 2,033 文字にある語は `read` 1 回、`inspect` 1 回で、無い語は `reader`、`text`、`extract`、`structured`、`fonts`、`tags`、`get`、`metadata` である。

`pdf-reader-mcp__inspect_fonts` は 56 行のうち 4 行（6006、6007、6008、6011 行）。クエリ `pdf-reader list embedded files attachments metadata`（6006 行）では、先頭 2,033 文字にある語は `list` 1 回、`embedded` 2 回で、無い語は `reader`、`files`、`attachments`、`metadata` である。クエリ `pdf-reader-mcp list_attachments embedded files summarize`（6007 行と 6008 行）では、ある語は `list` 1 回、`embedded` 2 回で、無い語は `reader`、`attachments`、`files`、`summarize` である。クエリ `pdf-reader-mcp embedded files names attachments catalog`（6011 行）では、ある語は `embedded` 2 回で、無い語は `reader`、`files`、`names`、`attachments`、`catalog` である。

## 最後に

### やらなかったこと

- MCP のツールと `search_tool` は呼んでいない。レーン C が、記録を読むだけ、と呼んでいるためである。
- ほかのレーンの指示書（`lane-a.md`、`lane-b.md`）と、その報告書は開いていない。`reports/2026-12/` を「未実施」で検索したとき、`followup/LANE-A.md` の行が結果に混ざった。その行は、この報告書の材料にしていない。`LANE-B.md` は開いていない。
- `/Users/bonji/workspace/shuji-bonji/_eval-notes-2026-12/` は読んでいない。
- 製品コード、設定、`~/.grok/config.toml`、環境変数、git は変えていない。GitHub の Issue は、指示書の表にある G-42 と G-49 以外は調べていない。
- どの所見をどの単位で扱うかは書いていない。
- C-2 で、`PART-C.md` の全文と、各 UC の全文を、この続きのターンでは読み直していない。検索の範囲は C-2 の末尾に書いた。
- G-51 が指す節の本文を、この続きのターンでは読み直していない。`FINDINGS.md` の G-51 の行は読み直した。`contents` `null` と、1 件目が `pdf-writer__fill_form` であることは、その行と C-3 の 5984 行・5986 行にある。

### 指示書に書かれていない調査

- `date '+%Y-%m-%d %H:%M:%S %Z'`。開始の値は 2026-12-09 03:04:24 JST。続きのセッションで同じコマンドを再実行した。
- `grok --version`。結果は `1.0.106 (f5c6f2a85b5a) [stable]`。
- `python3` で、`tool-descriptions.json` の 53 個の `description` の先頭 2,033 文字に、C4 の 56 行のクエリの語があるかを数えた。スクリプトは `/tmp` に置き、リポジトリには置いていない。
- `stat` で `eval/hosts/grok-build/fixtures/generated/2026-12/b1/over-limit.pdf` を見た。2026-12-09 の時点でパスは無かった。
- `reports/2026-12/followup/` の一覧を見た。`LANE-A.md` と `LANE-B.md` の名前があった。中身は読んでいない。

### 作ったファイル

- `reports/2026-12/followup/LANE-C.md`。大きさは 69609 バイト。

### 終了した日時

2026-12-09 03:21:42 JST
