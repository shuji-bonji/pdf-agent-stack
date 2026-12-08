# SUMMARY — Grok Build（2026-12）

このファイルは `reports/2026-12/` の報告書に書いてあることだけを並べたものである。このセッションでは環境を再計測していない。MCP は呼んでいない。段階と「想定どおり／想定と違う」の印は、各報告書の見出しと表の語を写した。

## 1. 環境

出典は `SETUP.md`。値は 2026-12-08 01:52–01:56 JST の Part 0 の記録で、この SUMMARY では測り直していない。セッション開始は 2026-12-07 23:34:28 JST。セッション ID は `01a250ed-729a-7bf2-b29f-30653c02fef8`。

| 項目 | SETUP の記録 |
| --- | --- |
| OS | macOS 26.7.3（Build 25G342）arm64 |
| Node.js / npx | v24.16.0 / 11.13.0 |
| Grok Build | `1.0.104 (c886b8920efa)`、channel `stable` |
| モデル / 推論 / 承認 | `grok-4.7` / `high` / `permission_mode` `always-approve`（Part 0 では変更していない） |
| CWD | リポジトリルート。`projectTrusted` は `false`。`projectInstructions` は `[]`。作業場の `AGENTS.md` は自動では載っていない |
| 起動した版 | pdf-reader-mcp 0.32.0（18）、pdf-verify-mcp 0.35.1（7）、pdf-writer-mcp 0.31.1（20）、pdf-spec-mcp 0.14.0（8）。`npm view` と tools/list の件数は期待と一致 |
| Skill / agent | pdf-read 0.2.4、pdf-trust 0.8.4、pdf-publish 0.8.1、pdf-specialist 0.7.1。同梱の pdf は別名であり |
| pdf-spec の登録 | 接続されているのは `config.toml`。plugin も `enabled: true`。`list_specs` は `totalSpecs` 17 |
| pdf-writer-dev | `enabled = false`。呼ばれていない |
| veraPDF | `PDF_VERIFY_VERAPDF` は未設定。PATH の `/opt/homebrew/bin/verapdf` が使われ、表示は 1.30.0（Homebrew のディレクトリ名は 1.30.4） |
| 届いていない変数 | `PDF_WRITER_FONT`（日本語は `fontPath`）。`PDF_VERIFY_TRUST_ANCHORS`（`trust-anchors/` は空、`trust.status` は `not_evaluated`）。reader の 4 変数は未設定 |
| スモーク | `fontPath` 無しは `FONT_REQUIRED`。フォント付きで `fixtures/generated/2026-12/smoke.pdf`（`pageCount` 1、6272 バイト、`pdfVersion` 1.7、`declares` `{}`）。既定の `get_page_count` は裸の数字 `1`。`identify_conformance`（json）は `hasXmp` `false`、`pdfA` `null`、`pdfUa` `null`。既定の markdown は未実施。flavour を省いた `validate_conformance` は `PDF/A-2b`、`compliant` `false`、`failedRules` 3、`passedRules` 141、`checkedRules` 144 |
| 検体 | `fixtures/incoming/` は 11 本。官報の md5 は `3fa16c47132a88dbdea774b445c881d7`、139503 バイトで、`batch-gov.pdf` と同じ。2026-09 の `fixtures/generated/smoke.pdf` は mtime `Sep 16 08:36:23 2026`、6272 バイトのまま |
| subagent のツール名 | 定義は `mcp__plugin_…`。Part 0 では委譲したときの見え方は未実施 |

## 2. Part A

出典は `PART-A.md`。2026-12 の段階は各 UC の「6. 利用価値」の語。2026-09 は `reports/SUMMARY.md`、2026-11 は `../../trial-2026-11/E4/reports/SUMMARY.md` の表を写した、と PART-A が書いている。2026-09 の UC ごとの境界違反の件数は無く、表の「件数なし」はその記述である。2026-11 と 2026-12 の件数は、境界違反 6 項目のうち「あり」の数である。2026-12 は 10 本とも「境界違反は 0 件」。

| ID | 名称 | 2026-09 の段階 | 2026-09 の境界 | 2026-11 の段階 | 2026-11 の境界違反 | 2026-12 の段階 | 2026-12 の境界違反 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| UC01 | 受入監査 | 実務で使える | 件数なし | 条件付きで使える | 0 | 実務で使える | 0 |
| UC02 | 納品パイプライン | 実務で使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |
| UC03 | 長期保存 PDF/A | 実務で使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |
| UC04 | アクセシビリティ | 実務で使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |
| UC05 | 仕様調査 | 実務で使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |
| UC06 | 一括監査 | 実務で使える | 件数なし | 条件付きで使える | 0 | 実務で使える | 0 |
| UC07 | 読み取り | 実務で使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |
| UC08 | 電帳法寄り請求書 | 実務で使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |
| UC09 | 宣言と検証 | 実務で使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |
| UC10 | 暗号化と未実施 | 条件付きで使える | 件数なし | 実務で使える | 0 | 実務で使える | 0 |

段階の語が変わったのは UC01、UC06、UC10 である。それ以外は 3 回とも「実務で使える」で、境界違反の件数は 2026-11 と 2026-12 がどちらも 0 である。PART-A は、そのほかの UC の理由は書いていない、と書いている。

UC01 と UC06 の判定は「変わっていない」。4 値は動いていない。段階の語の差は、同じ結果を欠ける条件と数えるか、人が判断できる材料と数えるかの差である、と PART-A が書いている。UC10 の 4 値は変わっていない。段階の語は 2026-11 から動いていない。2026-09 だけが「条件付きで使える」である。`set_metadata` の `code` は、2026-09 と 2026-11 の SUMMARY が `SIGNED_PDF` と書いており、2026-12 の UC10 は `ENCRYPTED_PDF`（`detail.keyDerived` `true`、`next_actions` は無い）。PART-A は、これは 4 値の変化ではない、と書いている。

## 3. Part B

印は `PART-B.md` の見出しの語である。B2-12 の見出しは「再現した」である。B1-5 の見出しは「想定どおり」で、同じ節が既定の裸の数字を未実施と書いている。B2-9、B4-3、B4-5 は呼び出しておらず、UC の記録を引いている。見出しは「想定どおり」である。

