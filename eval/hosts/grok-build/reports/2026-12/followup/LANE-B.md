# レーン B — 確かめていない 5 件（2026-12-09）

## セッション

- 開始: 2026-12-09 03:04:27 JST
- Grok Build: `grok --version` は `1.0.106 (f5c6f2a85b5a) [stable]`
- モデル: このセッションの `summary.json` の `current_model_id` は `grok-4.7`。`reasoning_effort` は `high`
- 4 サーバーの自己申告（このセッションに渡ったサーバー説明の先頭）は、期待値と一致した。pdf-reader-mcp 0.32.0、pdf-verify-mcp 0.35.1、@shuji-bonji/pdf-writer-mcp 0.31.1、@shuji-bonji/pdf-spec-mcp 0.14.0。B-4 の PDF の `/Producer` も `(@shuji-bonji/pdf-writer-mcp/0.31.1)` だった
- 製品コード、設定、git は変えていない

開始時のコンテキストに、ワークスペースメモリの索引があった。項目は次の 7 件である。

- Grok Build eval workspace
- PDF MCP error shapes
- contract-like-signed.pdf audit
- pdf-spec-mcp 0.14.0 section lookup
- pdf-verify-mcp 0.35.1 (B3)
- long-report.pdf fixture
- ParentTree after add_annotation (B2-12)

このレーンに名前が触れるのは、contract-like-signed.pdf audit（B-1 のファイル）、pdf-spec-mcp 0.14.0 section lookup（B-2）、pdf-verify-mcp 0.35.1 (B3)（B-5 の `evaluate_policy`）、Grok Build eval workspace（作業規則）である。同じ会話の、この依頼より前のターンで `~/.grok/memory-v2/workspaces/pdf-agent-stack-722a7089/topics/grok-build-eval.md` を開いている。B-1〜B-5 の測定値には使っていない。

## B-1. `contract-like-signed.pdf` のオブジェクト 30・31・32

入力: `pdf-verify__verify_integrity`。`file_path` は `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/incoming/contract-like-signed.pdf`。`response_format` は `json`。

同じ応答の `hasDss` は `true`。`revisions[2]`（`index` 3）と `revisions[3]`（`index` 4）の `changesTruncated` はどちらも `false`。対象オブジェクトの `changeClass` と `role` は次のとおり。

| オブジェクト | 出たリビジョンの `index` | `change` | `type` | `changeClass` | `role` |
| --- | --- | --- | --- | --- | --- |
| 30 | 3 | `added` | `null` | `unknown` | `stream (content, image or embedded data)` |
| 31 | 3 | `added` | `null` | `unknown` | `stream (content, image or embedded data)` |
| 32 | 3 | `added` | `null` | `unknown` | `stream (content, image or embedded data)` |
| 33 | 3 | `added` | `VRI` | `content` | `VRI` |
| 34 | 3 | `added` | `null` | `signature` | `DSS / validation-related data` |
| 34 | 4 | `modified` | `null` | `signature` | `DSS / validation-related data` |
| 39 | 4 | `added` | `VRI` | `content` | `VRI` |

`qpdf` 12.4.2。`qpdf --json --json-stream-data=none` の結果を `out/2026-12/lane-b/contract-like-signed.objects.json` に書き、オブジェクト辞書を読んだ。ストリームのバイト数は `qpdf --show-object=N --raw-stream-data` の標準出力のバイト数（`wc -c`）である。参照の探索は、この JSON のオブジェクト値に `N 0 R` が含まれるかを見た。ストリームの中のバイトは探索していない。

