const ratings = new Map();
const ratingGroups = {
  "大吉": [1,5,11,13,15,16,18,21,23,24,25,29,31,32,33,39,41,45,47,48,52,61,63,65,67,68,81],
  "吉": [3,6,7,8,17,35,37,57],
  "中吉": [27,30,38,40,42,50,51,53,55,58,71,73,75,77,78],
  "凶": [2,4,9,10,12,14,19,20,22,26,28,34,36,43,44,46,49,54,56,59,60,62,64,66,69,70,72,74,76,79,80],
};
for (const [rating, counts] of Object.entries(ratingGroups)) {
  counts.forEach(count => ratings.set(count, rating));
}

// 各数理の象意を表す、鑑定文用の短い主題（1〜81画順）。
const themes = ("開拓 揺れ 活気 つまずき 調和 信頼 意志 継続 感受性 停滞 再出発 孤立 才知 焦り 人望 包容 独立 粘り 機転 空回り 主導 迷い 勢い 蓄積 工夫 波乱 自負 軋轢 見通し 浮沈 堅実 好機 飛躍 反発 穏やかさ 背負い込み 信念 専門性 展開 過信 地道さ 散漫 出費 行き違い 発展 脇の甘さ 援助 知恵 急変 山谷 盛衰 計画 外面 不安 動揺 中断 再起 踏ん張り 消耗 誘惑 熟達 対立 円満 偏り 安定 束縛 前進 探究 孤軍 強引さ 準備 失速 慎重さ 直進 手堅さ 固執 緩急 出だし 疲弊 停止 結実").split(" ");

const key = ["天格","人格","地格","外格","総格"];
const contexts = [
  ["家や身近な環境との関わり", "慣れたやり方で進める場面", "周囲の慣習だけで決める"],
  ["考え方や判断の傾向", "自分で方針を決める場面", "結論を急ぎ、確認を飛ばす"],
  ["関心の向け方や物事の始め方", "新しいことに取り組む場面", "一度に手を広げすぎる"],
  ["周囲との接し方", "人と役割や意見を調整する場面", "相手の意図を確かめずに言い返す"],
  ["物事を長く続けるときの傾向", "長期の見通しを立てる場面", "予定や負担を見直さずに続ける"],
];
function calculate(surname, given) {
  const sum = values => values.reduce((total, count) => total + count, 0);
  const a = sum(surname), b = sum(given);
  const extraA = Number(surname.length === 1), extraB = Number(given.length === 1);
  const last = surname.at(-1), first = given[0];
  const top = a + extraA, bottom = b + extraB, middle = last + first;
  const values = [top, middle, bottom, top + bottom - middle, a + b];
  const parts = (numbers, extra) => numbers.join(" ＋ ") + (extra ? " ＋ 1（霊数）" : "");
  const formulas = [parts(surname, extraA), last + " ＋ " + first, parts(given, extraB), top + " ＋ " + bottom + " − " + middle, parts([...surname, ...given], 0)];
  return values.map((count, i) => ({
    name: key[i], count, formula: formulas[i], rating: ratings.get(count),
    theme: themes[count - 1], context: contexts[i],
  }));
}

function explain(row) {
  const [scope, scene, caution] = row.context;
  if (!row.rating) return scope + "を見る格です。この画数は数理表の範囲外です。";
  let meaning = scene + "では「" + row.theme + "」が読み解く手がかりです。";
  if (row.rating === "凶") meaning += caution + "ことに注意。";
  if (row.rating === "中吉") meaning += "進め方を一度見直す余裕を取りましょう。";
  return scope + "を見る格です。" + meaning;
}

function overall(rows) {
  const priority = [1,4,3,2,0].map(i => rows[i]);
  const positive = priority.find(row => ["大吉","吉"].includes(row.rating));
  const mixed = priority.find(row => row.rating === "中吉");
  const warning = priority.find(row => row.rating === "凶");
  const strength = positive ?? mixed;
  if (!strength && !warning) return "五格とも数理表の範囲外です。上の一覧で画数と計算式を確認できます。";
  let result = strength
    ? strength.context[1] + "では、" + strength.name + "の「" + strength.theme + "」が生かせそうです。"
    : "まず、" + warning.name + "の「" + warning.theme + "」を手がかりに、行動の順序を見直してみましょう。";
  if (warning) result += "とくに、" + warning.context[1] + "では、" + warning.name + "の「" + warning.theme + "」を踏まえ、" + warning.context[2] + "ことに注意。";
  else result += "手応えがあった進め方を振り返り、次の場面で試せる形にしておきましょう。";
  if (rows[4].rating && rows[4] !== strength && rows[4] !== warning) result += "長い目で見ると、総格の「" + rows[4].theme + "」も意識しておきたいところです。";
  return result;
}

const categories = [
  ["仕事運", 1, 4, "仕事の段取りや、役割を引き受ける際の判断"],
  ["恋愛運", 2, 3, "気持ちの伝え方や、関係を深めるときの距離感"],
  ["金運", 4, 1, "長期の予算や、支出を決める際の判断"],
  ["対人運", 3, 0, "人との調整や、慣れた集団での接し方"],
];
function readCategory(rows, category) {
  const [, first, second, subject] = category;
  const related = [rows[first], rows[second]].filter(row => row.rating);
  if (!related.length) return "参照する二つの格が数理表の範囲外です。";
  const main = related[0];
  const warning = related.find(row => row.rating === "凶");
  const rest = related[1];
  let result = subject + "は、" + main.name + "の「" + main.theme + "」から読みます。";
  if (rest) result += rest.context[1] + "には、" + rest.name + "の「" + rest.theme + "」も意識しましょう。";
  if (warning) result += warning.context[1] + "では、" + warning.context[2] + "ことに注意。";
  return result;
}