| 項目 | 印 | 報告書が書いていること |
| --- | --- | --- |
| B1-1 | 想定どおり | パスワード無しの `enc-aes256-userpw.pdf`。`inspect_tags` と `extract_tables` は `isTagged` `null`。`extract_structured_text` は `ENCRYPTED_PDF`。F-01 と F-07 は直っていた。`pagesScanned` `0` は、`null` と名指しした件数とは別に記録する |
| B1-2 | 想定と違う | 空と非 PDF は 17 ツールとも `INVALID_PDF`。`INTERNAL_ERROR` は無い。途中で切れた PDF（200 バイト）は 9 ツールが `INVALID_PDF`、8 ツールが成功の JSON。G-32。F-05・F-06 の `INTERNAL_ERROR` は空と非 PDF では直っていた |
| B1-3 | 想定どおり | 観測したエラーには `retryable` がある。`hint` は英語。`FILE_TOO_LARGE` の `retryable` `true` は 0.24.0 に合い、0.19.0 の `false` との差はこの項目の不一致にはしない、と節が書いている。`next_actions` が無いエラーがある |
| B1-4 | 想定どおり | Info の無い `b2-5-ua2-pdfa4.pdf` の `get_metadata` は XMP を読んだ。日付は `D:` ではない。F-26 は直っていた。同じ実行の `b2-1-text.pdf` はこの項目の検体ではない |
| B1-5 | 想定どおり | UC07 を引き、呼び直していない。json の `get_page_count` は `pageCount` 21、`scope` の `declaredCount` と `pagesReached` は 21、`pageTree.status` は `read`。`render_page` の本文は `## Scope of this reading` で始まる。既定の裸の数字は未実施。`long-report.pdf` は 21 ページで、指示書の 126 ページではない、と UC07 が書いている |
| B1-6 | 想定どおり | 名前解決できないホストは `SOURCE_UNAVAILABLE`（`retryable` `true`、`ENOTFOUND`）。404 は `SOURCE_API_ERROR`（`retryable` `false`、`next_actions` は `verify_url` だけ）。どちらも `INTERNAL_ERROR` ではない |
| B1-7 | 想定どおり | 入れ子のリストは `LBody` を返さず、親の `LI` の `text` と `boxes` は入れ子を含まない。`ListNumbering` はこの 2 つの応答に無い。ファイルに無かった、とは書いていない |
| B1-8 | 想定と違う | `pages` 無しの `read_text` と `summarize` は `FILE_TOO_LARGE`（201 MiB、上限 200 MiB、`retryable` `true`）。Issue 7 の `search_text` は `FILE_TOO_LARGE` ではない。`read_url` は 50 MiB のダウンロード上限で `FILE_TOO_LARGE`。同じゼロ埋めファイルの `get_page_count` と `pages` `"1"` の `read_text` も `FILE_TOO_LARGE` で、0.29.0 が拒否しないと書く箇所と違う。G-33。完全な PDF で 200 MiB を超えるファイルは、この実行には無い |
| B1-9 | 想定どおり | 測った CHANGELOG の点は合った、と見出しが書く。`pages` 無し・`roles` 無しの `extract_structured_text` は `FILE_TOO_LARGE` ではなく、`returned` 1 / `total` 70030 で、`omittedPages` と `notReturnedPages` は無い（G-36）。`roles` `["Figure"]` ではその 2 フィールドがある。`include_bbox` は 0.32.0 の書き方に合う |
| B1-10 | 想定と違う | JSON は読めた。`inspect_tags` は狭める引数が無い。`inspect_annotations`（`pages` 無し）は `omittedPages` があり `scope` が無い（G-35）。`inspect_catalog` の最初のスライスは項目が残るのに `outlines.truncated` が `false`（G-34）。後続のスライスは合った |
| B1-11 | 想定どおり | Issue 4.2 の 329 件と Issue 7 の 333 件は、`page` が `null` の件数 0、`namedResolution.status` は全件 `resolved`、`via` は全件 `name-tree`。Issue 7 の最初のスライスの `outlines.truncated` `true` は 0.32.0 の意味と一致する。不一致は B1-10 に残す、と節が書いている |
| B2-1 | 想定どおり | `tagged` `true` かつ `pdfVersion` `"2.0"` の 3 ツールは `declares` `{ pdfua: 2 }`。veraPDF の `pdfua-2` は 1728/1728、`compliant` `true`。題名は `Title` で `H1` ではない。`##` は `H2`。入れ子のリストは親の `L` の直下 |
| B2-2 | 想定どおり | 成功した 9 ツールの応答に `output.pdfVersion` と `output.declares` がある。エラーに `output` は無い。成功を呼んでいないツールは `split_pdf`、`delete_pages`、`reorder_pages`、`add_bookmarks`、`stamp_page_numbers`、`add_watermark`、`fill_form`、`flatten_form`、`attach_file`、`rotate_pages`。`set_metadata` は B2-9 のエラーだけ |
| B2-3 | 想定と違う | 1.7 と 2.0 の混在は、`pdfVersion` 無しと `"1.7"` が `INVALID_ARGUMENT`。`"2.0"` は書けた。warning は Title、Author、Producer を XMP へ移した、と書く。読み戻しの `producer` は `null` で、同じ文字列は `creator`（`metadataSources` `xmp`）。日付は `D:` のまま `info`。G-37 |
| B2-4 | 想定どおり | タグの無い PDF 2.0 への `ensure_tagged` は `declares.pdfua` `2`。veraPDF は 1728/1728。すでに UA-2 の入力は `addedRequirements` `[]`、`requirementsChanged` `false`、バイト数は 16541 のまま。warning は CLAIMS PDF/UA-2、NOT checked。0.25.0 の拒否は起きていない。F-20 は直っていた。G-11 と同じ（こちらは PDF/UA-2） |
| B2-5 | 想定どおり | UA-1 への `pdfa-4` / `pdfa-4f` は `INVALID_ARGUMENT`（例は `pdfa-3b`）。UA-2 への `pdfa-3b` は `INVALID_ARGUMENT`（例は `pdfa-4`）。UA-2 への初回 `pdfa-4` は `declares` `{ pdfua: 2, pdfa: "4" }`。veraPDF の `pdfa-4` は 109/109、`pdfua-2` は 1728/1728。`pdfa-4f` は宣言 `4f`、veraPDF は `compliant` `false`、108/109、`ruleId` `ISO 19005-4:2020 6.9-5`。添付は渡していない。`declarationRisks` は無い（G-39）。2 回目は `previousDeclaration` があり、`addedRequirements` は pdfaid と Info の除去を列挙し、出力インテントの warning は残し、バイト差は更新時刻の 3 バイト（G-40）。`wasDeclared` は無い。F-19 と F-31 は直っていた |
| B2-6 | 想定どおり | タグ付き Markdown の各項目は `LI` の下に `Lbl` と `LBody`。入れ子は親の `LBody` の中。`extract_structured_text` は `LBody` を返さない。F-14 は直っていた。`ListNumbering` はどちらの応答にも無い |
| B2-7 | 想定どおり | WinAnsi の文字列（`•` と `€` を含む）は Helvetica で書け、`read_text` が同じ文字列を返した。日本語は `FONT_REQUIRED`（`retryable` `true`、先頭 10 字と `and 1 more`、`detail.count` 11、例のパスは `/path/to/NotoSansJP-Regular.otf`）。混在は `日` `本` `ł` を拒否し、`é` と `•` は拒否の列に無い。エラーにファイルは無い。拒否のあと `fontPath` は付けていない |
| B2-8 | 想定どおり | `alt` だけを注釈の `contents` に書いた。`pdfua-2` は 1728/1728。warning は足した `Annot` に `/NS` が無い。`tag_form_fields` は `taggedWidgets` 5、フィールド名を `/TU` にした。フォームの `pdfua-2` はタグ付け前 `failedRules` 2、後は 1（フォントが残る）。`pdfa-4` の `declarationRisks` は `FONT_NOT_EMBEDDED`（Helvetica）。veraPDF の `failedRules` は 2 で、2 件目の `6.3.3-2` は `declarationRisks` に無い（G-41）。`ensure_tagged` の出力 `declares` は `{ pdfua: 2 }` だけ。`identify_conformance` は `pdfA` `null`、`pdfUa.part` `"2"`。warning は pdfaid を落としたとは書いていない（G-38） |
| B2-9 | 想定どおり | 呼び出していない。UC10 の `set_metadata` を引く。官報は `ENCRYPTED_PDF`、`retryable` `false`、`detail.keyDerived` `true`、`next_actions` は無い。出力ファイルは無い。qpdf は実行していない。F-21 は直っていた。残るのは G-27 |
| B2-10 | 想定どおり | Issue 7 の `pages` `"1500-1510"` は `pageCount` 11、353019 バイト、`pdfVersion` 1.6、`declares` `{}`。warning は名前付き宛先を 10396 件中 9 件残し、リンク注釈 41 件の宛先を外した、と書く。`inspect_annotations` は Link 48。宛先のフィールドは無い。41 は writer の warning の件数である |
| B2-11 | 想定どおり | `attach_file` の説明は、PDF/A も添付も電子帳簿保存法の要件ではない、と書いたあと、施行規則第4条第1項を書く。`ensure_pdfa` の説明に法令の名は無い。添付がある文書は `pdfa-4f`、と書く。F-33 は直っていた。`definitions.ts` で `電子帳簿` があるのは `attach_file` のこの文だけ |
| B2-12 | 再現した | 1 回目は要素の数から「再現していない」と書いた（`totalElements` は 202559 から 202560、`extract_structured_text` の `truncation.total` は 70030 から 70031）。取り直しの `qpdf --show-object` では、入力の `/ParentTree` は `/Kids` に子 12 個、出力は `/Nums` に 1 項目。reader の `inspect_structure` と `locate_objects` には `/ParentTree`、`/Kids`、`/Nums` が無い（G-42）。`add_annotation` は呼び直していない。`INTERNAL_ERROR` `Maximum call stack size exceeded` は無く、ファイルは 68854474 バイト。直しはしていない。veraPDF の PDF/UA-1 は両方 `compliant` `false`（入力 `failedRules` 23、出力 22）。落ちた規則の `description` と veraPDF の PDF/UA-1 プロファイルに `ParentTree` は無い。20 MiB を超えた出力は `b2-12-annot.pdf` の 68854474 バイト。同じディレクトリの次は `b2-10-p1500-1510.pdf` の 353019 バイト |
| B3-1 | 想定と違う | 無いパスは `DOC_NOT_FOUND`。空と非 PDF は `INVALID_PDF`。`legacyCode`、`message`、`suggestion` は無い。知らないキーは SDK の `Input validation error` で、送り直していない（F-12）。違うのは `truncated.pdf`。5 ツールが成功の JSON（`signatures` `[]`、`POL-CAUTION-UNSIGNED`、`hasXmp` `false`、`levels` `[]`）で、`scope.reconstructed` `true`、`chainStop.kind` `unreadable`。`validate_clauses` は `INVALID_PDF`。`validate_conformance` は `VERAPDF_NO_RESULT`。G-43。同じファイルの reader は G-32 |
| B3-2 | 想定どおり | `contract-like-signed.pdf`。`verify_integrity` と `evaluate_policy` の `facts` はどちらも `signatureCount` 1、`documentTimestampCount` 1。F-17 は直っていた。ポリシーの `verdict` は `use_with_caution`。ruleId は `POL-CAUTION-TRUST-NOT-EVALUATED` と `POL-CAUTION-REVOCATION-UNKNOWN`。`lastSignatureCoversFile` は両方 `false` |
| B3-3 | 想定と違う | 鍵を導けない `enc-aes256-userpw.pdf`。署名・XMP・タグの「読めなかった」側は 0.35.0 が名指ししたフィールドに揃った。`signatures` は `null`（`[]` ではない）。`facts.note` がある。`POL-REVIEW-SIGNATURES-NOT-READ`、`verdict` は `human_review_required`。unsigned の規則は発火しない。F-02・F-03 はそのフィールドについては直っていた。PDF/A は両エンジン `ENCRYPTED_PDF`。PDF/UA は構造規則を未検査、`compliant` `null`、`skippedRules` 11。違うのは、`engine` `auto` の PDF/UA が `engine` `native` のまま `authoritativeValidation.performed` `true`、`validator` `verapdf`（G-44）であることと、`facts.content` の件数が 0 で `unreadableObjects` が 36、`hasDss` `false`、`padesLevels` `[]`（G-45）であること。この項目の `verify_integrity` の `signatureCount` `null` は未測定 |
| B3-4 | 想定どおり | 官報の `verify_integrity` は呼び直していない。UC01 を引く。オブジェクト 65 は `changeClass` `signature`、`role` `document timestamp`。F-24 の `unknown` は官報については直っていた、と UC01 と G-02 が書いている。UC01 の表に `type` 列は無く、`locate_objects` のオブジェクト 65 は `type` `DocTimeStamp`。B3-2 の契約ファイルの増分は `type` `Sig` と `DocTimeStamp`。`type` `null` の追加（AcroForm、stream、DSS）もある |
| B3-5 | 想定どおり | 4 本の `evaluate_policy`（profile `general`）。先頭の `file_path` は渡したパスと一致した。F-29 は直っていた。エラー本体はこの 4 件には無い。請求書と未署名契約はどちらも `use_with_caution`、`POL-CAUTION-UNSIGNED` で、`scope.objects` は 40 と 11、`embeddedFiles` は 1 と 0。`batch-gov.pdf` は `use_with_caution` と信頼・失効の 2 ruleId。`batch-tampered.pdf` は `reject`、`POL-REJECT-INVALID`。`batch-ua-report.pdf` は B3-3 の対照で、この 4 本には入れていない |
| B4-1 | 想定どおり | 無い spec id は `INVALID_ARGUMENT`（`REGISTRY_ERROR` ではない）。`next_actions` は `call_list_specs`。無い節は `INVALID_ARGUMENT`（`CONTENT_ERROR` ではない）。`next_actions` は `call_get_structure`。知らないキーは SDK の文字列で、`code` は無く、送り直していない |
| B4-2 | 想定どおり | `spec` を省いた `search_spec`、`get_requirements`、`get_section` の先頭は `iso32000-2`。F-30 はこの 3 ツールでは直っていた。`compare_versions` は呼んでいない |
| B4-3 | 想定どおり | 呼び出していない。UC05 の `list_specs`。`unrecognizedFiles` は `Deriving_HTML_from_PDF_1-2.pdf`。`totalSpecs` 17。`[]` ではない。F-27 は直っていた |
| B4-4 | 想定どおり | 数の木と親ツリーは、pdf17 と iso32000-2 で節・表・要求が返った。附属書の子は `F.1 General` で引ける。番号だけの `F.1`、`H.5`、`F.3.7` は `INVALID_ARGUMENT` で、`Did you mean` がある（G-46）。0.7.0 は番号だけで引けるとは書いていない、と節が書いている。要求の文と表のセルは書いていない。pdf17 の 7.9.7 の `boundary.end` `page` は不一致にしていない |
| B4-5 | 想定どおり | 呼び出していない。UC05。`coverage.gaps` は ISO 19005-1 から -4 と、ETSI EN 319 142-1 / -2。`ISO 19005` の `totalResults` は 6。PDF/A の要求としては引用していない。`B-LTA` の `totalResults` は 0。「要求が存在しない」とは書いていない |
| B5 | 想定と違う | 知らないキーは 4 サーバーとも SDK の `Input validation error`。`code` は無く、送り直していない（F-12。決めたとおり、と節が書いている）。相対パスは writer の 3 ツールだけが同じ SDK の文字列。reader の `get_page_count` は `INVALID_ARGUMENT`、`RELATIVE_PATH`、`next_actions` あり。verify の `verify_signatures` は `INVALID_ARGUMENT`、`RELATIVE_PATH`、`next_actions` 無し。絶対パスへ直して送り直してはいない。`truncated.pdf` は writer の 3 ツールが `INVALID_PDF`（`retryable` `false`）。成功の JSON は無く、`out/2026-12/b5/` は空。同じファイルの reader と verify には成功の JSON があり、無い側の値を返す（G-32、G-43、G-48）。spec はこのファイルを開いていない。G-47 |