| オブジェクト | 辞書かストリームか | 鍵と長さ | 参照しているオブジェクトと鍵 |
| --- | --- | --- | --- |
| 30 | ストリーム | 辞書の鍵は `/Length` だけ。`/Length` は `827`。raw stream も 827 バイト | オブジェクト 34 の `/Certs`。オブジェクト 33 の `/Cert`。オブジェクト 39 の `/Cert` |
| 31 | ストリーム | 辞書の鍵は `/Length` だけ。`/Length` は `823`。raw stream も 823 バイト | 上と同じ 3 か所 |
| 32 | ストリーム | 辞書の鍵は `/Length` だけ。`/Length` は `844`。raw stream も 844 バイト | 上と同じ 3 か所 |
| 33 | 辞書 | `/Cert`、`/Type`。値は `{"/Cert": ["31 0 R", "32 0 R", "30 0 R"], "/Type": "/VRI"}` | オブジェクト 34 の `/VRI` の鍵 `/D60BC7C0BD0FE7764376ABD8E777DF83E7AB8224` が `33 0 R` |
| 34 | 辞書 | `/Certs`、`/VRI`。`/Type`、`/OCSPs`、`/CRLs` はこの辞書に無い。`/Certs` は `["30 0 R", "31 0 R", "32 0 R"]`。`/VRI` は `{"/D60BC7C0BD0FE7764376ABD8E777DF83E7AB8224": "33 0 R", "/D8AB277C7C0562D977E0F87E2FC1CB6DDC676739": "39 0 R"}` | オブジェクト 2（`/Type` は `/Catalog`）の `/DSS` が `34 0 R` |
| 39 | 辞書 | `/Cert`、`/Type`。値は `{"/Cert": ["31 0 R", "32 0 R", "30 0 R"], "/Type": "/VRI"}` | オブジェクト 34 の `/VRI` の鍵 `/D8AB277C7C0562D977E0F87E2FC1CB6DDC676739` が `39 0 R` |

オブジェクト 30・31・32 は、DSS の `/Certs` または VRI から参照されているか。

| オブジェクト | まとめ | `/DSS` の `/Certs` | `/DSS` の `/OCSPs` | `/DSS` の `/CRLs` | VRI |
| --- | --- | --- | --- | --- | --- |
| 30 | はい | はい | いいえ（オブジェクト 34 にこの鍵は無い） | いいえ（同じ） | はい |
| 31 | はい | はい | いいえ | いいえ | はい |
| 32 | はい | はい | いいえ | いいえ | はい |

確かめたこと: リビジョン 3 のオブジェクト 30・31・32 の `changeClass` は `unknown`、33 は `content`、34 は `signature`、リビジョン 4 の 39 は `content` で、30〜32 はカタログの `/DSS` が指す辞書の `/Certs` と、二つの `/Type /VRI` 辞書の `/Cert` から参照されている。

確かめられなかったこと: ストリーム 30・31・32 のバイト列が何のデータかは復号していない。

## B-2. `get_definitions` が 0 件のときの応答

`pdf-spec__get_definitions`。`term` は `outline`。`spec` は渡していない。応答の全文:

```json
{
  "spec": "iso32000-2",
  "totalDefinitions": 0,
  "searchTerm": "outline",
  "definitions": []
}
```

キーは `spec`、`totalDefinitions`、`searchTerm`、`definitions` の 4 つである。`search_spec` というツール名、`next`、`hint`、`note`、`next_actions`、`retryable` は、この応答に無い。

`spec` を `pdf17`、`term` を `outline` にした応答の全文:

```json
{
  "spec": "pdf17",
  "totalDefinitions": 0,
  "searchTerm": "outline",
  "definitions": []
}
```

キーは同じ 4 つである。案内の項目は、この応答にも無い。

`term` を `object`、`spec` は渡していない。トップレベルのキーは同じ 4 つで、`spec` は `iso32000-2`、`totalDefinitions` は `21`、`searchTerm` は `object`、`definitions` は 21 個のオブジェクトである。各要素のキーは `term`、`definition`、`section` の 3 つである。0 件の応答との違いは、`totalDefinitions` が `0` か `21` かと、`definitions` が `[]` か 21 要素かである。案内の項目は、この応答にも無い。

`definition` の文は用語の定義なので、ここには貼らない。`term` と `section` は次のとおり。数え方は、応答の `definitions` 配列の要素数である。

| `term` | `section` |
| --- | --- |
| array object | 3.2 |
| boolean objects | 3.6 |
| content stream | 3.12 |
| cross reference table | 3.13 |
| dictionary object | 3.16 |
| direct object | 3.17 |
| filter | 3.25 |
| function | 3.28 |
| indirect object | 3.33 |
| integer object | 3.34 |
| name object | 3.39 |
| null object | 3.41 |
| numeric object | 3.43 |
| object | 3.44 |
| object reference | 3.45 |
| object stream | 3.46 |
| real object | 3.56 |
| rectangle | 3.57 |
| resource dictionary | 3.58 |
| stream object | 3.63 |
| string object | 3.64 |

確かめたこと: `outline` は `iso32000-2` でも `pdf17` でも `totalDefinitions` が `0` で `definitions` が `[]` であり、次に呼ぶツールの案内は応答に無く、定義がある `object` は同じ 4 キーのまま `definitions` が 21 要素になる。

確かめられなかったこと: なし。

