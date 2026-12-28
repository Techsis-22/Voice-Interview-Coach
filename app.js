// Runs the interview: speaks, listens, and moves between the screens.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), C = window.COACH, Q = window.QUESTIONS;
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, synth = window.speechSynthesis;
  const android = /android/i.test(navigator.userAgent), still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const SILENCE = 6000, WARNING = 3500, MIN_WORDS = 6;
  const show = (id, yes) => { $(id).hidden = !yes; }, say = (id, t) => { $(id).textContent = t; };
  let state = "home", run = 0, energy = 0;
  let questions = [], at = 0, results = [], typing = false, track = "data";
  let first = null, prompt = "";          // the first answer, kept while a follow-up is asked
  let finals = [], interim = "", startedAt = 0, heardAt = 0;
  let rec = null, listening = null, timer = 0;

  // Every change of step gets a new number. Late events from an old step carry the old number and are ignored.
  const step = () => { stopListening(); if (synth) synth.cancel(); return ++run; };
  function go(name) {
    state = name; document.body.dataset.state = name;
    show("home", name === "home"); show("stage", name === "speaking" || name === "listening"); show("review", name === "review"); show("report", name === "report");
    const inside = name !== "home" && name !== "report"; show("progress", inside); show("end", inside);
    if (still.matches) draw(0);
  }

  // ---------- Speaking ----------
  let picked = false, keep = null;
  const RANK = ["en-NG", "en-GB", "en-KE", "en-ZA", "en-IE", "en-AU", "en-US"];
  function voices() {
    const rank = (v) => { const i = RANK.indexOf(v.lang.replace("_", "-")); return (i < 0 ? 9 : i) * 10 + (/ezinne|sonia|libby|female|hazel/i.test(v.name) ? 0 : /natural|google/i.test(v.name) ? 1 : 2); };
    return (synth ? synth.getVoices() : []).filter((v) => /^en/i.test(v.lang)).sort((a, b) => rank(a) - rank(b));
  }
  function fillVoices() {
    const list = voices(), old = $("voice").value; $("voice").textContent = "";
    if (!list.length) { $("voice").add(new Option("No voice found. Questions will be shown on screen.", "")); $("hear").disabled = true; return; }
    $("hear").disabled = false;
    list.forEach((v) => $("voice").add(new Option(v.name.replace(/^Microsoft |\(Natural\)/g, "").trim(), v.voiceURI)));
    if (picked && list.some((v) => v.voiceURI === old)) $("voice").value = old;
  }
  // Long speech is cut off by some browsers, so it is said one sentence at a time.
  function speak(text, id, then) {
    const voice = voices().find((v) => v.voiceURI === $("voice").value), bits = text.match(/[^.?!]+[.?!]*/g) || [text]; let i = 0;
    const next = () => {
      if (id !== run) return;
      if (i >= bits.length) return void setTimeout(() => id === run && then(), 250);
      if (!voice) { i = bits.length; return void setTimeout(next, 500); }
      const u = (keep = new SpeechSynthesisUtterance(bits[i++].trim())); u.voice = voice; u.lang = voice.lang; u.rate = 0.98;
      let over = false; const end = () => { if (!over) { over = true; clearTimeout(guard); next(); } };
      const guard = setTimeout(() => { if (id === run) synth.cancel(); end(); }, 4000 + u.text.length * 120);   // in case the browser never says it finished
      u.onend = u.onerror = end; u.onstart = u.onboundary = () => { energy = 1; };
      synth.speak(u);
    };
    next();
  }

  // ---------- Listening ----------
  const heard = () => [...finals, interim].join(" ").replace(/\s+/g, " ").trim();
  function stopListening() {
    listening = null; clearInterval(timer);
    if (rec) { const r = rec; rec = null; r.onresult = r.onend = r.onerror = r.onstart = null; try { r.abort(); } catch (e) {} }
  }
  function listen(id, on) {
    const me = (listening = {}); let quick = 0, lang = $("accent").value, ready = false;
    const open = () => {
      if (me !== listening || id !== run) return;
      const r = (rec = new Rec()), began = Date.now(); let ended = "", taken = 0;
      r.lang = lang; r.interimResults = true; r.continuous = !android;
      r.onstart = () => { if (!ready) { ready = true; on.ready(); } };
      r.onresult = (e) => {
        if (me !== listening) return; quick = 0; energy = 1; let part = "";
        for (let i = 0; i < e.results.length; i++) {
          const t = e.results[i][0].transcript.trim();
          if (!e.results[i].isFinal) part += " " + t;
          else if (i >= taken) { taken = i + 1; if (t) on.final(t); if (me !== listening) return; }
        }
        ended = part.trim(); on.interim(ended);
      };
      r.onerror = (e) => {
        if (e.error === "language-not-supported" && lang !== "en-US") lang = "en-US";
        else if (["not-allowed", "service-not-allowed", "audio-capture", "network", "language-not-supported"].includes(e.error)) { stopListening(); on.fail(e.error); }
      };
      r.onend = () => {   // browsers stop by themselves after a while, so carry on where it left off
        if (me !== listening) return;
        if (ended) { on.final(ended); if (me !== listening) return; on.interim(""); }
        quick = Date.now() - began < 700 ? quick + 1 : 0;
        if (quick >= 6) { stopListening(); on.fail("stopped"); } else setTimeout(open, 200);
      };
      try { r.start(); } catch (e) { stopListening(); on.fail("stopped"); }
    };
    open();
  }
  const WHY = { "not-allowed": "The microphone is blocked. Allow it in your browser's address bar, or type your answers.", "service-not-allowed": "This browser won't turn speech into text here. You can type your answers.", "audio-capture": "No microphone was found. Plug one in, or type your answers.", network: "The speech service could not be reached. Check your internet, or type your answers." };

  // ---------- The interview ----------
  const q = () => questions[at], NOTE = "Say “that's my answer” when you finish, or stop talking for six seconds.";
  function buttons() {
    const l = state === "listening"; show("answer", !l); show("done", l); show("skip", l); show("repeat", l); show("showHint", l && !first && $("hint").hidden);
    show("mic", l && typing && !!Rec); show("typing", l && typing); show("type", l && !typing); say("done", typing ? "Send answer" : "I'm done");
  }
  function ask(lead, text) {
    const id = step(); finals = []; startedAt = heardAt = 0; $("typed").value = ""; go("speaking"); prompt = text; say("progress", "Question " + (at + 1) + " of " + questions.length);
    say("status", first ? "Amara has a follow-up" : "Amara is asking"); say("question", text); say("notice", ""); show("heard", false); show("hint", false); buttons(); $("question").focus({ preventScroll: true }); window.scrollTo(0, 0);
    speak((lead ? lead + " " : "") + text, id, take);
  }
  function start() { at = 0; results = []; first = null; ask("Hello, I'm Amara. Let's practise. Take your time with each answer.", q().q); }
  function take() {
    const id = step(); interim = ""; go("listening"); buttons();
    if (typing) { say("status", "Your turn"); show("heard", false); $("typed").focus(); return; }
    let since = Date.now(); heardAt = heardAt && Date.now();
    say("status", "Starting the microphone"); say("notice", "If your browser asks, allow the microphone."); paint();
    listen(id, {
      ready() { since = Date.now(); say("status", "Listening to you"); say("notice", NOTE); },
      final(t) { mark(); finals.push(t); interim = ""; paint(); steer(t); },
      interim(t) { interim = t; if (t) mark(); paint(); },
      fail(why) { toTyping(WHY[why] || "The microphone keeps stopping. You can type your answers."); },
    });
    let note = NOTE; const tell = (t) => { if (t !== note) say("notice", (note = t)); };
    timer = setInterval(() => {
      if (!heardAt) { if (Date.now() - since > 15000 && $("status").textContent === "Listening to you") tell("I can't hear anything yet. Check your microphone, press Type instead, or say “hint” if you are stuck."); return; }
      const quiet = Date.now() - heardAt, enough = C.count(heard()) >= MIN_WORDS;
      if (enough && quiet > SILENCE) finish(); else tell(enough && quiet > WARNING ? "Finishing soon. Keep talking to carry on." : NOTE);
    }, 250);
  }
  const mark = () => { heardAt = Date.now(); if (!startedAt) startedAt = heardAt - 1000; };
  function paint() { const t = heard(); show("heard", !!t); say("heard", t); $("heard").scrollTop = 1e6; }
  function steer(t) {
    const c = C.command(t, "answer");
    if (!c) { if (C.endsAnswer(t) !== t) { finals[finals.length - 1] = C.endsAnswer(t); finish(); } return; }
    finals.pop(); paint(); act(c);
  }
  function act(c) {
    if (c === "done") finish(); else if (c === "skip") skip(); else if (c === "stop") report();
    else if (c === "hint") { if (!first) { say("hint", q().hint); show("hint", true); } buttons(); }
    else if (c === "repeat") { const id = step(); interim = ""; go("speaking"); say("status", "Amara is asking"); say("notice", ""); buttons(); speak(prompt, id, take); }
  }
  function toTyping(why) { typing = true; if (!$("typed").value) $("typed").value = heard(); finals = []; take(); say("notice", why); }
  function skip() { if (first) return finishWith("", null); step(); results[at] = { q: q(), text: "", r: C.review(q(), "", null) }; forward(); }
  function finish() {
    if (typing) { const t = $("typed").value.trim(); if (!t) { say("notice", "Type something first, or press Skip."); return $("typed").focus(); } return finishWith(t, null); }
    finishWith(C.endsAnswer(heard()), startedAt ? (heardAt - startedAt) / 1000 : null);
  }
  function finishWith(text, seconds) {
    const id = step(), all = first ? (first.text + (text ? ". " + text : "")) : text;
    const secs = first ? (first.seconds && (seconds || !text) ? first.seconds + (seconds || 0) : null) : seconds, r = C.review(q(), all, secs);
    if (!first && r.followUp && r.words >= 5) { first = { text, seconds }; return ask("Thank you.", r.followUp); }
    first = null; results[at] = { q: q(), text: all, r }; feedback(id, r, all);
  }
  function item(list, text, cls, mark) { const li = document.createElement("li"), s = document.createElement("span"); s.textContent = text; li.append(s); if (mark) { const b = document.createElement("b"); b.textContent = mark; li.append(b); li.className = cls; } $(list).append(li); }
  function feedback(id, r, text) {
    go("review"); const line = C.spoken(r), last = at === questions.length - 1;
    say("verdict", !r.words ? "I didn't catch an answer" : r.got.length === r.all ? "You covered every part" : "You covered " + r.got.length + " of " + r.all + " parts");
    say("asked", q().q); $("parts").textContent = $("tips").textContent = "";
    q().parts.forEach((p) => { const y = r.got.includes(p.name); item("parts", p.name, y ? "yes" : "no", y ? "Heard" : "Not heard"); });
    if (r.words) r.tips.forEach((t) => item("tips", t.text));
    say("numbers", r.words ? [r.words + " words", r.wpm && r.wpm + " words a minute (110 to 160 is comfortable)", r.fillers + (r.fillers === 1 ? " filler word" : " filler words")].filter(Boolean).join(", ") + "." : "");
    show("modelBox", !!q().model); say("model", q().model || ""); show("saidBox", !!text); $("saidBox").open = false; say("said", text);
    say("next", last ? "See my report" : "Next question"); say("between", ""); $("verdict").focus({ preventScroll: true }); window.scrollTo(0, 0);
    speak(line, id, () => {
      if (typing) return;
      say("between", "You can also say “" + (last ? "next" : "next question") + "” or “try again”.");
      const hear = (t) => { const c = C.command(t, "between"); if (c === "next" || c === "skip") forward(); else if (c === "again") retry(); else if (c === "stop") report(); };
      const quit = () => { if (id === run) { stopListening(); say("between", ""); } };
      listen(id, { ready() {}, interim() {}, final: hear, fail: quit }); setTimeout(quit, 45000);
    });
  }
  function forward() { step(); first = null; if (++at >= questions.length) return report(); ask("Next question.", q().q); }
  function retry() { first = null; ask("Let's go again.", q().q); }
  function report() {
    if (first && !results[at]) results[at] = { q: q(), text: first.text, r: C.review(q(), first.text, first.seconds) };
    first = null; const id = step(), done = results.filter(Boolean), s = C.summary(done.map((x) => x.r)); go("report");
    say("line2", s.line); show("focus", !!s.answered); say("focus", s.focus || ""); $("rows").textContent = ""; show("table", !!done.length); show("save", !!s.answered);
    done.forEach((x) => { const tr = $("rows").insertRow(); tr.insertCell().textContent = x.q.q; tr.insertCell().textContent = x.r.words ? x.r.got.length + " of " + x.r.all : "Skipped"; });
    say("totals", s.answered ? [s.wpm && "Average pace: " + s.wpm + " words a minute.", "Filler words: " + s.fillers + "."].filter(Boolean).join(" ") : "");
    $("line2").focus({ preventScroll: true }); window.scrollTo(0, 0); speak(s.line + " " + (s.answered ? s.focus : ""), id, () => {});
  }
  function save() {
    const s = C.summary(results.filter(Boolean).map((x) => x.r)), out = ["Interview practice with Amara: " + Q.tracks[track].name, new Date().toLocaleDateString("en-GB"), "", s.line, "Work on: " + s.focus, $("totals").textContent, ""];
    results.filter(Boolean).forEach((x, i) => { out.push(i + 1 + ". " + x.q.q); if (!x.r.words) out.push("Skipped"); else { out.push("Covered: " + (x.r.got.join("; ") || "none")); if (x.r.missing.length) out.push("Add next time: " + x.r.missing.join("; ")); out.push("Your answer: " + x.text); } if (x.q.model) out.push("One good way to say it: " + x.q.model); out.push(""); });
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + out.join("\r\n")], { type: "text/plain" })); a.download = "interview-practice.txt"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  // ---------- The line ----------
  let level = 0.1;
  function draw(ms) {
    const svg = $("wave"), w = svg.clientWidth, h = svg.clientHeight, t = ms / 1000; if (!w) return;
    const base = { home: 0.45, speaking: 0.3, listening: 0.12, review: 0.06, report: 0.06 }[state], voice = state === "speaking" ? 0.55 : state === "listening" ? 0.75 : 0;
    energy *= 0.975; level += (base + voice * energy - level) * 0.08; if (still.matches) level = base;
    const amp = level * (h / 2 - 5), speed = state === "home" ? 0.7 : 2.2; let d = "";
    for (let x = -10; x <= w + 10; x += 6) { const p = x / 150, y = h / 2 + amp * (0.6 * Math.sin(p * 1.3 + t * speed) + 0.4 * Math.sin(p * 2.9 - t * speed * 1.4)) * (0.55 + 0.45 * Math.sin(p * 0.45 + t * 0.4)); d += (d ? "L" : "M") + x + " " + y.toFixed(1); }
    $("line").setAttribute("d", d);
  }
  const loop = (ms) => { if (!still.matches) { draw(ms); requestAnimationFrame(loop); } };
  still.addEventListener("change", () => { draw(0); requestAnimationFrame(loop); }); window.addEventListener("resize", () => still.matches && draw(0));
  draw(0); requestAnimationFrame(loop);

  // ---------- Buttons ----------
  $("setup").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); track = f.get("track"); typing = f.get("mode") === "type"; questions = C.plan(Q, track, +f.get("size"), Math.random); start(); });
  const on = (id, f) => $(id).addEventListener("click", f);
  on("hear", () => speak("Hello, I'm Amara. Tell me about yourself.", step(), () => {})); on("answer", () => take()); on("done", finish);
  on("repeat", () => act("repeat")); on("showHint", () => act("hint")); on("skip", skip); on("mic", () => { typing = false; finals = [$("typed").value.trim()].filter(Boolean); take(); });
  on("type", () => toTyping("Type your answer, then press Send answer.")); on("next", forward); on("again", retry); on("end", report); on("restart", () => { step(); go("home"); window.scrollTo(0, 0); $("start").focus({ preventScroll: true }); }); on("save", save);
  $("voice").addEventListener("change", () => { picked = true; }); window.addEventListener("pagehide", step);
  if (synth) { fillVoices(); synth.addEventListener && synth.addEventListener("voiceschanged", fillVoices); } else fillVoices();
  if (!Rec) { const [s, t] = document.querySelectorAll("[name=mode]"); s.disabled = true; t.checked = true; say("support", "This browser can't turn speech into text. Use Chrome or Edge to speak, or type here."); show("support", true); }
})();
