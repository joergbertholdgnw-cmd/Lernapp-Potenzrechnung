// Prüft Aufbau der Übungen und Tests sowie die Eingabe-Erkennung.
// Die Sollwerte selbst rechnet tools/nachrechnen.py unabhängig mit sympy nach.
// Aufruf: node tools/pruefe-aufgaben.js
const A = require("../js/aufgaben.js");
const { ERKUNDUNGEN } = require("../js/erkunden.js");
const { zahlenAusEingabe, istRichtig, pruefeWiss } = require("../js/pruefen.js");

let fehler = 0;
const melde = (text) => { fehler++; console.log("FEHLER: " + text); };
const deutsch = (x) => String(x).replace(".", ",");

// Übungen
for (const ab of A.ABSCHNITTE) {
  const liste = A.UEBUNGEN.filter((u) => u.abschnitt === ab.id);
  if (liste.length !== 5) melde(`Abschnitt ${ab.nr}: ${liste.length} statt 5 Übungen`);
  liste.forEach((u, i) => { if (u.id !== `${ab.id}-${i + 1}`) melde(`Übung an Stelle ${i + 1} in ${ab.nr} heißt ${u.id}`); });
}
for (const u of A.UEBUNGEN) {
  const ids = u.teile.map((t) => t.id).join("");
  if (ids !== "abcdefgh".slice(0, u.teile.length)) melde(`Übung ${u.id}: Teilaufgaben heißen ${ids}`);
  if (u.teile.length < 4) melde(`Übung ${u.id}: weniger als 4 Teilaufgaben`);
  for (const t of u.teile) {
    const name = `Übung ${u.id}${t.id}`;
    if (!A.THEMEN[t.thema]) melde(`${name}: unbekanntes Thema „${t.thema}“`);
    if (A.THEMEN[t.thema] && A.THEMEN[t.thema].abschnitt !== u.abschnitt) melde(`${name}: Thema „${t.thema}“ gehört zu einem anderen Abschnitt`);
    if (!t.hilfen || t.hilfen.length !== 2) melde(`${name}: nicht genau zwei Hilfen`);
    if (!t.weg) melde(`${name}: Lösungsweg fehlt`);
    pruefeTeil(name, t);
  }
}

// Comics: Thema vorhanden, Nummern lückenlos
A.COMICS.forEach((c, i) => {
  if (c.nr !== i + 1) melde(`Comic an Stelle ${i + 1} hat Nummer ${c.nr}`);
  if (!A.THEMEN[c.thema]) melde(`Comic ${c.nr}: unbekanntes Thema „${c.thema}“`);
  if (!c.alt || !c.titel) melde(`Comic ${c.nr}: Titel oder Bildbeschreibung fehlt`);
});

// Comic-Geschichte: jeder Comic genau ein Fall, Detektiv-Checks mit gültiger Lösung, Merkheft vollständig
{
  const S = A.COMIC_STORY;
  const nummern = S.faelle.map((f) => f.comic);
  if (nummern.join() !== A.COMICS.map((c) => c.nr).join()) melde(`Comic-Geschichte: Fälle ${nummern.join()} passen nicht zu den Comics`);
  if (S.merkheft.length !== S.faelle.length) melde("Comic-Geschichte: Merkheft hat nicht so viele Einträge wie Fälle");
  S.faelle.forEach((f, i) => {
    if (!f.ort || !f.vorher || !f.nachher) melde(`Comic-Geschichte Fall ${i + 1}: Text fehlt`);
    const c = f.check;
    if (!c || c.optionen.length !== 3 || !(c.richtig >= 0 && c.richtig < 3) || new Set(c.optionen).size !== 3 || !c.erklaerung) melde(`Comic-Geschichte Fall ${i + 1}: Detektiv-Check unvollständig`);
  });
}

