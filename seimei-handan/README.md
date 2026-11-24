# 五格姓名判断

日本語の静的サイトです。姓と名を入力すると五格の画数・吉凶、総合鑑定、仕事運・恋愛運・金運・対人運を表示します。入力はブラウザ内のメモリで処理します。

## 計算方法

姓と名は表示された字形のまま区別します。天格は姓、地格は名の合計です。それぞれ一文字の場合は1画を加えます（霊数）。人格は姓の末字と名の初字の合計、外格は天格＋地格−人格、総格は霊数を除いた姓名の合計です。1〜81画に吉凶を表示します。

総合鑑定は人格・総格・外格・地格・天格の順で、吉数が示す場面と凶数が示す注意点を参照します。運勢別の参照先は、仕事運が人格・総格、恋愛運が地格・外格、金運が総格・人格、対人運が外格・天格です。

## データと出典

- 漢字画数は [Unicode 17.0 Unihan](https://github.com/unicode-org/unicodetools/tree/main/unicodetools/data/ucd/17.0.0/Unihan) の kTotalStrokes を圧縮して格納し、日本向けの kAlternateTotalStrokes を優先し、一部の漢字は KanjiVG の筆画数で補正します。Unicode License V3 の原文は LICENSE-UNICODE.txt に同梱しています。異体字セレクタ付きなど、辞書で字形を確定できない文字は画数を手入力できます。
- 基本のかなは [KanjiVG](https://github.com/KanjiVG/kanjivg)（© Ulrich Apel、[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)）のSVGの筆画数から集計し、かな画数表を同ライセンスで提供しています。濁点は2画、半濁点は1画。小書き文字は対応する通常のかなと同じ画数です。「々」は記号自体の3画です。
- 吉凶の数値分類は [Stellica「姓名判断の画数早見表」](https://www.stellica.jp/blog/name-reading-strokes) を参照し、同記事の解説文や図版は使用していません。鑑定文と各運勢への対応は本サイト独自です。

## 動作確認

index.html をブラウザで開き、山田 太郎を入力します。天格8、人格9、地格13、外格12、総格21です。凶の人格・外格と大吉の地格・総格が混在します。

続けて「林 明」で一字姓・一字名の霊数と外格2画、「沢」と「澤」で字体による違い、「はな」「ガク」でかなの計算を確認します。異体字セレクタ付きの「葛󠄀」に100画を手入力し、内訳の手入力表示と範囲外の扱いを確認します。

## GitHub Pagesへの公開

このフォルダー内のファイルをリポジトリの main ブランチのルート、または seimei-handan/ フォルダーに置きます。Settings → Pages → Build and deployment で Deploy from a branch を選び、main と /(root) を選択して保存します。ビルド完了後、Pages 設定に表示される URL を開きます。サブフォルダーに置いた場合は URL の末尾に seimei-handan/ を付けます。[GitHub公式手順](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
