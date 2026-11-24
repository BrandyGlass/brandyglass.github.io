const select = id => document.getElementById(id);
const form = select("reading-form");
const surnameInput = select("surname");
const givenInput = select("given");
const results = select("results");
const manual = select("manual");
const manualFields = select("manual-fields");
const message = select("message");
const segmenter = new Intl.Segmenter("ja", {granularity: "grapheme"});
const names = () => [surnameInput, givenInput].map(input =>
  Array.from(segmenter.segment(input.value.trim()), part => part.segment)
);
const supported = /^(?:\p{Unified_Ideograph}|\p{Script=Hiragana}|\p{Script=Katakana}|[々ー\uF900-\uFAFF\u{2F800}-\u{2FA1F}])[\u3099\u309A\uFE00-\uFE0F\u{E0100}-\u{E01EF}]*$/u;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function render(parts, manualCounts) {
  const counts = parts.map(chars => chars.map(char => lookupStroke(char) ?? manualCounts.get(char)));
  const rows = calculate(...counts);
  select("cards").replaceChildren(...rows.map(row => {
    const card = element("div", "", "card");
    card.append(element("strong", row.name), element("span", row.count + "画", "count"),
      element("span", row.rating ?? "吉凶判定の対象外", row.rating === "凶" ? "rating warning" : "rating"));
    return card;
  }));
  select("breakdown").textContent = parts.map((chars, group) => {
    const entries = chars.map((char, i) => char + " " + counts[group][i] + "画" + (manualCounts.has(char) ? "（手入力）" : ""));
    return (group === 0 ? "姓　" : "名　") + entries.join(" ／ ");
  }).join("　｜　");
  select("formulas").replaceChildren(...rows.flatMap(row => [
    element("dt", row.name), element("dd", row.formula + " ＝ " + row.count + "画"),
  ]));
  const reading = (title, content) => {
    const article = element("article", "");
    article.append(element("h3", title), element("p", content));
    return article;
  };
  select("explanations").replaceChildren(...rows.map(row => reading(row.name, explain(row))));
  select("overall").textContent = overall(rows);
  select("categories").replaceChildren(...categories.map(category => reading(category[0], readCategory(rows, category))));
  results.hidden = false;
  select("result-title").focus();
}

for (const input of [surnameInput, givenInput]) {
  input.addEventListener("input", () => {
    manual.hidden = results.hidden = true;
    manualFields.replaceChildren();
    message.textContent = "";
  });
}
manualFields.addEventListener("input", () => { results.hidden = true; });

form.addEventListener("submit", event => {
  event.preventDefault();
  message.textContent = "";
  const parts = names();
  if (parts.some(chars => chars.length === 0 || chars.length > 20 || chars.some(char => !supported.test(char)))) {
    message.textContent = "姓と名を、それぞれ20文字以内の漢字か、かなで入力してください。";
    return;
  }
  const unknown = [...new Set(parts.flat().filter(char => lookupStroke(char) === undefined))];
  if (unknown.length && manual.hidden) {
    manual.hidden = false;
    for (const char of unknown) {
      const label = element("label", char + " の画数");
      const input = element("input", "");
      input.type = "number";
      input.inputMode = "numeric";
      input.min = "1";
      input.max = "999";
      input.step = "1";
      input.required = true;
      label.append(input);
      manualFields.append(label);
    }
    manualFields.querySelector("input").focus();
    return;
  }
  const fields = manualFields.querySelectorAll("input");
  const manualCounts = new Map(unknown.map((char, index) => [char, fields[index].valueAsNumber]));
  render(parts, manualCounts);
});
