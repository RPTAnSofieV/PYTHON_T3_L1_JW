/* =====================================================================
   WERKING VAN DE TOETSPAGINA
   Hier hoef je normaal niets aan te veranderen.
   ===================================================================== */
(() => {
const CFG = window.TOETS || {};
const EX = Array.isArray(window.VRAGEN) ? window.VRAGEN : [];
const AFB = window.TOETS_AFB || {};
const SOORTEN = ["input", "vraag", "gebruikt", "uitvoer", "regels", "rand", "woorden", "netjes", "printzin", "commentaar", "regex", "info"];
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sumPts = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
const TOTAL = sumPts(EX, (e) => e.punten);
const NAAR = Number(CFG.omrekenenNaar) || 20;

/* ---------- controle van vragen.js (voor de leerkracht) ---------- */
const fouten = [];
if (!window.TOETS) fouten.push("instellingen.js is niet geladen of bevat een fout.");
if (!Array.isArray(window.VRAGEN)) fouten.push("vragen.js is niet geladen of bevat een fout (vaak een vergeten komma of haakje).");
const ids = new Set();
EX.forEach((e, i) => {
  const w = `Opdracht ${e && e.id !== undefined ? e.id : "nr. " + (i + 1)}`;
  if (!e || e.id === undefined) { fouten.push(`${w}: id ontbreekt.`); return; }
  if (ids.has(String(e.id))) fouten.push(`${w}: dit id komt twee keer voor.`);
  ids.add(String(e.id));
  ["bestand", "titel", "punten", "opgave"].forEach((k) => { if (e[k] === undefined || e[k] === "") fouten.push(`${w}: veld "${k}" ontbreekt.`); });
  if (!Array.isArray(e.voorbeeld)) fouten.push(`${w}: "voorbeeld" moet een lijst zijn.`);
  if (!Array.isArray(e.eisen)) fouten.push(`${w}: "eisen" moet een lijst zijn.`);
  else if (sumPts(e.eisen, (r) => r[2]) !== e.punten) fouten.push(`${w}: de punten van "eisen" (${sumPts(e.eisen, (r) => r[2])}) zijn niet gelijk aan "punten" (${e.punten}).`);
  if (!Array.isArray(e.tests)) fouten.push(`${w}: "tests" moet een lijst zijn.`);
  else {
    if (sumPts(e.tests, (t) => t.punten) !== e.punten) fouten.push(`${w}: de punten van "tests" (${sumPts(e.tests, (t) => t.punten)}) zijn niet gelijk aan "punten" (${e.punten}).`);
    e.tests.forEach((t) => { if (!SOORTEN.includes(t.soort)) fouten.push(`${w}, test ${t.nr || "?"}: onbekende soort "${t.soort}".`); });
  }
  e.startcode = e.startcode || ""; e.invoer = e.invoer || "";
});
if (fouten.length) {
  const c = $("#configerr"); c.hidden = false;
  c.innerHTML = `Er is een probleem met de toetsbestanden. Leerlingen kunnen nu niet starten.<ul>${fouten.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`;
  $("#go").disabled = true;
}

$("#titel").textContent = CFG.titel || "";
document.title = "Toets Python · " + (CFG.titel || "");
$("#totaal").textContent = TOTAL;
$("#aantal").textContent = EX.length;

/* ---------- bewaren in de browser ---------- */
const KEY = (CFG.opslagnaam || "toets") + "-v2";
let st = { name: "", klas: "", codes: {}, invs: {}, ok: {}, cur: EX.length ? EX[0].id : 1, startedAt: 0, submitted: null };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) st = Object.assign(st, s); } catch (e) {}
st.codes = st.codes || {}; st.invs = st.invs || {}; st.ok = st.ok || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
EX.forEach((e) => { if (st.codes[e.id] === undefined) st.codes[e.id] = e.startcode; if (st.invs[e.id] === undefined) st.invs[e.id] = e.invoer; });
if (!EX.some((e) => String(e.id) === String(st.cur)) && EX.length) st.cur = EX[0].id;
const byId = (id) => EX.find((x) => String(x.id) === String(id));