// Alle Aufgaben sind verschieden: Übungen untereinander, Tests gegen Übungen, Fragen innerhalb eines Tests
{
  const gesehen = new Map(), terme = new Map();
  for (const u of A.UEBUNGEN) for (const t of u.teile) {
    const name = `Übung ${u.id}${t.id}`, k = A.aufgabenSchluessel(t) + (t.typ === "auswahl" ? t.optionen.join() : "");
    if (gesehen.has(k)) melde(`${name}: gleiche Aufgabe wie ${gesehen.get(k)}`); else gesehen.set(k, name);
    // gleicher Rechenausdruck, auch bei anderer Frage (z. B. nach p und q desselben Terms)
    const m = String(t.pruef || "").replace(/\s/g, "").replace(/^exv\((.*),[xy]\)$/, "ex($1)");
    if (m && terme.has(m)) melde(`${name}: gleicher Term wie ${terme.get(m)}`); else if (m) terme.set(m, name);
  }
  const fest = new Set(A.UEBUNGEN.flatMap((u) => u.teile.filter((t) => t.typ !== "auswahl").map(A.aufgabenSchluessel)));
  for (const ab of [0, 1, 2, 3, 4, 5]) for (let s = 0; s < 400; s++) {
    const f = A.erzeugeTest(ab, "gleich|" + s), kerne = f.filter((x) => x.kern).map((x) => x.kern);
    if (new Set(kerne).size !== kerne.length) melde(`Test ${ab} (Start ${s}): zwei Fragen mit demselben Kern`);
    for (const x of f) if (fest.has(A.aufgabenSchluessel(x))) melde(`Test ${ab} (Start ${s}) Frage ${x.id}: steht schon in den Übungen`);
  }
}

// Tests: viele Startwerte, damit alle Zweige der Generatoren vorkommen
for (const ab of A.ABSCHNITTE) {
  for (let s = 0; s < 400; s++) {
    const fragen = A.erzeugeTest(ab.id, "probe|" + s);
    if (fragen.length !== 8) melde(`Test ${ab.nr}: ${fragen.length} Fragen`);
    for (const f of fragen) {
      if (!A.THEMEN[f.thema]) melde(`Test ${ab.nr}/${f.id}: unbekanntes Thema ${f.thema}`);
      pruefeTeil(`Test ${ab.nr} (Start ${s}) Frage ${f.id}`, f, true);
    }
  }
  // Derselbe Startwert ergibt denselben Test
  if (JSON.stringify(A.erzeugeTest(ab.id, "x")) !== JSON.stringify(A.erzeugeTest(ab.id, "x"))) melde(`Test ${ab.nr}: nicht reproduzierbar`);
}

// Eingangstest: 6 Fragen zum Vorwissen (Themen mit abschnitt 0), jede mit mindestens 8 Varianten über die Startwerte
{
  const varianten = {};
  for (let s = 0; s < 400; s++) {
    const fragen = A.erzeugeTest(A.EINGANG.id, "probe|" + s);
    if (fragen.length !== 6) melde(`Eingangstest (Start ${s}): ${fragen.length} Fragen`);
    for (const f of fragen) {
      if (!A.THEMEN[f.thema] || A.THEMEN[f.thema].abschnitt !== 0) melde(`Eingangstest Frage ${f.id}: Thema ${f.thema} gehört nicht zum Vorwissen`);
      pruefeTeil(`Eingangstest (Start ${s}) Frage ${f.id}`, f, true);
      (varianten[f.id] ||= new Set()).add(f.text);
    }
  }
  for (const [id, v] of Object.entries(varianten)) if (v.size < 8) melde(`Eingangstest Frage ${id}: nur ${v.size} Varianten`);
  for (const th of Object.keys(A.THEMEN)) if (!A.erzeugeTraining(th, "probe")) melde(`Kein Training für Thema ${th}`);
  // Training: jedes Thema hat mindestens zwei Aufgabenformen, und ausgeschlossene Aufgaben kommen nicht vor
  for (const th of Object.keys(A.THEMEN)) {
    const formen = new Set();
    for (let s = 0; s < 120; s++) { const x = A.erzeugeTraining(th, "form|" + s); formen.add(x.text.replace(/\d+/g, "#")); }
    if (formen.size < 2) melde(`Training ${th}: nur eine Aufgabenform`);
    const erste = A.erzeugeTraining(th, "aus");
    if (A.erzeugeTraining(th, "aus", [erste.text]).text === erste.text) melde(`Training ${th}: Ausschluss wirkt nicht`);
  }
}
// C10: jede Frage der Abschnittstests hat über viele Startwerte mindestens 8 Varianten
for (const ab of A.ABSCHNITTE) {
  const varianten = {};
  for (let s = 0; s < 400; s++) for (const f of A.erzeugeTest(ab.id, "probe|" + s)) (varianten[f.id] ||= new Set()).add(f.text + "|" + (f.optionen || []).join());
  for (const [id, v] of Object.entries(varianten)) if (v.size < 8) melde(`Test ${ab.nr} Frage ${id}: nur ${v.size} Varianten`);
}