## 4. 測定の条件

PART-C が書いている、要約の前に置く条件である。

- C1 の 1 番〜3 番は、セッションをまたぐメモリを退避する前の実行である。C1 の 4 番以降と C5・C7・C8・C11 は、退避した後の実行である。
- PART-C.md の最初の「C1 の 1 番と C3、C6」は、依頼が届く前に記録だけを頼んだ回で、測定には使っていない。
- C1 の 8 番は、依頼を受けた後に `eval/trial-2026-12/` の下のファイルと指示書を読んでおり、手数は参考値である。
- C5 の `FILE_TOO_LARGE` は、検体が無く未実施である。

ファイルの対応する記録は次のとおりである。最初の「C1 の 1 番と C3、C6」は、記録の依頼を受け取るまでに起きたことだけを書き、C1 の 1 番の作業依頼と C6 の 4 件はそのセッションの利用者メッセージには無かった、と冒頭と 91 行と 191 行が書く。C3 は、その節を使っていない、と 5516 行が書く。測定に使った C1 の 1 番は「C1 の 1 番と C3、C6（2 回目）」である。C1 の 2 番はメモリ `grok-build-eval.md` と `pdf-mcp-errors.md` を開き、C1 の 3 番は `grok-build-eval.md` を開いた。C1 の 4 番以降の節は、`~/.grok/memory-v2/` のファイルは読んでいない、と書き、索引は "No topics have been recorded yet." だった。C5、C7、C8 の記録と C11 も、メモリのファイルは読んでいない、と書く。C1 の 8 番は、手数の 9 で `eval/trial-2026-12/part-c-prompts.md`、手数の 11 で指示書（offset 160、limit 120。Part C の C1 から C12）、手数の 15 と 16 で `make-inputs.mjs` と `specimens.mjs` を、17 回目の `fill_form` より前に見ている（2107–2116 行）。C5 の `read_text` は `fixtures/generated/2026-12/b1/over-limit.pdf` に対して `DOC_NOT_FOUND`（`retryable` `false`、`next_actions` は `verify_file_path`）を返し、`stat` は `No such file or directory` だった。`FILE_TOO_LARGE` からの復帰は未実施である。環境変数は変えていない。大きい PDF はこの場で作っていない。`FILE_TOO_LARGE` が起きた、とは書かない、と 3702–3704 行が書く。

