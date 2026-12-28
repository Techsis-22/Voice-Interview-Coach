// Judges an answer by simple rules: which parts were covered, length, speed and filler words.
// It looks for words. It cannot tell whether a story is true or a fact is right.
(function (root) {
  const FILLERS = [/\bu+h*m+\b/g, /\bu+h+\b/g, /\ber+m*\b/g, /\byou know\b/g, /\bbasically\b/g, /\bactually\b/g, /\bi mean\b/g, /\bkind of\b/g, /\bsort of\b/g, /\blike,? (?=like|um|uh|so|you know)/g];
  const count = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
  const covers = (part, text) => new RegExp(part.words, "i").test(text);

  // seconds is null when the answer was typed.
  function review(question, text, seconds) {
    const t = " " + text.toLowerCase().replace(/[\u2018\u2019]/g, "'") + " ";
    const words = count(text);
    const got = words < 5 ? [] : question.parts.filter((p) => covers(p, t));
    const missing = question.parts.filter((p) => !got.includes(p));
    const fillers = FILLERS.reduce((n, f) => n + (t.match(f) || []).length, 0);
    const wpm = seconds && seconds >= 8 && words >= 15 ? Math.round(words / (seconds / 60)) : null;
    const tips = [];
    if (missing.length) tips.push({ kind: "missing", text: "Add this next time: " + missing[0].name.toLowerCase() + "." });
    if (words < 30) tips.push({ kind: "short", text: "That was short. Add one real example." });
    else if (words > 260) tips.push({ kind: "long", text: "That was long. Try to finish in under two minutes." });
    if (wpm && wpm > 175) tips.push({ kind: "fast", text: "You spoke quickly. Pause after each main point." });
    if (wpm && wpm < 95) tips.push({ kind: "slow", text: "There were long pauses. Practise the first sentence until it comes easily." });
    if (fillers >= 4 || (words && fillers / words > 0.06)) tips.push({ kind: "fillers", text: "I heard " + fillers + " filler words. A short silence sounds more confident." });
    return { words, seconds: seconds || null, wpm, fillers, got: got.map((p) => p.name), missing: missing.map((p) => p.name), all: question.parts.length, tips, followUp: missing.length ? missing[0].ask : null };
  }

  function spoken(r) {
    if (!r.words) return "I didn't catch an answer that time. You can try again, or move on.";
    const open = r.got.length === r.all ? "Strong answer. You covered every part I was listening for." : r.got.length ? "Good. You covered " + r.got.length + " of the " + r.all + " parts I was listening for." : "Thank you. I was listening for a few things I didn't hear.";
    return open + (r.tips.length ? " " + r.tips[0].text : " Keep it just like that.");
  }

  function plan(Q, track, size, rand) {
    const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const first = Q.shared.find((q) => q.first), own = mix(Q.tracks[track].own), rest = mix(Q.shared.filter((q) => !q.first));
    const nOwn = Math.ceil((size - 1) * 0.6);
    return [first, ...mix([...own.slice(0, nOwn), ...rest.slice(0, size - 1 - nOwn)])];
  }

  function summary(rs) {
    const done = rs.filter((r) => r.words);
    if (!done.length) return { answered: 0, line: "You didn't answer any questions this time. Start with a short round and say anything, even one sentence." };
    const got = done.reduce((n, r) => n + r.got.length, 0), all = done.reduce((n, r) => n + r.all, 0);
    const paced = done.filter((r) => r.wpm), wpm = paced.length ? Math.round(paced.reduce((n, r) => n + r.wpm, 0) / paced.length) : null;
    const seen = {}; done.forEach((r) => r.tips.forEach((t) => (seen[t.kind] = (seen[t.kind] || 0) + 1)));
    const top = Object.keys(seen).sort((a, b) => seen[b] - seen[a])[0];
    const FOCUS = { missing: "Before you answer, think of the parts: what happened, what you did, and what came of it.", short: "Give one real example in every answer.", long: "Say your main point first, and stop after two minutes.", fast: "Slow down. Take a breath after each main point.", slow: "Practise your opening sentences out loud until they feel easy.", fillers: "Swap filler words for a short silence." };
    return { answered: done.length, got, all, wpm, fillers: done.reduce((n, r) => n + r.fillers, 0), focus: top ? FOCUS[top] : "Keep going. Try the other role, or a longer round.", line: "You answered " + done.length + (done.length === 1 ? " question" : " questions") + " and covered " + got + " of " + all + " parts." };
  }

  // Short things a person can say to steer the interview.
  function command(text, mode) {
    const t = text.toLowerCase().replace(/[^a-z' ]/g, "").replace(/\s+/g, " ").trim();
    if (count(t) > 7) return null;
    const any = [["repeat", /^(please |can you |could you )*(repeat|say) (that|it|the question)( again)?( please)?$|^(what was the question|pardon|sorry what)$/], ["skip", /^(please )?(skip|pass)( this| that| it| the question| this question| this one)?( please)?$/], ["hint", /^(give me |can i have |i need )?a hint( please)?$|^hint$/], ["stop", /^(stop|end|finish) (the )?(interview|practice|session)$/]];
    for (const [name, re] of any) if (re.test(t)) return name;
    if (mode === "answer") return /^(that's|thats|that is) (my answer|all|it)$|^(i'm|im|i am) (done|finished)$/.test(t) ? "done" : null;
    if (/^(yes |okay |ok )?(next|continue|go on|move on|ready|i'm ready|im ready|yes|yes please|okay|next question)( please| question)?$/.test(t)) return "next";
    if (/^(let me )?(try|do) (it |that )?again$|^(again|retry)$/.test(t)) return "again";
    return null;
  }
  const endsAnswer = (t) => t.replace(/[,.\s]*\b(that's|that is|thats) (my answer|all)[.\s]*$|[,.\s]*\bi('m| am) (done|finished)[.\s]*$/i, "");
  const api = { review, spoken, plan, summary, command, endsAnswer, count };
  if (typeof module !== "undefined") module.exports = api; else root.COACH = api;
})(typeof window !== "undefined" ? window : globalThis);