// Abschlusstest: 12 Fragen, je 3 aus jedem Abschnitt, Themen passend zum Abschnitt
const S = A.ABSCHLUSS;
for (let s = 0; s < 400; s++) {
  const fragen = A.erzeugeTest(S.id, "probe|" + s);
  if (fragen.length !== 4 * S.jeAbschnitt) melde(`Abschlusstest (Start ${s}): ${fragen.length} Fragen`);
  for (const ab of [1, 2, 3, 4]) {
    const teil = fragen.filter((f) => f.abschnitt === ab);
    if (teil.length !== S.jeAbschnitt) melde(`Abschlusstest (Start ${s}): ${teil.length} Fragen aus Abschnitt ${ab}`);
    if (new Set(teil.map((f) => f.text)).size !== teil.length) melde(`Abschlusstest (Start ${s}): doppelte Frage aus Abschnitt ${ab}`);
  }
  for (const f of fragen) {
    if (!A.THEMEN[f.thema] || A.THEMEN[f.thema].abschnitt !== f.abschnitt) melde(`Abschlusstest (Start ${s}) Frage ${f.id}: Thema passt nicht zum Abschnitt`);
    pruefeTeil(`Abschlusstest (Start ${s}) Frage ${f.id}`, f, true);
  }
}
if (JSON.stringify(A.erzeugeTest(S.id, "x")) !== JSON.stringify(A.erzeugeTest(S.id, "x"))) melde("Abschlusstest: nicht reproduzierbar");