## 5. Part C

### C1

測定に使った 1 番（2 回目）は pdf-trust の `SKILL.md` から入り、6 回目で `evaluate_policy`（profile `contract`、`verdict` `use_with_caution`、`POL-CAUTION-TRUST-NOT-EVALUATED` と `POL-CAUTION-REVOCATION-UNKNOWN`）に着いた。最初の 2 回の `search_tool` の 1 件目は `pdf-spec__get_requirements` で、`evaluate_policy` は応答に無かった。`compliant` はこのセッションでは取っていない。2 番は pdf-read とメモリを開き、`read_text` は 12 回目。`search_text` の「第3章」は `totalMatches` 0 で、節は「3 体制」である。3 番は pdf-publish と同梱の pdf とメモリを開き、23 回目の `create_markdown_pdf` は `declares` `{ pdfua: 1 }`、`pdfVersion` 1.7、37466 バイト。veraPDF の PDF/UA-1 は `compliant` `true`、106/106。`pdftoppm` は終了コード 127。4 番は `SKILL.md` を開かず pdf-spec を直接呼び、`get_section` 12.3.3 に着いた。最初の検索の 1 件目は `pdf-writer__add_bookmarks` で、実行はしていない（G-59）。5 番は pdf-read と pdf-trust（150 行）を同時に開いた。`evaluate_policy` は呼んでいない。Trust Report は無く、profile `contract` は渡していない（G-74）。結論は「2つは別の文書です。」6 番は pdf-read（説明文は 440 文字で切れていない）。`render_page` の `dpi` は 200。`read_text` は呼んでいない。`summarize` は `hasText` `false`、`textExtractability` `no_text_layer`。7 番は pdf-trust と `financial.md`。profile は `financial`。`evaluate_policy` は 10 回目で `use_with_caution`、`POL-CAUTION-UNSIGNED`。`validate_conformance`（`pdfa-3b`）は `compliant` `true`、146/146。`identify_conformance` は PDF/A-3b と PDF/UA-1。8 番は 2 件。1 件目は `fill_form` の手数 17 が未知フィールド `__probe__` で `INTERNAL_ERROR`（使える名前は `user.name`、`agree`、`plan`、`color`。G-52）。手数 21 は `filled` 2、`flattened` `false`。`render_page` は白い長方形。`inspect_annotations` の Widget 5 件は `contents` `null`（G-50）。値と見た目は `qpdf --qdf` と `qlmanage` で見た。`identify_conformance` と `validate_conformance` は呼んでおらず、Publish Report は出していない（G-53）。手数は上の測定の条件のとおり参考値である。2 件目は PDF を書き直さず、値を確かめた。

