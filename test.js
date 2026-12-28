// Run with: node test.js
const Q = require("./questions.js"), C = require("./coach.js");
let bad = 0; const ok = (name, yes, more) => { if (!yes) { bad++; console.log("  FAIL", name, more || ""); } };
const all = [...Q.shared, ...Q.tracks.data.own, ...Q.tracks.business.own];
const get = (id) => all.find((q) => q.id === id);
ok("ids are unique", new Set(all.map((q) => q.id)).size === all.length);
for (const q of all) { ok(q.id + " is complete", q.q && q.hint && q.parts.length >= 3 && q.parts.every((p) => p.name && p.ask && new RegExp(p.words))); ok(q.id + " no long dashes", !/\u2014/.test(JSON.stringify(q)));
  if (q.model) { const r = C.review(q, q.model, 30); ok(q.id + " model answer covers every part", !r.missing.length, r.missing); }
  const off = C.review(q, "The weather was lovely and we ate rice near the river while birds sang", 8); ok(q.id + " off-topic answer is not praised", off.got.length <= 1, off.got); }
// Good and thin answers, written separately from the word lists.
const cases = [
  ["yourself", "I'm a data analyst with a background in science. Last year I led a small group that won a competition with a dashboard. I'm looking for a role where I can solve business problems.", 3],
  ["yourself", "I was born in the north and I have two brothers and I like football very much.", 0],
  ["mistake", "I sent a report with the wrong total because I forgot a filter. I corrected it within the hour and told my manager. Now I check totals twice before sending.", 3],
  ["mistake", "Once I sent a report with the wrong total and it was embarrassing for everybody.", 1],
  ["cleaning", "I would delete duplicates, fill or remove the blanks, fix the date formats and then compare the totals with the original file.", 4],
  ["cleaning", "I would just open it in Excel and tidy everything until it looks nice.", 0],
  ["joins", "Inner join returns only matching rows from both tables. Left join returns everything from the left table and shows null when there is no match.", 3],
  ["median", "If there are outliers, like a few very high salaries, I use the median because it is the middle value.", 3],
  ["disagree", "I would meet both of them to learn why, compare the requests with the project goal, and ask the sponsor to decide.", 3],
  ["success", "I would set a target at the start, compare the numbers after launch with the baseline, and survey the staff who use it.", 3],
  ["scope", "I'd ask what problem it solves, explain the impact on the deadline, and offer to put it in the next phase.", 3],
];
for (const [id, text, want] of cases) { const r = C.review(get(id), text, null); ok("covers " + want + ": " + text.slice(0, 40), r.got.length === want, r.got); }
const long = "word ".repeat(100);
ok("speed", C.review(get("why"), long, 60).wpm === 100); ok("no speed when typed", C.review(get("why"), long, null).wpm === null);
ok("fast tip", C.review(get("why"), "word ".repeat(200), 60).tips.some((t) => t.kind === "fast"));
ok("fillers", C.review(get("why"), "um so basically I uh want this you know job", 5).fillers === 4);
ok("normal 'like' is not a filler", C.review(get("why"), "I like your work and people like you", 5).fillers === 0);
ok("silence", /didn't catch/.test(C.spoken(C.review(get("why"), "", null))));
for (const [t, m, w] of [["Skip this question", "answer", "skip"], ["can you repeat the question", "answer", "repeat"], ["give me a hint", "answer", "hint"], ["That's my answer.", "answer", "done"], ["next question please", "between", "next"], ["let me try again", "between", "again"], ["yes", "answer", null], ["I had to skip a meeting to finish the report on time", "answer", null], ["stop the interview", "between", "stop"], ["next I cleaned the data", "answer", null]]) ok("command: " + t, C.command(t, m) === w, C.command(t, m));
ok("ending words are removed", C.endsAnswer("I fixed the report. That's my answer.") === "I fixed the report");
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const used = new Set();
for (let i = 0; i < 400; i++) for (const tr of ["data", "business"]) for (const n of [3, 5, 8]) { const p = C.plan(Q, tr, n, rand); ok("round size", p.length === n && new Set(p).size === n && p[0].id === "yourself"); p.forEach((q) => used.add(q.id)); }
ok("every question can come up", used.size === all.length);
const s = C.summary([C.review(get("mistake"), cases[2][1], 12), C.review(get("why"), "", null)]); ok("summary counts answers only", s.answered === 1 && s.got === 3 && s.all === 3, s);
console.log(all.length + " questions checked"); console.log(bad ? bad + " PROBLEMS" : "ALL PASS"); process.exitCode = bad ? 1 : 0;