/* ---------- Python laden ---------- */
let py = null;
const pyReady = (async () => {
  try {
    py = await loadPyodide();
    py.runPython(window.VERBETER_PY);
    $("#pyst").textContent = "Python klaar";
  } catch (e) {
    $("#pyst").textContent = "Python kon niet laden";
  }
})();

/* ---------- start ---------- */
function show() {
  $("#wie").textContent = st.name ? `${st.name} · ${st.klas}` : "Nog niet gestart";
  if (st.submitted) { $("#start").hidden = true; $("#exam").hidden = true; $("#dialog").hidden = true; renderReport(); return; }
  if (!st.startedAt) { $("#start").hidden = false; $("#exam").hidden = true; return; }
  $("#start").hidden = true; $("#exam").hidden = false; renderNav(); renderEx();
  EX.forEach((e) => checkEx(e.id));
}
$("#nm").value = st.name; $("#kl").value = st.klas;
const norm = (s) => String(s || "").trim().toUpperCase().replace(/\s+/g, "");
const startExam = () => {
  if (fouten.length) return;
  const n = $("#nm").value.trim(), k = $("#kl").value.trim(), c = norm($("#cd").value);
  if (!n || !k) { $("#starterr").textContent = "Vul je naam en je klas in."; return; }
  if (!c) { $("#starterr").textContent = "Vul de startcode in die je leerkracht geeft."; return; }
  if (c !== norm(CFG.startcode)) { $("#starterr").textContent = "Die startcode klopt niet. Vraag de code opnieuw aan je leerkracht."; $("#cd").select(); return; }
  st.name = n; st.klas = k; st.startedAt = Date.now(); save(); show();
};
$("#go").addEventListener("click", startExam);
["#nm", "#kl", "#cd"].forEach((id) => $(id).addEventListener("keydown", (e) => { if (e.key === "Enter") startExam(); }));