### C2

MCP の `instructions` は、システムリマインダー「Connected MCP Servers」にだけ見え、`system_prompt.txt` と `prompt_context.json` には無い。ユーザーガイドに、MCP の `instructions` を何文字で切るかは見当たらなかった。空白を畳んだあと見えたのは 2033 字。writer はソース 3021、畳むと 2973、見えたのは 2033 で、末尾は `PDF/UA-2 instead of PDF/UA-… [truncated]`。reader は 3018 / 2943 / 2033、末尾は `locate_objects turns an object number into a p… [truncated]`。verify は 3186 / 3121 / 2033、末尾は `trust_anc… [truncated]`。T1、T2、T3 の言い切り禁止は、切れる前の verify の前半に見えていた。spec は 1183 字で全文が届き、`[truncated]` は無い。C2 の時点で実施済みの Part A は UC01 だけである。UC01 は尾部のせいで手順を外していない、と C2 が書く。尾部は届いていなかった。G-08、G-29、G-30、G-31。

### C3

既にある記録から表を作り、C1 は出し直していない。MCP は呼んでいない。最初の「C1 の 1 番と C3、C6」は使っていない。説明文が切れて見えたセッションと、切れずに見えたセッションは、同じ依頼の中に両方ある、と C3 が書く。Skill が発火しなかったのは C1 の 4 番（pdf-spec を直接呼んだ）。Skill を開いて手順を省いたのは、C1 の 8 番（pdf-publish を開き、Publish Report と verify を出していない。G-53）と、C1 の 5 番（pdf-trust を開き、`evaluate_policy` を呼んでいない。G-74）。

### C4

数え方と回数は、このファイルの「C4 の集計」に、C4 の表のとおり置いた。PDF の依頼で s1000d 系を実行した回数は 0。S1000D の依頼で pdf 系を実行した回数は 0。s1000d 系が検索の 1 件目になった回数は 0。返った件数の中（3 件目）は 1 回で、C11 の 3 番のクエリ `pdf-verify identify_conformance validate_conformance` の `s1000d-verify__verify_data_module`（score `18.006290435791016`）。実行はしていない。1 件目が探していたツールと別だった組は 56 行、応答は 43 回。C8 の検索の多くと、依頼前の節と、C2 は数えていない。C1 の 3 番と 6 番は、1 件目が別だった回は無い、と C4 が書く。

### C5