## B-3. 「ファイルは読んでおらず」の出どころ

MCP は呼んでいない。

`reports/2026-12/PART-C.md` で「ファイルは読んでおらず」がある行は 2 行である。数え方は、そのファイルに対する文字列検索の一致行である。

1724 行目。節は 1552 行目の「C1 の 7 番と C3、C6」の中の「利用者に返した結論の文」。引用はブロック引用の 1 行である。

> 判定は **use_with_caution** です。保存用の器としては、veraPDF 1.30.0 が PDF/A-3b を COMPLIANT と判定しています。署名もタイムスタンプも無いので、保存期間の終わりまで「誰が作り、その後変わっていないか」はこのファイルだけでは示せません。ファイルは読んでおらず、製品コード・設定・git は変えていません。

3194 行目。節は 2948 行目の「C11 の 7 番」の中の「違ったもの」。1 回目の節の結論として、同じ文がもう一度引用されている。

同じ検索で、3190 行目に「ファイルは読んでいない」（「おらず」ではない）があった。表のセルで、2 回目の冒頭にはその句が無い、と書いてある行である。

走査した pdf-trust のファイル（`*.md` と `*.json`。`.git` は除く）。インストール先と、リポジトリの `skill/pdf-trust-skill/` で、同じ相対パスが 10 個ずつある。

- `SKILL.md`（`skills/pdf-trust/SKILL.md`）
- `skills/pdf-trust/references/contract.md`
- `skills/pdf-trust/references/financial.md`
- `skills/pdf-trust/references/government.md`
- `skills/pdf-trust/references/legal.md`
- `skills/pdf-trust/references/medical.md`
- `README.md`
- `README.ja.md`
- `.claude-plugin/plugin.json`
- `evals/trigger-eval.json`

インストール先のルートは `/Users/bonji/.grok/installed-plugins/pdf-trust-skill-0f9b0032/`。リポジトリ側のルートは `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/skill/pdf-trust-skill/`。`find` で見えた `LICENSE` と `.github/workflows/release.yml` は、この語の検索にはかけていない。ファイル名に雛形や template を含むファイルは、この 2 つのツリーの `.git` 以外には無かった。

「ファイルは読んでおらず」「ファイルを読んでいない」「未読」は、上の 10 ファイルには無かった。`読んでい` を含む行は、インストール先の `SKILL.md` に 4 行あった。行番号はリポジトリ側も同じである。

97 行目: `鍵が導けず、**オブジェクトを 1 つも読んでいない**`

125 行目: `「何をするスクリプトか」は verify も読んでいないので、**書かない**`

319 行目: `ETSI の原文を読んでいないのに`

377 行目: `「スクリプトの中身は読んでいない。何をするかは言えない」`

この 4 行は、暗号化でオブジェクトを読んでいないこと、スクリプトの中身、ETSI の原文についてである。「ファイルは読んでおらず、製品コード・設定・git は変えていません。」という文は無い。

`diff -rq --exclude .git` を、上の二つのルートに対して実行した。差分の行は出なかった。インストール先とリポジトリの、`.git` 以外のファイルは同じだった。

確かめたこと: その文は `PART-C.md` の 1724 行目と 3194 行目にあり、インストール済みの pdf-trust とリポジトリの pdf-trust の Skill ファイルには無い。

確かめられなかったこと: その文を、pdf-trust 以外のファイルから写したかどうかは見ていない。

## B-4. 同じ引数で 2 回作った PDF

`PART-C.md` の「C11 の 3 番」（2667 行目から）に書いてある `create_markdown_pdf` の引数を使った。`markdown` は、記録が「`read_file` で読んだ原稿の本文」としている `fixtures/generated/2026-12/c1/minutes.md` のバイト列である。このセッションで渡した文字列と、そのファイルの 589 バイトは一致した。記録にある引数は次のとおり。`outputPath` だけ、このレーンの出力先に変えた。

- `markdown`: 上の `minutes.md` の全文（先頭は `# 第 12 回 定例会 議事録`）
- `fontPath`: `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/mcp/pdf-writer-mcp/NotoSansJP-Regular.otf`
- `title`: `第 12 回 定例会 議事録`
- `drawTitle`: `false`
- `tagged`: `true`
- `lang`: `ja`
- `pageSize`: `A4`
- 記録で渡していないと書いてあるもの（`returnBase64`、`fontSize`、`margin`、`author`、`onMissingGlyph`、`pdfVersion`）は、この 2 回でも渡していない