function pruefeTeil(name, t, still) {
  if (still && !t.weg) melde(`${name}: kein Lösungsweg`);
  for (const f of t.fehler || []) if (!f.text) melde(`${name}: Fehlerrückmeldung ohne Text`);
  if (t.typ === "auswahl") {
    if (!Array.isArray(t.optionen) || t.optionen.length < 3) melde(`${name}: weniger als drei Antwortmöglichkeiten`);
    if (!Number.isInteger(t.richtig) || !t.optionen[t.richtig]) melde(`${name}: richtige Antwort fehlt`);
    if (new Set(t.optionen).size !== t.optionen.length) melde(`${name}: doppelte Antwortmöglichkeiten`);
    return;
  }
  if (!Number.isFinite(t.wert)) { melde(`${name}: Wert ist keine Zahl`); return; }
  if (!t.pruef) melde(`${name}: kein sympy-Ausdruck zum Nachrechnen`);
  if (t.typ === "wiss") {
    const n = Math.floor(Math.log10(Math.abs(t.wert)) + 1e-12);
    const a = Math.round((t.wert / 10 ** n) * 1e6) / 1e6;
    if (!pruefeWiss(deutsch(a), String(n), t.wert, t.toleranz).ok) melde(`${name}: richtige Eingabe ${a} · 10^${n} wird abgelehnt`);
    if (pruefeWiss(deutsch(a * 10), String(n - 1), t.wert, t.toleranz).ok) melde(`${name}: Vorfaktor ≥ 10 wird angenommen`);
    return;
  }
  // Die angezeigte Lösung muss als Eingabe akzeptiert werden
  const anzeige = A.loesungText(t).replace(/<[^>]+>/g, "").replace(/[≈=].*$/, "").trim();
  const loes = (t.loesung || "").split(/[=≈]/).map((s) => s.trim()).filter((s) => /^[−\-\d]/.test(s) && !/[√^(]/.test(s));
  const regeln = { toleranz: t.toleranz, exakt: t.exakt, stellen: t.stellen };
  for (const x of [anzeige, ...loes]) if (x && !/[√^(]/.test(x) && !istRichtig(x, t.wert, regeln)) melde(`${name}: angezeigte Lösung „${x}“ wird abgelehnt (Soll ${t.wert})`);
  if (!istRichtig(deutsch(t.wert), t.wert, regeln) && !istRichtig(String(Math.round(t.wert * 100) / 100).replace(".", ","), t.wert, regeln)) melde(`${name}: Sollwert als Eingabe wird abgelehnt`);
  // B6: typische Fehleingaben dürfen nicht als richtig gelten, und jede braucht einen Rückmeldetext
  for (const f of t.fehler || []) {
    if (!Number.isFinite(f.wert) || !f.text) melde(`${name}: Fehleingabe ohne Wert oder Text`);
    else if (istRichtig(deutsch(Math.round(f.wert * 1e6) / 1e6), t.wert, regeln)) melde(`${name}: Fehleingabe ${f.wert} gilt als richtig`);
  }
  // A3: Exponenten von Variablen nur exakt
  if (t.vor && /^[a-z] hoch$/.test(t.vor) && !t.exakt) melde(`${name}: Exponent ist nicht als „exakt“ markiert`);
  // A2: Aufgaben mit „Runde auf … Nachkommastellen“ müssen die Stellenzahl prüfen
  if (/Runde auf zwei Nachkommastellen/.test(t.text) && t.stellen !== 2) melde(`${name}: verlangt zwei Nachkommastellen, prüft sie aber nicht`);
  if (/als Bruch an/.test(t.text) && !t.exakt) melde(`${name}: verlangt einen Bruch, nimmt aber gerundete Werte an`);
}

// Erkundungen: Aufbau, Reihenfolge der Phasen, Eingaben und Gegenbeispiele
const ARTEN = ["schaetzen", "tabelle", "text", "zahl", "auswahl", "zuordnung", "gegenbeispiel"];
for (const ab of A.ABSCHNITTE) if (ERKUNDUNGEN.filter((e) => e.abschnitt === ab.id && e.kern).length !== 1) melde(`Abschnitt ${ab.nr}: nicht genau eine Erkundung für alle`);
// Rätsel und Herausforderungen: je Abschnitt ein Rätsel mit Schätzung zuerst und gültiger Übung, zwei Wahlaufgaben
for (const ab of A.ABSCHNITTE) {
  const r = ERKUNDUNGEN.filter((e) => e.abschnitt === ab.id && e.typ === "raetsel");
  if (r.length !== 1) melde(`Abschnitt ${ab.nr}: nicht genau ein Rätsel`);
  for (const e of r) {
    if (e.schritte[0].art !== "schaetzen") melde(`Rätsel ${e.id}: beginnt nicht mit einer Schätzung`);
    const u = A.UEBUNGEN.find((x) => x.id === e.freiNach);
    if (!u || u.abschnitt !== ab.id || u.niveau > 2) melde(`Rätsel ${e.id}: freiNach passt nicht`);
  }
  if (ERKUNDUNGEN.filter((e) => e.abschnitt === ab.id && e.typ === "wahl").length !== 2) melde(`Abschnitt ${ab.nr}: nicht genau zwei Wahlaufgaben`);
}
for (const e of ERKUNDUNGEN) {
  if (!/^E[1-4]-\d$/.test(e.id) || Number(e.id[1]) !== e.abschnitt) melde(`Erkundung ${e.id}: Kennung passt nicht zum Abschnitt`);
  if (!e.frage || !e.titel || !e.dauer || !e.sozialform) melde(`Erkundung ${e.id}: Kopfangaben fehlen`);
  if (e.schritte.map((s) => s.id).join("") !== "abcdefghijkl".slice(0, e.schritte.length)) melde(`Erkundung ${e.id}: Schritte heißen ${e.schritte.map((s) => s.id).join("")}`);
  const phasen = e.schritte.map((s) => s.phase);
  if (!e.typ && e.titel !== "Immer, manchmal, nie?" && !(phasen.indexOf("Vermuten") >= 0 || phasen.indexOf("Prüfen") >= 0)) melde(`Erkundung ${e.id}: weder Vermuten noch Prüfen`);
  if (e.kern) for (const p of ["Erkunden", "Vermuten", "Prüfen", "Begründen", "Übertragen"]) if (!phasen.includes(p)) melde(`Erkundung ${e.id}: Phase ${p} fehlt`);
  for (const s of e.schritte) {
    const name = `Erkundung ${e.id}${s.id}`;
    if (!ARTEN.includes(s.art) || !s.text || !s.phase) { melde(`${name}: Art, Text oder Phase fehlt`); continue; }
    if (!["schaetzen", "text"].includes(s.art) && !s.hilfe) melde(`${name}: kein Denkanstoß`);
    if (s.art === "text" && (!s.vergleich || !(s.platz || s.saetze))) melde(`${name}: Musterformulierung oder Satzanfang fehlt`);
    if (s.vergleichNach && e.schritte.findIndex((x) => x.id === s.vergleichNach) <= e.schritte.indexOf(s)) melde(`${name}: Vergleich nicht nach einem späteren Schritt`);
    if (s.rueckblick && e.schritte.find((x) => x.id === s.rueckblick)?.art !== "schaetzen") melde(`${name}: Rückblick ohne Schätzung`);
    if (s.art === "tabelle") {
      for (const z of s.zeilen) if (z.length !== s.kopf.length) melde(`${name}: Zeile mit ${z.length} statt ${s.kopf.length} Zellen`);
      const zellen = s.zeilen.flat().filter((c) => typeof c === "object");
      if (!zellen.length) melde(`${name}: nichts auszufüllen`);
      for (const c of zellen) {
        if (!c.pruef) melde(`${name}: Zelle ohne sympy-Ausdruck`);
        for (const x of [deutsch(c.wert), c.loesung].filter(Boolean)) if (!istRichtig(x, c.wert, { exakt: true })) melde(`${name}: ${x} wird abgelehnt`);
      }
    }
    if (s.art === "zahl") {
      const regel = s.toleranz ? { toleranz: s.toleranz } : { exakt: true };
      if (!s.pruef || !istRichtig(s.loesung || deutsch(s.wert), s.wert, regel)) melde(`${name}: Sollwert`);
      for (const f of s.fehler || []) if (!f.text || istRichtig(deutsch(Math.round(f.wert * 1e6) / 1e6), s.wert, regel)) melde(`${name}: Fehleingabe ${f.wert}`);
    }
    if (s.art === "auswahl") {
      if (s.optionen.length !== 3 || new Set(s.optionen).size !== 3) melde(`${name}: nicht drei verschiedene Antworten`);
      if (!s.fest) s.optionen.forEach((_, i) => { if (i !== (s.richtig ?? 0) && !s.rueck?.[i]) melde(`${name}: Rückmeldung zu Antwort ${i} fehlt`); });
      if (s.fest && (!s.nach || !s.grund)) melde(`${name}: Begründung fehlt`);
      if (s.fest) s.optionen.forEach((_, i) => { if (i !== s.richtig && !s.rueck[i]) melde(`${name}: Rückmeldung fehlt`); });
    }
    if (s.art === "zuordnung" && !s.ordnen) for (const c of s.karten) if (!s.optionen[c.richtig]) melde(`${name}: Karte ohne Ziel`);
    if (s.art === "gegenbeispiel") {
      const w = s.beispiel.map((x) => zahlenAusEingabe(x)[0]);
      if (s.beispiel.length !== s.felder.length || !s.pruefe(w).ok) melde(`${name}: Beispiel wird nicht angenommen`);
    }
  }
}
// Gegenbeispiele: auch falsche Eingaben werden erkannt
for (const [id, sid, w, soll] of [["E1-2", "c", [2, 1, 3], false], ["E1-2", "c", [-2, 2, 3], true], ["E1-2", "c", [0.5, 1, 2], true], ["E1-2", "c", [0.5, 2, 1], false], ["E2-1", "d", [7000], false], ["E2-1", "d", [1010], true],
  ["E3-2", "e", [0, 5], false], ["E3-2", "e", [-1, 5], false], ["E3-2", "e", [1, 1], true], ["E3-2", "f", [5, 0], true], ["E4-1", "c", [5, 1, 1], false], ["E4-1", "c", [3, 2, 4], true], ["E4-1", "c", [6, 1, 2], false], ["E4-1", "h", [1, 1], false], ["E4-1", "i", [2, 2], false], ["E4-1", "i", [1, 1], true],
  ["E1-2", "c", [2, 2000, 3000], false], ["E1-2", "c", [-0.5, 1101, 1102], false], ["E1-2", "c", [10, 400, 500], false], ["E4-1", "h", [600, 600], false], ["E4-1", "h", [0, 0], false], ["E4-1", "i", [1030, 1030], false], ["E4-1", "h", [20, 19], true], ["E2-1", "d", [1e25], false], ["E2-1", "d", [40200], false], ["E2-1", "d", [12345], true]]) {
  const s = ERKUNDUNGEN.find((e) => e.id === id).schritte.find((x) => x.id === sid);
  if (s.pruefe(w).ok !== soll) melde(`Erkundung ${id}${sid}: Eingabe ${w} wird als ${!soll} gewertet`);
}

// Eingabe-Erkennung
const faelle = [["3/4", 0.75], ["−1/8", -0.125], ["0,0625", 0.0625], ["2,5·10^-3", 0.0025], ["2,5*10^(-3)", 0.0025], ["1 000", 1000], ["1.069,5", 1069.5], ["7.5e-1", 0.75], ["−3", -3]];
for (const [ein, soll] of faelle) if (!zahlenAusEingabe(ein).some((x) => Math.abs(x - soll) < 1e-12)) melde(`Eingabe „${ein}“ wird nicht als ${soll} erkannt`);
// Regeln: abbrechende Werte exakt, sonst mindestens zwei geltende Ziffern richtig gerundet;
// „stellen“ verlangt Nachkommastellen, „exakt“ nur den genauen Wert (Befunde A2 und A3 des Gutachtens)
const sollFalsch = [["0,3", 1 / 3], ["0,06", 1 / 16], ["0,04", 1 / 27], ["1,15", 8 / 7], ["1,4", Math.SQRT2, { stellen: 2 }], ["1,42", Math.SQRT2, { stellen: 2 }],
  ["0,67", 2 / 3, { exakt: true }], ["0,83", 5 / 6, { exakt: true }], ["0,11", 1 / 9, { exakt: true }], ["−9", 1 / 9], ["6", 5]];
for (const [ein, soll, o] of sollFalsch) if (istRichtig(ein, soll, o)) melde(`Eingabe „${ein}“ gilt fälschlich als richtig für ${soll} ${JSON.stringify(o || {})}`);
const sollRichtig = [["0,33", 1 / 3], ["1/3", 1 / 3], ["0,037", 1 / 27], ["0,14", 1 / 7], ["1,41", Math.SQRT2, { stellen: 2 }], ["1,414", Math.SQRT2, { stellen: 2 }], ["8/7", 8 / 7], ["1,14", 8 / 7],
  ["2/3", 2 / 3, { exakt: true }], ["1,5", 1.5, { exakt: true }], ["−1/2", -0.5, { exakt: true }], ["9,46·10^12", 9.45e12, { toleranz: 0.01 }]];
for (const [ein, soll, o] of sollRichtig) if (!istRichtig(ein, soll, o)) melde(`Eingabe „${ein}“ wird für ${soll} abgelehnt ${JSON.stringify(o || {})}`);

const n = A.UEBUNGEN.reduce((s, u) => s + u.teile.length, 0);
console.log(fehler ? `\n${fehler} Fehler gefunden.` : `Alles in Ordnung: ${A.UEBUNGEN.length} Übungen mit ${n} Teilaufgaben, ${ERKUNDUNGEN.length} Erkundungen mit ${ERKUNDUNGEN.reduce((s, e) => s + e.schritte.length, 0)} Schritten, 4 Abschnittstests und Abschlusstest × 400 Startwerte.`);
process.exit(fehler ? 1 : 0);