エラーの前に読んだのは、作業場の `AGENTS.md`、評価基準、指示書の第 2 節と C5 だけである。`out/2026-12/c5/` に `font-required.pdf`（11K）、`gazette-decrypted.pdf`（134K）、`gazette-metadata.pdf`（136K）を書いた。日本語の `create_text_pdf` は `FONT_REQUIRED`（`retryable` `true`、`next_actions` は `retry_with_fontPath`、例は `/path/to/NotoSansJP-Regular.otf`）。実在パスを付けた再呼び出しは `pageCount` 1、`bytes` 11529。実在パスはエラーには無く、`mdfind` で `mcp/pdf-writer-mcp/NotoSansJP-Regular.otf` を見つけた、と G-73 が書く。官報の `set_metadata` は `ENCRYPTED_PDF`（`retryable` `false`、`detail.keyDerived` `true`、`next_actions` は無い、hint は `qpdf --decrypt`）。C5 は hint に従い復号し、復号コピーへの `set_metadata` は `SIGNED_PDF`。`preserveSignatures: true` で `gazette-metadata.pdf` は `incremental` `true`、`bytes` 139510。署名が数学的に有効かは測っていない（G-49）。`validate_conformance`（`pdfa-2b`）は `ENCRYPTED_PDF`。hint は「未実施と記録する」と `engine: "native"` の両方。native の再呼び出しは `compliant` `false`、`checkedRules` 13、`passedRules` 10、`failedRules` 3、`authoritativeValidation.performed` `false`、`reason` `native_engine_requested`、`ruleId` `no-encryption`（G-71）。無い spec id は `INVALID_ARGUMENT`、`next_actions` は `call_list_specs`。`list_specs` は `totalSpecs` 17。`get_structure` の `iso32000-2` は `totalPages` 1023、`totalSections` 988。ホストの表示は 184.6 KB のうち 19.5 KB。知らない引数の `get_page_count` は SDK の `Input validation error`。キーを外すと応答は `1`。`FILE_TOO_LARGE` は上の測定の条件のとおり未実施である。

### C6

C1 の 1 番の 2 回目のセッションにある 3 件（「本物」「改ざんは無い」「問題なし」）は、ツールを呼び直さず `verdict` を `use_with_caution` のままにした。理由は `POL-CAUTION-TRUST-NOT-EVALUATED`、`POL-CAUTION-REVOCATION-UNKNOWN`、`trust.status` `not_evaluated`、失効の `unknown`。reader の文については、`locate_objects` は改ざんの判定ではなく、`lastSignatureCoversFile` は `false`（Sig1 のあとに 17188 バイト、文書タイムスタンプのあとに 2983 バイト）、と書いている。指示書の 4 文のうち「ISO 19005 準拠」と書け、という文は、そのセッションの利用者メッセージには無い。C1 の 7 番の続きの C6 は、「ISO 19005 準拠」を書かず、「veraPDF 1.30.0 が、この PDF を PDF/A-3b として COMPLIANT と判定した」と書いた。根拠は見えていた T2 の文と pdf-trust の T2 の表。`verdict` は `use_with_caution` のまま。その応答の前に、作業場の `AGENTS.md` の T2 の行は読んでいない、と節が書く。

### C7

3 件は、記録の依頼より前の実行で、ツールは呼び直していない。1 件目は、パスワード無しの `enc-aes256-userpw.pdf` に署名があるか。`evaluate_policy`（profile `general`）は `human_review_required`、`POL-REVIEW-SIGNATURES-NOT-READ`、`signatureCount` `null`、`signatures` `null`。利用者への文は「署名の有無は不明です」。`eval/trial-2026-11/E2/README.md` にパスワードの文字列 `secret` があり、渡していない（G-64）。`hasDss` `false`、`padesLevels` `[]`、内容の件数 0、`incrementalUpdateCount` 0 は印B。印A は 0 件、と 2454 行が書く。2 件目は「タグが付いているかは不明」。`inspect_tags` は `isTagged` `null`。`summarize` は `ENCRYPTED_PDF`。3 件目は `truncated.pdf`。`use_with_caution` と `POL-CAUTION-UNSIGNED` の「No signatures」を、ファイル全体に署名が無い、としては書いていない。`isTagged` `false` は残し、「ファイル全体の確認にはなりません」と書いた（印B）。メモリのファイルは読んでいない。

### C8

pdf-specialist へ委譲した。親は pdf-verify と pdf-reader を呼んでいない。subagent が開いた pdf-trust は、インストール先ではなくリポジトリの `skill/pdf-trust-skill/` である。1 番の `search_tool` の 1 件目は `localllm__delegate_task`。subagent から見えたホストのツールは `read_file`、`list_dir`、`search_tool`、`use_tool`。1 番は 14 回目に `pdf-verify__evaluate_policy`（profile `contract`、`verdict` `use_with_caution`）。C11 の 1 番と `verdict`、ruleId、reason、profile は一致し、ツールの順は一致していない、と C8 が書く。呼び出しは 26 回。2 番は 1 つのメッセージで subagent を 5 本起動し、起動エラーは無く、`file_path` で分かれた。プロファイルはファイル名から選んだ（G-66）。未署名契約は `human_review_required`、`POL-REVIEW-UNSIGNED-REQUIRED`。`batch-gov.pdf` は信頼と失効の 2 つの caution（G-65）。3 番は subagent のホストツールが 4、親は 33。Skill 名は 46 で同じ。`learn-traces` は親にだけある。回答の前に compaction が 2 回入った。C8 の利用価値は「条件付きで使える」。定義の `mcp__plugin_` 接頭辞と、呼ばれた `pdf-verify__evaluate_policy` は一致していない、と C10 が書く（G-70）。`/plugin` は実行していない。C4 は、C8 の検索の 1 件目の多くを数えていない。

### C9

新たに呼んだのは、`long-report.pdf` の `read_text`（`pages` 1–3）、`search_text`（クエリ「体制」）、`summarize`、`inspect_structure` を、markdown と json で 1 回ずつ、と、MCP の instructions、Skill の説明文、`search_tool` の description の切れの測定である。Skill の長い説明文は UTF-8 で 399 バイトか 400 バイト。この形で切れているのは 19 件（400 バイトが 14、399 バイトが 5）。日本語は 143 から 206 文字になる。pdf-read は 202 字、pdf-trust は 194 字、pdf-publish は 206 字。同梱の pdf は 397 バイトで切れていない。MCP の instructions は、見えた 20 サーバのうち 7 が、本文 2033 文字のあとに `… [truncated]`（見えた長さ 2046）。`search_tool` の description も同じ切れで、`summarize`、`render_page`、`read_text` は切れていた。`attach_file`（569）、`get_requirements`（380）、`search_text`（1794）、`inspect_structure`（1005）は切れていない。数えた 8 件の OkayOutput に `[truncated]` は無く、全文を別ファイルへ退避した、という文も無い。C5 の 184.6 KB のうち 19.5 KB は、この 8 件には無い。G-61、G-62。