/* ---------- opdrachten ---------- */
const changed = (e) => !!st.codes[e.id] && st.codes[e.id] !== e.startcode;
function renderNav() {
  $("#nav").innerHTML = EX.map((e, i) => `<button type="button" data-id="${esc(e.id)}" class="${String(st.cur) === String(e.id) ? "on" : ""} ${changed(e) ? "has" : ""} ${st.ok[e.id] ? "ok" : ""}"><span class="n">${st.ok[e.id] ? "✓" : i + 1}</span><span>${esc(e.titel)}<br><span class="small">${e.punten} punten</span></span></button>`).join("")
    + `<button type="button" class="btn y sub" id="toSubmit">Indienen</button>`;
  $("#nav").querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => { st.cur = byId(b.dataset.id).id; save(); renderNav(); renderEx(); window.scrollTo({ top: 0 }); }));
  $("#toSubmit").addEventListener("click", askSubmit);
}
function renderNavMarks() {
  document.querySelectorAll("#nav button[data-id]").forEach((b, i) => {
    const e = byId(b.dataset.id);
    b.classList.toggle("has", changed(e)); b.classList.toggle("ok", !!st.ok[e.id]);
    b.querySelector(".n").textContent = st.ok[e.id] ? "✓" : i + 1;
    b.setAttribute("aria-label", `Opdracht ${i + 1}: ${e.titel}${st.ok[e.id] ? " (correct)" : ""}`);
  });
}
const nrOf = (e) => EX.indexOf(e) + 1;
function demoHtml(d) {
  return d.map((l) => Array.isArray(l) ? `${esc(l[0])}<span class="t">${esc(l[1])}</span>` : esc(l)).join("\n");
}
let chkT = null;
function renderEx() {
  const e = byId(st.cur);
  $("#exwrap").innerHTML = `<article class="ex">
    <h2>Opdracht ${nrOf(e)}: ${esc(e.titel)}<small>Bestand: ${esc(e.bestand)} · ${e.punten} punten</small></h2>
    <p style="margin:0">${esc(e.opgave)}</p>
    <div><div class="lbl">Voorbeeld van de uitvoer (wat de gebruiker typt, staat in het blauw)</div><pre class="cons">${demoHtml(e.voorbeeld)}</pre></div>
    <ul class="req">${e.eisen.map(([n, t, p]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span><span>/ ${p}</span></li>`).join("")}</ul>
    <div class="work">
      <div><label class="lbl" for="code">Jouw code (${esc(e.bestand)})</label><textarea id="code" rows="14" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
      <div><label class="lbl" for="inv">Invoer: wat de gebruiker intypt, één antwoord per regel</label><textarea id="inv" class="inv" rows="6" spellcheck="false"></textarea>
        <div class="bar" style="margin-top:10px"><button class="btn" id="run" type="button">Uitvoeren</button><span class="small" id="saved">Bewaard</span></div></div>
    </div>
    <div><div class="lbl">Shell</div><pre class="cons" id="out">Druk op Uitvoeren om je programma te testen.</pre></div>
  </article>`;
  const c = $("#code"), iv = $("#inv");
  c.value = st.codes[e.id] || ""; iv.value = st.invs[e.id] || "";
  c.addEventListener("input", () => { st.codes[e.id] = c.value; save(); $("#saved").textContent = "Bewaard"; renderNavMarks(); clearTimeout(chkT); chkT = setTimeout(() => checkEx(e.id), 900); });
  iv.addEventListener("input", () => { st.invs[e.id] = iv.value; save(); });
  c.addEventListener("keydown", (ev) => {
    if (ev.key === "Tab") { ev.preventDefault(); const s = c.selectionStart; c.setRangeText("    ", s, c.selectionEnd, "end"); c.dispatchEvent(new Event("input")); }
  });
  $("#run").addEventListener("click", () => { runCode(c.value, iv.value); checkEx(e.id); });
}
async function checkEx(id) {
  await pyReady;
  if (!py || st.submitted) return;
  const e = byId(id); if (!e) return;
  const code = st.codes[e.id] || "";
  let ok = false;
  if (code.trim() && code !== e.startcode) {
    try { ok = py.globals.get("check_one")(code, JSON.stringify(e.tests)) === e.punten; } catch (err) { ok = false; }
  }
  if (!!st.ok[e.id] !== ok) { st.ok[e.id] = ok; save(); renderNavMarks(); }
}
function conHtml(r) {
  let h = r.con.map(([k, s]) => k === "t" ? `<span class="t">${esc(s)}</span>` : esc(s)).join("");
  if (r.err) h += `<span class="e">${esc(r.err)}</span>`;
  return h || "(geen uitvoer)";
}
async function runCode(code, inv) {
  const o = $("#out");
  o.textContent = "Even geduld…";
  await pyReady;
  if (!py) { o.textContent = "Python kon niet laden. Controleer je internetverbinding en herlaad de pagina."; return; }
  const inputs = inv.replace(/\r/g, "").split("\n");
  if (inputs.length && inputs[inputs.length - 1] === "") inputs.pop();
  const r = JSON.parse(py.globals.get("run_json")(code, py.toPy(inputs)));
  o.innerHTML = conHtml(r);
}

/* ---------- indienen ---------- */
function askSubmit() {
  const empty = EX.filter((e) => !changed(e)).map(nrOf);
  const d = $("#dialog");
  d.hidden = false;
  d.innerHTML = `<div class="dlg" role="dialog" aria-labelledby="dlgt"><h2 id="dlgt" style="margin:0">Ben je klaar?</h2>
    <p style="margin:0">Na het indienen wordt je code verbeterd en kan je niets meer aanpassen. Daarna bewaar je je toets als pdf.${empty.length ? ` <b>Let op:</b> bij opdracht ${empty.join(", ")} heb je nog niets veranderd.` : ""}</p>
    <div class="bar"><button class="btn y" id="yes" type="button">Ja, dien in</button><button class="btn ghost" id="no" type="button">Nee, ik werk verder</button></div>
    <div class="err" id="suberr" role="status"></div></div>`;
  d.scrollIntoView({ behavior: "smooth" });
  $("#no").addEventListener("click", () => { d.hidden = true; });
  $("#yes").addEventListener("click", submit);
}
async function submit() {
  $("#yes").disabled = true; $("#suberr").textContent = "Je code wordt verbeterd…";
  await pyReady;
  if (!py) { $("#suberr").textContent = "Python kon niet laden: indienen lukt nu niet. Herlaad de pagina en probeer opnieuw."; $("#yes").disabled = false; return; }
  // Een opdracht met startcode wordt altijd verbeterd (ook onveranderd), een lege opdracht niet.
  const items = EX.map((e) => ({ id: e.id, code: st.codes[e.id] || "", tests: e.tests }));
  const res = JSON.parse(py.globals.get("grade_all")(JSON.stringify(items)));
  const codes = {}; EX.forEach((e) => { codes[e.id] = st.codes[e.id] || ""; });
  st.submitted = { at: Date.now(), res, codes };
  save(); show(); window.scrollTo({ top: 0 });
}

/* ---------- na het indienen ---------- */
const sumEx = (r) => r.crit.reduce((s, c) => s + c.got, 0);
const fmt = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
const doneRes = () => st.submitted.res.filter((r) => byId(r.id));
const total = () => doneRes().reduce((s, r) => s + sumEx(r), 0);
const pdfName = () => `${CFG.pdfNaam || "toets"}_${st.name.replace(/[^\p{L}\p{N}]+/gu, "_")}.pdf`;
function renderReport() {
  const R = st.submitted, when = new Date(R.at).toLocaleString("nl-BE");
  const rep = $("#report"); rep.hidden = false;
  rep.innerHTML = `<div class="score"><div><div style="font-weight:700;color:#cfe0ff">Ingediend op ${esc(when)}</div><div style="font-size:24px;font-weight:800">Je toets is ingediend</div><div>${esc(st.name)} · ${esc(st.klas)}</div></div></div>
    <section class="rex"><p style="margin:0">Bewaar je toets als pdf en voeg ze toe aan de opdracht op Teams. Op de pdf staan de opgave, jouw code en je score.</p>
    <div class="bar"><button class="btn y" id="pdf" type="button" hidden>Bewaar je toets als pdf</button><button class="btn ghost" id="copy" type="button" hidden>Kopieer je toets als tekst</button></div>
    <p class="small" id="pdfmsg" role="status" style="margin:0">Even geduld…</p></section>`;
  $("#copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(reportText()); $("#pdfmsg").textContent = "Gekopieerd. Plak de tekst in de opdracht op Teams."; } catch (e) { $("#pdfmsg").textContent = "Kopiëren lukt niet in deze browser. Toon dit scherm aan je leerkracht."; }
  });
  const b = $("#pdf");
  if (window.claude && window.claude.use) {
    // In een Claude-artefact: bewaren via de downloadfunctie van Claude
    (async () => {
      let dl = null; try { dl = await window.claude.use("downloads"); } catch (e) {}
      if (!dl) { $("#copy").hidden = false; $("#pdfmsg").textContent = "Een pdf bewaren lukt niet in deze weergave. Kopieer je toets als tekst en plak ze in de opdracht op Teams."; return; }
      b.hidden = false; $("#pdfmsg").textContent = "";
      b.addEventListener("click", async () => {
        try { await dl.save({ filename: pdfName(), data: makePdf() }); $("#pdfmsg").textContent = "Pdf bewaard. Voeg ze toe aan de opdracht op Teams."; }
        catch (e) { $("#pdfmsg").textContent = e && e.code === "declined" ? "Je hebt het bewaren geannuleerd. Druk opnieuw op de knop." : "Bewaren lukte niet. Probeer opnieuw."; }
      });
    })();
  } else {
    // Gewone website of bestand op de computer: rechtstreeks downloaden
    b.hidden = false; $("#copy").hidden = false; $("#pdfmsg").textContent = "";
    b.addEventListener("click", () => {
      try {
        const url = URL.createObjectURL(makePdf()), a = document.createElement("a");
        a.href = url; a.download = pdfName(); document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        $("#pdfmsg").textContent = "Pdf bewaard in je downloads. Voeg ze toe aan de opdracht op Teams.";
      } catch (e) { $("#pdfmsg").textContent = "Bewaren lukte niet. Kopieer je toets als tekst."; }
    });
  }
}
const demoText = (d) => d.map((l) => Array.isArray(l) ? l[0] + l[1] : l);
function reportText() {
  const R = st.submitted, tot = total();
  let t = `IW – ${CFG.hoofding || ""}\nNaam: ${st.name}\nKlas: ${st.klas}   Datum: ${new Date(R.at).toLocaleDateString("nl-BE")}\nScore: ${fmt(tot)} / ${TOTAL}  ·  ${fmt(tot * NAAR / TOTAL)} / ${NAAR}\nLeerplandoel(en): ${CFG.leerplandoelen || ""}\n`;
  doneRes().forEach((r) => { const e = byId(r.id);
    t += `\n${nrOf(e)}  ${e.titel} (${e.bestand})   ${fmt(sumEx(r))} / ${e.punten}\n${e.opgave}\n`;
    r.crit.filter((c) => c.max).forEach((c) => { t += `  ${c.nr}  ${c.label}   ${fmt(c.got)} / ${c.max}\n`; });
    t += `Antwoord:\n${R.codes[e.id] || "(niet gemaakt)"}\n`; });
  return t;
}
function makePdf() {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: "mm", format: "a4" });
  const R = st.submitted, tot = total();
  const L = 18, W = 174, NAVY = [17, 36, 64], INK = [20, 20, 20], GREY = [90, 90, 90];
  let y = 0;
  const need = (h) => { if (y + h > 280) { doc.addPage(); y = 18; } };
  const para = (s, size = 10, style = "normal", font = "helvetica", color = INK, x = L, w = W, lh = 0.45) => {
    doc.setFont(font, style); doc.setFontSize(size); doc.setTextColor(...color);
    doc.splitTextToSize(String(s), w).forEach((ln) => { need(size * lh); doc.text(ln, x, y); y += size * lh; });
  };
  // ---- hoofding zoals op de papieren toets ----
  const T = 14; doc.setDrawColor(...NAVY); doc.setLineWidth(0.5);
  doc.rect(L, T, W, 64);
  doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(...INK);
  doc.text("Naam: " + st.name, L + 4, T + 10);
  doc.text("Klas: " + st.klas + "      Datum: " + new Date(R.at).toLocaleDateString("nl-BE"), L + 4, T + 17);
  try { if (AFB.geenAI) doc.addImage(AFB.geenAI, "JPEG", L + 112, T + 2, 20, 19); } catch (e) {}
  try { if (AFB.logo) doc.addImage(AFB.logo, "PNG", L + 138, T + 4, 32, 16.5); } catch (e) {}
  doc.line(L, T + 23, L + W, T + 23);
  doc.line(L + 26, T + 23, L + 26, T + 34); doc.line(L + 136, T + 23, L + 136, T + 34);
  doc.setFillColor(238, 0, 0); doc.rect(L + 26, T + 23, 110, 11, "F");
  doc.setTextColor(...NAVY); doc.setFontSize(12); doc.text("IW", L + 13, T + 30.5, { align: "center" });
  doc.setTextColor(255, 255, 255); doc.text(CFG.hoofding || "", L + 81, T + 30.5, { align: "center" });
  doc.setTextColor(...INK); doc.setFontSize(10.5); doc.text(`${fmt(tot)} / ${TOTAL}`, L + W - 3, T + 27.8, { align: "right" });
  doc.setFont("helvetica", "bold"); doc.text(`${fmt(tot * NAAR / TOTAL)} / ${NAAR}`, L + W - 3, T + 32.6, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.line(L, T + 34, L + W, T + 34);
  doc.line(L + 40, T + 34, L + 40, T + 64);
  doc.text("Leerplandoel(en):", L + 3, T + 40); doc.text(String(CFG.leerplandoelen || ""), L + 44, T + 40);
  doc.line(L, T + 44, L + W, T + 44);
  doc.text("Feedback LKR:", L + 3, T + 55);
  doc.setLineDashPattern([0.4, 0.8], 0); doc.setDrawColor(150, 150, 150);
  [50, 56, 62].forEach((d) => doc.line(L + 44, T + d, L + W - 4, T + d));
  doc.setLineDashPattern([], 0); doc.setDrawColor(...NAVY);
  y = T + 72;
  para("Online toets in de browser. Je code werd automatisch verbeterd; je leerkracht kijkt alles na en kan je score aanpassen.", 9.5, "italic", "helvetica", GREY);
  y += 2;
  // ---- opdrachten ----
  doneRes().forEach((r) => {
    const e = byId(r.id), nr = nrOf(e);
    need(26); y += 5;
    doc.setFont("helvetica", "bold"); doc.setFontSize(11.5); doc.setTextColor(...INK);
    doc.text(`${nr}    ${e.titel}`, L, y);
    const tw = doc.getTextWidth(`${nr}    ${e.titel}`);
    doc.setFont("helvetica", "italic"); doc.setFontSize(9.5); doc.setTextColor(...GREY); doc.text(`(${e.bestand})`, L + tw + 3, y);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11.5); doc.setTextColor(...INK); doc.text(`${fmt(sumEx(r))} / ${e.punten}`, L + W, y, { align: "right" });
    y += 6;
    para(e.opgave, 10, "normal", "helvetica", INK, L + 6, W - 6); y += 1.5;
    const block = (title, rows) => {
      need(rows.length * 4 + 8);
      para(title, 9, "italic", "helvetica", GREY, L + 6, W - 6);
      doc.setFillColor(238, 241, 245); doc.rect(L + 6, y - 3.2, W - 6, rows.length * 4 + 2, "F");
      doc.setFont("courier", "normal"); doc.setFontSize(9); doc.setTextColor(...INK);
      rows.forEach((ln) => { doc.text(ln, L + 8, y); y += 4; });
      y += 3;
    };
    if (e.startcode) block("De code van " + e.bestand + ":", e.startcode.replace(/\n$/, "").split("\n"));
    block(e.startcode ? "Voorbeeld van de uitvoer na het verbeteren:" : "Voorbeeld van de uitvoer:", demoText(e.voorbeeld));
    r.crit.filter((c) => c.max).forEach((c) => {
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
      const lab = doc.splitTextToSize(/^(input|\+)/.test(c.label) ? c.label : c.label.charAt(0).toUpperCase() + c.label.slice(1), W - 40);
      need(lab.length * 4.3 + 1);
      doc.setFont("helvetica", "bold"); doc.text(c.nr, L + 6, y);
      doc.setFont("helvetica", "normal");
      lab.forEach((ln, i) => { doc.text(ln, L + 20, y); if (i === 0) doc.text(`${fmt(c.got)} / ${c.max}`, L + W, y, { align: "right" }); y += 4.3; });
    });
    y += 2;
    para("Antwoord van de leerling:", 9.5, "bold", "helvetica", INK, L + 6, W - 6);
    const code = (R.codes[e.id] || "(niet gemaakt)").replace(/\t/g, "    ").split("\n");
    if (code.length && code[code.length - 1] === "") code.pop();
    doc.setFont("courier", "normal"); doc.setFontSize(9);
    const wrapped = code.flatMap((ln) => doc.splitTextToSize(ln || " ", W - 12));
    let i = 0;
    while (i < wrapped.length) {
      need(6);
      const room = Math.max(1, Math.floor((280 - y) / 4));
      const chunk = wrapped.slice(i, i + room);
      doc.setDrawColor(180, 180, 180); doc.rect(L + 6, y - 3.4, W - 6, chunk.length * 4 + 1.8);
      doc.setTextColor(...INK); doc.setFont("courier", "normal"); doc.setFontSize(9);
      chunk.forEach((ln) => { doc.text(ln, L + 8, y); y += 4; });
      i += chunk.length; y += 1;
    }
    doc.setDrawColor(...NAVY);
    y += 2;
  });
  const n = doc.getNumberOfPages();
  for (let k = 1; k <= n; k++) { doc.setPage(k); doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(120, 120, 120); doc.text(String(k), 105, 290, { align: "center" }); }
  return doc.output("blob");
}

show();
})();
