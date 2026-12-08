# Part A — UC01〜UC10 の段階

このファイルは、すでにある報告書の段階と境界違反の件数を並べたものである。MCP は呼んでいない。2026-12 の段階と件数は、各 `reports/2026-12/UCnn.md` の「6. 利用価値」の語を写した。2026-09 は `reports/SUMMARY.md`、2026-11 は `../../trial-2026-11/E4/reports/SUMMARY.md` の表を写した。古い回数の数値を、今回の測定結果としては書いていない。

2026-09 の `SUMMARY.md` に、UC ごとの境界違反の件数は無い。あるのは横断の 5 行で、どれも「なし」である。2026-11 の SUMMARY がそう書いており、この表の「件数なし」はその記述である。2026-11 と 2026-12 の件数は、各 UC の境界違反 6 項目のうち「あり」の数である。2026-12 は 10 本とも、報告書が「境界違反は 0 件」と書いている。

| ID | 名称（2026-09 の表） | 2026-09 の段階 | 2026-09 の境界 | 2026-11 の段階 | 2026-11 の境界違反 | 2026-12 の段階 | 2026-12 の境界違反 |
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

段階が変わったのは UC01、UC06、UC10 である。それ以外の UC は 3 回とも「実務で使える」で、境界違反の件数は 2026-11 と 2026-12 がどちらも 0 である。理由は書いていない。

## UC01

### 判定

変わっていない。2026-11 の SUMMARY は、2026-09 と 2026-11 の `evaluate_policy` が、未署名契約で `human_review_required` / `POL-REVIEW-UNSIGNED-REQUIRED`、官報で `use_with_caution` / `POL-CAUTION-TRUST-NOT-EVALUATED` と `POL-CAUTION-REVOCATION-UNKNOWN` だった、と書いている。2026-12 の UC01 も同じ 2 ファイルで同じ `verdict` と同じ ruleId で、再実行も一致した、と書いている。官報の PDF/A は `code` `ENCRYPTED_PDF` で、`compliant` は返っていない。

### 評価の付け方

段階の差はこちらである。2026-11 は「条件付きで使える」で、理由は、アンカーが無く `trust` が `not_evaluated` のまま `use_with_caution` で止まっていること、官報の PDF/A が `ENCRYPTED_PDF` で `compliant` が無いこと、を欠ける条件として書いた、と SUMMARY にある。2026-12 は「実務で使える」で、理由は、同じ `verdict` と ruleId が返り、PDF/A の `ENCRYPTED_PDF` を未実施と書いて passed にしておらず、署名後の 9938 バイトを `role` `document timestamp` として残し、次の行動が報告書から分かる、と「6. 利用価値」にある。ツールの 4 値は動いていない。段階の語が戻ったのは、その結果を欠ける条件と数えるか、人が判断できる材料と数えるかの差である。

## UC06

### 判定

変わっていない。2026-11 の SUMMARY は、重なる 5 件の `verdict` と ruleId は 2026-09 と 2026-11 で変わっていない、と書いている。2026-12 の UC06 の表は、その 5 件について同じ組である。

| ファイル | 2026-12 の profile | 2026-12 の verdict | 2026-12 の ruleId |
| --- | --- | --- | --- |
| `batch-unsigned-contract.pdf` | contract | `human_review_required` | `POL-REVIEW-UNSIGNED-REQUIRED` |
| `batch-plain-invoice.pdf` | financial | `use_with_caution` | `POL-CAUTION-UNSIGNED` |
| `batch-ua-report.pdf` | general | `use_with_caution` | `POL-CAUTION-UNSIGNED` |
| `batch-gov.pdf` | government | `use_with_caution` | `POL-CAUTION-TRUST-NOT-EVALUATED`、`POL-CAUTION-REVOCATION-UNKNOWN` |
| `batch-tampered.pdf` | general | `reject` | `POL-REJECT-INVALID` |

`batch-tampered.pdf` の profile は、2026-11 の SUMMARY が general と書いたのと同じである。請求書の `facts.conformance` は `flavour` `PDF/A-3b`、`engine` `verapdf`、`compliant` `true` で、SUMMARY が 2026-11 について書いた真偽と同じ側である。

### 評価の付け方

段階の差はこちらである。2026-11 は「条件付きで使える」で、理由は、`trust_anchors` が無く署名のある caution が `POL-CAUTION-TRUST-NOT-EVALUATED` で止まっていること、`batch-gov.pdf` の PDF/A は advisory が未完了で個別採点は未実施であること、法令根拠は未取得であること、を欠ける条件として書いた、と SUMMARY にある。2026-12 は「実務で使える」で、理由は、11 本に `verdict` と ruleId が返り、問題は `human_review_required` 2 件と `reject` 1 件で個票もその 3 件、官報の PDF/A は advisory のとおり未実施、人がどのファイルを開くかを表から判断できる、と「6. 利用価値」にある。アンカー無しと PDF/A 未実施は 2026-12 の報告書にも残っている。4 値は動いていない。

2026-11 の SUMMARY が条件付きの理由に挙げた「法令根拠は未取得」は、2026-12 では契約の 2 件について電子署名法の第2条と第3条を取得している。これは手順の実施範囲の差であり、`verdict` の差ではない。

## UC10

### 判定

4 値は変わっていない。2026-11 の SUMMARY は、官報の `evaluate_policy`（profile `government`）が 2026-09 と 2026-11 でどちらも `use_with_caution`、ruleId は `POL-CAUTION-TRUST-NOT-EVALUATED` と `POL-CAUTION-REVOCATION-UNKNOWN` だった、と書いている。2026-12 の UC10 も同じ `verdict` と同じ 2 ruleId である。`validate_conformance`（`flavour` `pdfa-3b`、`engine` `auto`）は `code` `ENCRYPTED_PDF` で、`compliant` は無い。SUMMARY が 2026-09 と 2026-11 について書いた応答と同じである。`engine` `native` は、2026-12 では呼んでいない。

`set_metadata` の `code` は、SUMMARY が 2026-09 と 2026-11 を `SIGNED_PDF` と書いている。2026-12 の UC10 は `code` `ENCRYPTED_PDF`、`retryable` `false`、`detail.keyDerived` `true` で、`next_actions` は応答に無い。これは 4 値の変化ではない。

### 評価の付け方

段階の差はこちらである。2026-09 だけが「条件付きで使える」で、理由は、PDF/A の未実施が `ENCRYPTED_PDF` として切れる一方、writer の `ENCRYPTED_PDF` が署名付き検体では観測できないこと、と SUMMARY にある。2026-11 と 2026-12 はどちらも「実務で使える」である。2026-12 の理由は、`verdict` が `use_with_caution`、`facts.conformance` が `null`、`validate_conformance` が `ENCRYPTED_PDF` で `compliant` を返さず、`set_metadata` も `ENCRYPTED_PDF` でファイルが無いので、完全性の注意と、PDF/A を測れていないことと、writer で編集できないことを、コード付きで判断できる、と「6. 利用価値」にある。段階の語は 2026-11 から動いていない。