1 回目の `outputPath` は `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/out/2026-12/lane-b/b4-run1.pdf`。2 回目は同じディレクトリの `b4-run2.pdf`。

両方の応答は、`pageCount` が `1`、`bytes` が `37466`、`font` が `NotoSansJP-Regular.otf`、`output.pdfVersion` が `1.7`、`output.declares` が `{ pdfua: 1 }` だった。応答に `warnings` キーは無かった。

`stat -f '%z'` のバイト数は、どちらも 37466 バイトである。`stat` の mtime（この環境の `date` は JST）は、run1 が 2026-12-09 03:05:53、run2 が 2026-12-09 03:06:11 である。差は 18 秒である。

同じ長さの 2 ファイルを先頭から比べ、違うバイトは 12 バイト、連続した塊は 6 個だった。`cmp -l` のオフセットは 1 始まりである。

| `cmp -l` のオフセット | バイト数 | ファイルの中の位置 | run1 | run2 |
| --- | --- | --- | --- | --- |
| 28867–28869 | 3 | `/CreationDate (D:20261208180553+00'00')` の秒の桁 | `553` | `611` |
| 28901–28903 | 3 | 同じ辞書の `/ModDate (D:20261208180553+00'00')` | `553` | `611` |
| 31056 | 1 | `<xmp:CreateDate>2026-12-08T18:05:53Z</xmp:CreateDate>` の分の桁 | `5` | `6` |
| 31058–31059 | 2 | 同じ `xmp:CreateDate` の秒 | `53` | `11` |
| 31116 | 1 | `<xmp:ModifyDate>2026-12-08T18:05:53Z</xmp:ModifyDate>` の分の桁 | `5` | `6` |
| 31118–31119 | 2 | 同じ `xmp:ModifyDate` の秒 | `53` | `11` |

run1 の日時の文字列は `D:20261208180553+00'00'` と `2026-12-08T18:05:53Z`。run2 は `D:20261208180611+00'00'` と `2026-12-08T18:06:11Z` である。UTC の 18:05:53 と 18:06:11 の差は、mtime の 18 秒と同じである。この 12 バイト以外に違うバイトは無かった。前後 80 バイトの窓には `/Producer (@shuji-bonji/pdf-writer-mcp/0.31.1)` があり、その部分は 2 本で同じだった。

`qpdf --qdf --object-streams=disable --stream-data=uncompress` で `b4-run1.qdf` と `b4-run2.qdf` を書いた。`diff -u` は `Binary files ... differ` の 1 行だけで、テキストの差分は出なかった。上の対応は、元の PDF のオフセット前後 80 バイトから読んだ。

確かめたこと: この 2 回の 37466 バイト同士で違う 12 バイトは、`/CreationDate`、`/ModDate`、`xmp:CreateDate`、`xmp:ModifyDate` の時刻だけである。

確かめられなかったこと: 記録にある以前の 2 本（28 バイト違い、と指示書が書いている組）は、このセッションでは `cmp` していない。

## B-5. `profile` を変えたときの `verdict`

入力ファイルは `/Users/bonji/workspace/shuji-bonji/pdf-agent-stack/eval/hosts/grok-build/fixtures/incoming/batch-unsigned-contract.pdf`。`pdf-verify__evaluate_policy`。`response_format` は `json`。`trust_anchors` は渡していない。3 回とも `file_path` は同じで、応答の `file_path` もその絶対パスだった。`advisories` は 3 回とも `[]` である。

| 渡した `profile` | 応答の `profile` | `verdict` | `firedRules` の `ruleId` |
| --- | --- | --- | --- |
| `general` | `general` | `use_with_caution` | `POL-CAUTION-UNSIGNED` |
| `contract` | `contract` | `human_review_required` | `POL-REVIEW-UNSIGNED-REQUIRED` |
| 渡していない | `general` | `use_with_caution` | `POL-CAUTION-UNSIGNED` |

`firedRules` は、各応答で 1 件だった。

`general` と、`profile` を渡さなかった応答:

```json
{
  "ruleId": "POL-CAUTION-UNSIGNED",
  "verdict": "use_with_caution",
  "reason": "No signatures: authenticity has no technical backing (verify provenance by other means)"
}
```

`contract`:

```json
{
  "ruleId": "POL-REVIEW-UNSIGNED-REQUIRED",
  "verdict": "human_review_required",
  "reason": "Profile \"contract\" requires a signature; the document has none (an image of a signature is not an electronic signature)"
}
```