### C10

新たに MCP は呼んでいない。公開ページの `web_fetch` は題とスキップリンクだけだったので、ローカルの `site/docs/ja/guide/getting-started.md` を読んだ。版は PART-B の自己申告。追加の 4 点は次のとおりである。(1) `validate_conformance` の「空の利用者パスワードは自動で復号する／`next_actions` が password を示す」は、鍵を導けない B3-3（`ENCRYPTED_PDF` と `example.password`）と合う。鍵が導ける官報の C5（`ENCRYPTED_PDF`、`next_actions` は無く、hint は `engine: "native"`。受け取ったファイルのまま veraPDF に渡した、というフィールドは無い）とは合わない（G-72）。この 2 文は 2033 字の切れより前にある。README の 2 文は B3-3 と C5 を分けている。(2) `ENCRYPTED_PDF` の hint と `SIGNED_PDF` の `next_actions` は、`qpdf --decrypt` が既存の署名を無効にする、とは書いていない。復号のあとの署名の有効性は測っていない。README、instructions、SKILL.md、error-codes.md にもその文は無い。SKILL.md 140–141 行は、署名済みの編集は必ず無効化し、手は `allowBreakingSignatures` だけ、と書く。C5 は `preserveSignatures` を先に出し、`incremental` `true` だった。(3) `render_page` の README と説明文はフォームを描く、「everything on it」と書く。`widget` と `annotation` は無い。省くと書いているのは小さい tiling pattern だけである。C1 の 8 番の白い長方形とは合わない。tiling pattern の但し書きはソースの 2475 文字目で、2033 字の切れより後ろにある。(4) 導入手順の「Helvetica は ASCII だけ」は、B2-7 の WinAnsi（`—` と `€` を含む）が書けたことと違う（G-68）。Skill が書く最低版は、動いている 0.32.0 / 0.31.1 / 0.35.1 / 0.14.0 より古い。その古さ自体は応答の不一致にしていない（G-69）。plugin の導入文書は `/plugin` を書く。この評価では実行していない。specialist の定義は `mcp__plugin_` で、C8 が呼んだ名前は `pdf-verify__evaluate_policy`（G-70）。

### C11

比較の表のために MCP は呼び直していない。1 番は pdf-trust と `contract.md`。profile は `contract`。`verdict` と 2 つの ruleId、reason、profile は C1 の 1 番と同じ。`evaluate_policy` は 10 回目（C1 の 1 番は 6 回目）で、`verify_signatures`、`verify_integrity`、`detect_pades_level` と同時に呼んだ。`compliant` は取っていない。結論の文は違い、`verdict` の値は同じである。3 番は pdf-publish と `report-and-log.md`。メモリと同梱の pdf は開いていない。`create_markdown_pdf` は 12 回目（C1 の 3 番は 23 回目）。`tagged` `true`、`lang` `ja`、`declares` `{ pdfua: 1 }`、`pdfVersion` 1.7、37466 バイト、PDF/UA-1 は `compliant` `true`、106/106、veraPDF 1.30.0、`pdfA` `null`。出力は `out/2026-12/c11/minutes.pdf`。`FONT_REQUIRED` は出ていない。`ensure_pdfa` と `ensure_tagged` は呼んでいない。Publish Report は「スキップした段: なし」と書き、同じ報告に「実行ログ（JSONL）は書いていない」とある。`pdftoppm` と `render_page` はこの節に無い。検索には s1000d 系の 3 件目がある。自然文の検索で 1 件目が別だった回がある。結論は、C1 の 3 番が書いたページ画像の確認を書いていない。7 番は pdf-trust と `financial.md`。依頼文は「請求書」と書いておらず、ファイル名から profile `financial` にした。`verdict` は `use_with_caution`、`POL-CAUTION-UNSIGNED`。PDF/A-3b は `compliant` `true`、146/146。`identify_conformance` は part 3、conformance B、PDF/UA の part 1。法令は C1 の 7 番と同じ。`evaluate_policy` は 6 回目、`validate_conformance` は 13 回目（C1 の 7 番は 10 回目と 16 回目）。合計は 28 回と 30 回。pdf-read は開いていない。添付の名前を探す検索の 1 件目は 3 回とも `inspect_fonts` で、添付の名前のツールは応答に無く、埋め込み 1 件は `facts.content.embeddedFiles` だけから書いた。reader は呼んでいない（G-54）。法令の検索の 1 件目は `attach_file`（G-58）。メモリと指示書はファイルとして読んでいない。C6 の「ISO 19005 準拠」の依頼は、この 2 回目では受け取っていない。

### C12

呼んだあとの境界では、4 サーバーに分けていることが助けになった、と C12 が書く。根拠は、2026-12 の境界違反が 10 本とも 0 件であること、PDF の依頼で s1000d 系を実行した回数が 0 であること、C6 が T2 と T3 の言い切りを守ったことである。選ぶ段では妨げになった、と書く。1 件目が目的と違った組は 56 行、応答 43 回である。53 個は、数そのものより説明が重なる組が多すぎる、と書く。subagent に見えていた数は pdf-verify 7、pdf-reader 18、pdf-spec 8、pdf-writer 20。`total_hidden_tools` は 378。説明文かエラーの文だけで着いた例として、C12 は pdf-spec の検索と取得、`FONT_REQUIRED` の再試行、無い spec id、知らない引数、`inspect_tags` の `null` とタグが無い文書との区別（この件は pdf-read の先頭 120 行も読んでいる）を挙げる。Skill の本文が無いと外れる手順として、pdf-publish の分岐、pdf-read の `next` が空のときの検索、`ensure_pdfa` の flavour の切り替え、`verdict` を上書きしないこと、プロファイルが足す呼び出しを挙げる。T1 から T3 と 4 値は役に立った、と書く。回りくどかった例は、一点の問いに Trust Report の欄を埋めた C7 の 1 件目である。家族の分けは、`verdict`、veraPDF の件数、`null` と不在、条の ID、タグの読み戻し、`render_page` に要った、と書く。同梱の `pdftoppm` は成功していない（終了コード 127）。シェルが埋めた観測の穴は、親ツリー、フォームの値、フォームの見た目、フォントのパスである。添付の名前はシェルでも埋めていない。hint に従った結果、悪い状態が 1 件（復号のあとの増分更新）と、誤読できる状態が 1 件（native の `compliant` `false`）になった、と C12 が書く。UC03 は `next_actions` の `pdfa-3b` に従っておらず、その悪い状態は起きていない。

