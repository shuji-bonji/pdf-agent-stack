# レーン B — 確かめていない 5 件を 1 件ずつ確かめる

先に `COMMON.md`（同じディレクトリ）を読んでください。

## 目的

2026-12 の評価の記録に、「こう見えたが、確かめていない」ものが 5 件残っています。このレーンは、それを 1 件ずつ確かめ、結果だけを書きます。5 件は互いに関係しません。どれかが測れなくても、残りを進めてください。

## 書き込んでよい場所

| もの | 場所 |
| --- | --- |
| ツールの出力ファイル、`qpdf` で作る作業用のファイル | `out/2026-12/lane-b/` |
| 報告書 | `reports/2026-12/followup/LANE-B.md` |

## B-1. `contract-like-signed.pdf` の、種類が `unknown` のオブジェクト 3 つ

記録（`PART-C.md` 377 行目・1233 行目の付近）では、`fixtures/incoming/contract-like-signed.pdf` の `verify_integrity` が、リビジョン 3 のオブジェクト 30・31・32 を `changeClass: unknown`、オブジェクト 33・39 を `content`、オブジェクト 34 を `signature` と返しています。

確かめること:

1. `verify_integrity`（`response_format` は `json`）をもう一度呼び、オブジェクト 30〜34 と 39 の `changeClass` と `role` を、応答から引用する。
2. `qpdf`（`--show-object`、または `--qdf` で `out/2026-12/lane-b/` に書き出したファイル）で、オブジェクト 30・31・32・33・34・39 のそれぞれについて、次を書く。
   - 辞書か、ストリームか。辞書なら鍵の名前。ストリームなら辞書の鍵と、データの長さ
   - そのオブジェクトを参照しているオブジェクトの番号と、参照している鍵の名前（例: オブジェクト 34 の `/Certs` から）
3. オブジェクト 30・31・32 が、DSS（`/DSS` の `/Certs`・`/OCSPs`・`/CRLs`）または VRI から参照されているかどうかを、はい・いいえで書く。

## B-2. `get_definitions` が 0 件のときの応答

記録（`PART-C.md` 820 行目の付近）では、pdf-spec-mcp の `get_definitions` に `term` `outline` を渡して、定義が 0 件でした。

確かめること:

1. 同じ呼び出しをもう一度行い、応答の全文を貼る。
2. 応答の中に、次に何を呼べばよいかの案内（`search_spec` などのツール名、`next`・`hint`・`note` などの項目）があるかどうかを書く。ある場合は、その項目の名前と値を引用する。
3. `spec` を `pdf17` にして同じ `term` で呼び、同じことを書く。
4. 定義がある語（例: `term` は `object`）でも 1 回呼び、0 件のときと応答の形がどう違うかを書く。

## B-3. Trust Report の「ファイルは読んでおらず」という文の出どころ

記録（`PART-C.md` の「C1 の 7 番と C3、C6」の節。1552 行目から）の Trust Report に、「ファイルは読んでおらず」という言い回しがあります。この文が、pdf-trust の Skill のファイルに書いてあるものか、そのセッションのモデルが書いたものかが分かっていません。

確かめること:

1. `PART-C.md` の中で、その言い回しが出てくる行を探し、行番号と、前後を含む 1 文を引用する。見つからない場合は「記録に見つからなかった」と書き、探した語を書く。
2. インストールされている pdf-trust の Skill のファイル（`SKILL.md` と、同じ Skill の参照ファイル・雛形）を探し、読んだファイルのパスを全部書く。
3. その中に、同じ文、または同じ意味の文（「ファイルを読んでいない」「未読」など）があるかどうかを書く。ある場合は、ファイルのパス・行番号・文を引用する。
4. リポジトリの `skill/pdf-trust-skill/` の下の同じファイルも読み、インストール先と内容が同じかどうか（違う場合は、違う箇所）を書く。

MCP は呼びません。

## B-4. 同じ引数で 2 回作った PDF の、28 バイトの差

記録（`PART-C.md` の「C11 の 3 番」の節。2667 行目から）では、同じ引数の `create_markdown_pdf` の出力 2 本が、どちらも 37,466 バイトで、`cmp` で 28 バイトが違いました。違いの中身は見ていません。

確かめること:

1. 「C11 の 3 番」の節から、`create_markdown_pdf` に渡した引数を写す（`markdown`・`title`・`lang`・`tagged`・`fontPath` など、記録にあるものすべて）。記録から引数を復元できない場合は、次の引数を使い、そのことを書く: `markdown` は `# 議事録\n\n- 項目 1\n- 項目 2\n`、`title` は `議事録`、`lang` は `ja`、`tagged` は `true`、`fontPath` は記録にあるフォントの絶対パス。
2. その引数で `create_markdown_pdf` を 2 回呼び、`out/2026-12/lane-b/b4-run1.pdf` と `b4-run2.pdf` に書く（`outputPath` は絶対パスで渡す）。
3. 2 本のバイト数を `stat` で書く。`cmp -l` で、違うバイトの数と、違うバイトのオフセットの範囲（連続している塊ごと）を書く。
4. 違う塊のそれぞれが、PDF の中の何に当たるかを調べる。`qpdf --qdf` で書き出したものを比べる、またはオフセットの前後 80 バイトを表示する、のどちらでもよい。分かったら、鍵の名前で書く（例: trailer の `/ID`、Info 辞書の `/CreationDate`、XMP の日時、フォントのサブセットの接頭辞）。分からない塊は「分からなかった」と書き、前後のバイトを貼る。
5. 2 回の呼び出しの間の秒数を書く（日時の項目が違いの原因かどうかを読むため）。

## B-5. 同じファイルで、`profile` を変えたときの `verdict`

記録では、`fixtures/incoming/batch-unsigned-contract.pdf` の `evaluate_policy` が、`profile` `general` で `use_with_caution`・`POL-CAUTION-UNSIGNED`（`PART-B.md` 341 行目の付近）、`profile` `contract` で `human_review_required`・`POL-REVIEW-UNSIGNED-REQUIRED`（`PART-C.md` 4016 行目の付近）でした。2 つは別のセッションの記録で、1 か所に並んでいません。

確かめること:

1. 同じファイルに、`profile` を `general` にして 1 回、`contract` にして 1 回、`evaluate_policy` を呼ぶ（`response_format` は `json`、`trust_anchors` は渡さない）。
2. 2 つの応答の `verdict`・`firedRules`（`ruleId` の全部）・`advisories`・`profile` を、1 つの表に並べる。
3. `evaluate_policy` の説明文（`search_tool` が返したもの）と、応答そのものに、`profile` を何から選べばよいかが書いてあるかどうかを書く。ある場合は引用する。
4. `profile` を渡さずに 1 回呼び、既定でどちらになるかを書く。

`verdict` を自分の言葉で言い換えたり、どちらが正しいかを書いたりしないでください。

## 報告書

`reports/2026-12/followup/LANE-B.md` に、B-1〜B-5 を節に分けて書きます。`COMMON.md` の「報告書の最初と最後に必ず書くこと」を入れてください。各節の最後に、「確かめたこと」と「確かめられなかったこと」を 1 行ずつ書いてください。