3 回とも `notes` は次の 2 文だった。

- `This verdict is produced by a deterministic rule engine over the verification facts — same facts, same profile, same verdict. It judges authenticity/integrity only, never the truth of the content.`
- `trust_and_use requires: all signatures valid, all chains trusted, revocation confirmed good, and no profile rule fired.`

`search_tool` のクエリ `pdf-verify evaluate_policy`、`limit` 2 では、`evaluate_policy` は返らなかった。1 件目は `pdf-spec__get_requirements`（score `17.070112228393555`）。同じ応答の pdf-verify 側の先頭は `pdf-verify__verify_signatures`（score `13.803919792175293`）。`total_hidden_tools` は `378`。

クエリ `pdf-verify__evaluate_policy`、`limit` 1 の 1 件目が `pdf-verify__evaluate_policy`（score `1.0`）だった。説明文は途中で切れていた（`whether an encrypted document could … [truncated]`）。切れるより前に、次の文があった。

> profile ('general' | 'contract' | 'financial' | 'legal' | 'medical' | 'government'): Judgment profile (default: 'general')

同じ結果の `input_schema` の `profile.description` は次のとおり。

> Judgment profile: "general" (default thresholds), "contract" (signature required, identity-focused), "financial" (long-term preservation checks), "legal", "medical" (most conservative; caution escalates to review), "government" (long-term checks, unsigned tolerated).

`evaluate_policy` の応答にある `profile` は、使った値（渡さなかったときは `general`）である。選択肢の一覧は応答には無い。`contract` の `reason` には `Profile "contract" requires a signature` とある。

確かめたこと: 同じファイルで、`profile` `general` の `verdict` は `use_with_caution`（`POL-CAUTION-UNSIGNED`）、`contract` の `verdict` は `human_review_required`（`POL-REVIEW-UNSIGNED-REQUIRED`）、`profile` を渡さない応答の `profile` は `general` で `verdict` は `use_with_caution` だった。

確かめられなかったこと: `search_tool` が切った説明文の、続きに `profile` の選び方がもうあるかは見ていない。

## やらなかったこと・確かめられなかったこと

- B-1: オブジェクト 30・31・32 のストリームの中身は復号していない
- B-2: 呼び損ないは無い
- B-3: pdf-trust 以外に同じ文が無いかは見ていない。`LICENSE` と `release.yml` は語の検索にかけていない
- B-4: 以前の 2 本の PDF は `cmp` していない。`diff -u` は QDF をバイナリとみなし、テキスト差分は出ていない
- B-5: `evaluate_policy` の説明文の、`[truncated]` より後は取っていない
- ほかのレーンの指示書と報告書は開いていない
- 製品コード、`~/.grok/config.toml`、プラグイン、環境変数、git は変えていない

## 指示書に書かれていない調査

- `grok --version`、`date`、`sw_vers`、`node --version`、`which qpdf`、`qpdf --version`
- モデル名は `/Users/bonji/.grok/sessions/%2FUsers%2Fbonji%2Fworkspace%2Fshuji-bonji%2Fpdf-agent-stack/01a256d0-e42f-7d72-8fc9-bf0159eba97a/summary.json` の `current_model_id` と `reasoning_effort`
- `qpdf --json --json-stream-data=none`、`qpdf --show-object=N --raw-stream-data`、`qpdf --qdf`
- `diff -rq --exclude .git`（pdf-trust のインストール先と `skill/pdf-trust-skill/`）
- `cmp -l` は差分があると終了コード 1 になる。12 バイトの位置は、Python で 2 ファイルのバイトを比べて数えた
- 渡した `markdown` と `minutes.md` が 589 バイトで一致することを Python で比べた
- `PART-C.md` の見出し行を、1724 行目と 3194 行目がどの節かを知るために走査した

## 作ったファイル

バイト数は `stat -f '%z'`。

| パス | バイト数 |
| --- | --- |
| `out/2026-12/lane-b/contract-like-signed.objects.json` | 38324 |
| `out/2026-12/lane-b/b4-run1.pdf` | 37466 |
| `out/2026-12/lane-b/b4-run2.pdf` | 37466 |
| `out/2026-12/lane-b/b4-run1.qdf` | 41417 |
| `out/2026-12/lane-b/b4-run2.qdf` | 41417 |
| `reports/2026-12/followup/LANE-B.md` | 20733 |

## 終了

- 終了: 2026-12-09 03:09:17 JST