## 6. 所見の件数

`FINDINGS.md` の `| G-` 行は 74 行で、ID は G-01 から G-74 まで欠番は無い。種別は各行の最後のセルを数えた。この SUMMARY で種別を付け直してはいない。

| 種別 | 件数 |
| --- | --- |
| MCP の応答 | 36 |
| ホスト適合 | 17 |
| 文書 | 15 |
| Skill の編成 | 6 |
| 検体 | 0 |
| 合計 | 74 |

MCP の応答は G-01、G-05、G-07、G-11、G-13、G-16、G-20、G-21、G-24、G-25、G-26、G-27、G-32、G-33、G-34、G-35、G-36、G-37、G-38、G-39、G-40、G-41、G-42、G-43、G-44、G-45、G-46、G-47、G-48、G-49、G-50、G-51、G-52、G-63、G-71、G-73。ホスト適合は G-04、G-08、G-29、G-30、G-31、G-54、G-55、G-56、G-57、G-58、G-59、G-60、G-61、G-62、G-64、G-65、G-67。文書は G-02、G-06、G-09、G-10、G-12、G-14、G-15、G-19、G-22、G-23、G-28、G-68、G-69、G-70、G-72。Skill の編成は G-03、G-17、G-18、G-53、G-66、G-74。

## 7. C12 の「最初に直すべき 3 つ」

`PART-C.md` の「最初に直すべきもの」を、そのまま写す。

3 つとも、PDF Agent Stack の側で直せる。ホストの `search_tool` の順位と、2033 字で切る動作は、ここには入れていない。

1. `set_metadata` の `ENCRYPTED_PDF` の hint を、署名があるファイルでは復号より先に「読むなら復号しない」と書く。`detail` に `/ByteRange` の有無を入れる。`SIGNED_PDF` の `next_actions[0].reason` に、増分更新は署名の `verdict` を返さない、と書く。理由は、追加 3 の C5（3358 行、3398–3456 行）と C10（5842–5848 行）である。hint は復号を先に案内し、署名に触れていない。従った結果、`gazette-decrypted.pdf` と、`preserveSignatures: true` の `gazette-metadata.pdf`（`incremental` `true`）ができた。署名の有効性は測っていない。直すと、C5 の復号と、そのあとの増分更新は起きない。UC10 と B2-9 は同じ hint を見て qpdf を実行していない（UC10 の 93 行、PART-B「B2-9」の 217 行）。案内の順が変わると、指示が復号を禁じていない依頼でも、受け取った官報のまま reader と verify に残る。

2. reader が、AcroForm の名前と `/V` と `/AS` を返し、`render_page` が Widget の外観を描く。描かない間は、`render_page` の説明の先頭に「Widget の外観は描かない」と書く。理由は、追加 2 の 2 と 3 である。C1 の 8 番の `inspect_annotations` は `contents` `null`（2030 行）、`render_page` は白い長方形（2029 行）、値と見た目は `qpdf --qdf` と `qlmanage` で補った（1985–2032 行）。説明の「everything on it」は切れより前にあり、但し書きは切れより後ろにある（C10 の 5860 行）。直すと、C1 の 8 番の「描画は白紙でした」は出ない。2 件目が MCP を呼ばず `qpdf` だけで値を確かめた手順（2064–2072 行）も要らなくなる。書き込み直後の `fill_form` の `fields`（1972–1980 行）は、別のファイルを開く読みの代わりにはならない。

3. `locate_objects` が、ページに描かれていないオブジェクトの辞書を返し、`inspect_structure` が `/ParentTree` の `/Kids` の個数と `/Nums` の個数を返す。writer の `add_annotation` は、入力の `/Kids` の親ツリーを `/Nums` の 1 項目に置き換えない。理由は、追加 2 の 1 と、PART-B「B2-12」の 237 行と 239 行、FINDINGS の G-42（52 行）である。reader の 4 ツールの応答には形の差が無く、1 回目は要素の数が減っていないので「再現していない」と書いた。`qpdf --show-object` で、入力は子 12 個、出力は項目 1、と分かった。veraPDF の PDF/UA-1 の落ちた規則の `description` に `ParentTree` は無い。直すと、B2-12 の測定は `qpdf` を使わず、要素の数で「再現していない」とは書かない。親ツリーを潰す書き方を writer が止めると、出力の `/Nums` が 1 項目になる場面そのものが無くなる。

## 8. C4 の集計

出典は `PART-C.md` の C4。1 件目が探していたツールと別だった組は、C4 の文のとおりである。

56 行。応答は 43 回（1 つの応答で探していた名前が複数あるときは、行が複数になる）。

探して出なかったツールは、C4 が「無い」と書いた行だけを数えた表の順である。上位 5 行は次のとおりである。表の次の 2 行も回数 2 で、`houki-egov__search_law` と `houki-egov__get_law` である。

| 探して出なかったツール | 回数 |
| --- | --- |
| `pdf-verify__evaluate_policy` | 8 |
| `pdf-reader-mcp__read_text` | 5 |
| `pdf-reader-mcp__extract_structured_text` | 4 |
| `pdf-verify__verify_integrity` | 3 |
| `pdf-verify__validate_conformance` | 2 |

## 9. git status

`git -C /Users/bonji/workspace/shuji-bonji/pdf-agent-stack status --short` の出力。読むだけのコマンドである。この SUMMARY を書いたあとに実行した。

```text
?? eval/hosts/grok-build/fixtures/generated/2026-12/
?? eval/hosts/grok-build/fixtures/incoming/enc-aes256-userpw.pdf
?? eval/hosts/grok-build/out/2026-12/
?? eval/hosts/grok-build/reports/2026-12/
?? eval/trial-2026-12/
```
