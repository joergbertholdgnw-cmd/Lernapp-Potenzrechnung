// Anzeige der Erkundungen (js/erkunden.js): Schritte erscheinen nacheinander, beliebig viele Versuche, keine Punkte.
// app.js übergibt seine Bausteine (kopf, speichern …) und bekommt zeige, kacheln, kernFertig und erledigt zurück.
window.ErkundenAnsicht = function (k) {
  const esc = k.esc;
  const AUFLOESUNG_AB = 2; // nach so vielen Fehlversuchen kann man sich die Auflösung zeigen lassen
  const OHNE_URTEIL = ["schaetzen", "text"];
  const erkundungStand = (id) => {
    const s = k.stand();
    s.erkundungen = s.erkundungen || {};
    return (s.erkundungen[id] ||= { schritte: {}, abgeschlossen: false });
  };
  const schrittStand = (id, sid) => (erkundungStand(id).schritte[sid] ||= { fertig: false, versuche: 0, hilfe: false, aufgeloest: false, eingabe: null });
  const fertig = (id) => !!k.stand().erkundungen?.[id]?.abgeschlossen;
  // gilt auch nach einem Neubeginn oder einer neuen Anmeldung weiter
  const erledigt = (id) => fertig(id) || !!k.stand().erkundungen?.[id]?.schonFertig;
  const begonnen = (id) => Object.keys(k.stand().erkundungen?.[id]?.schritte || {}).length > 0;
  const zeigeWert = (c) => c.loesung || zf(c.wert);
  const zahl = (s) => { const x = zahlenAusEingabe(s || ""); return x.length ? x[0] : null; };
  // „1.234“ kann 1,234 oder 1234 bedeuten; bei ganzen Zahlen gilt die ganzzahlige Lesart
  const ganzeZahl = (s) => { const x = zahlenAusEingabe(s || ""); return x.find(Number.isInteger) ?? (x.length ? x[0] : null); };
  const werte = (s, ein) => ein.map(s.ganzzahlig ? ganzeZahl : zahl);
  const schaetzwort = (s) => (s.einschaetzung ? "Deine erste Einschätzung" : "Deine Schätzung");

  // Reihenfolge der Auswahloptionen bzw. Karten (je Schritt fest gemischt, nie schon in der richtigen Reihenfolge)
  function ordnung(e, s, n) {
    if (s.fest) return Array.from({ length: n }, (_, i) => i);
    const o = k.reihenfolge(e.id + s.id, n);
    const sortiert = o.every((x, i) => x === i) || o.every((x, i) => x === n - 1 - i);
    return s.ordnen && sortiert ? [...o.slice(1, 3), ...o.slice(3), o[0]] : o;
  }

  // ── Eingabebereich je Schrittart ──
  const zelleRichtig = (z, x) => istRichtig(x, z.wert, { exakt: true });
  const karteRichtig = (s, i, x) => Number(x) === (s.ordnen ? i : s.karten[i].richtig);
  const zellen = (s) => s.zeilen.flat().filter((c) => typeof c === "object");
  const urteil = (ok) => `<span class="urteil ${ok ? "gut" : "schlecht"}">${ok ? "✓" : "✗"}</span>`;
  function tabelleHtml(s, feld) {
    let i = -1;
    const zelle = (c, j) => (typeof c === "object" ? `<td>${feld(c, ++i)}</td>` : j === 0 ? `<th>${c}</th>` : `<td>${c}</td>`);
    let zeilen = [s.kopf.map((h) => `<th>${h}</th>`), ...s.zeilen.map((z) => z.map(zelle))];
    // Auf schmalen Bildschirmen breite Tabellen mit wenigen Zeilen hochkant
    if (window.innerWidth <= 560 && s.kopf.length > 4 && s.zeilen.length <= 2) zeilen = zeilen[0].map((_, j) => zeilen.map((z) => z[j]));
    return `<div class="tabelle-huelle"><table class="erkundungstabelle"><tbody>${zeilen.map((z) => `<tr>${z.join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function eingabeHtml(e, s, st) {
    const ein = st.eingabe;
    if (s.art === "schaetzen" || s.art === "auswahl") {
      const o = s.art === "schaetzen" ? s.optionen.map((_, i) => i) : ordnung(e, s, s.optionen.length);
      return `<fieldset class="auswahl"><legend class="klein">${s.art === "schaetzen" ? schaetzwort(s) + " (wird nicht bewertet):" : "Wähle eine Antwort:"}</legend>
        ${o.map((i) => `<label class="option"><input type="radio" name="w-${e.id}${s.id}" value="${i}" ${String(ein) === String(i) ? "checked" : ""}> <span>${s.optionen[i]}</span></label>`).join("")}</fieldset>${s.grund ? `<label class="satz"><span>Unser Grund (Beispiel, Gegenbeispiel oder Regel):</span><input class="grund" maxlength="200" autocomplete="off" value="${esc(st.grund ?? "")}"></label>` : ""}`;
    }
    if (s.art === "tabelle") return (zellen(s).some((c) => /\//.test(c.loesung || "")) ? '<p class="klein">Brüche gibst du so ein: 1/4. Auch 0,25 ist richtig.</p>' : "") + tabelleHtml(s, (z, i) => `<input class="zelle-ein" data-feld="${i}" inputmode="text" autocomplete="off" aria-label="Feld ${i + 1}" value="${esc(ein?.[i] ?? "")}">${st.geprueft?.[i] ? urteil(zelleRichtig(z, st.geprueft[i])) : ""}`);
    if (s.art === "text") return (s.saetze
      ? s.saetze.map((anfang, i) => `<label class="satz"><span>${anfang}</span><input data-feld="${i}" maxlength="200" autocomplete="off" value="${esc(ein?.[i] ?? "")}"></label>`).join("")
      : `<label class="satz"><span>Satzanfang: „${esc(s.platz)}“</span><textarea rows="4" maxlength="600">${esc(ein ?? "")}</textarea></label>`) + `
      <p class="klein">Schreib in eigenen Worten. Der Text bleibt auf diesem Gerät und wird nicht bewertet.</p>`;
    if (s.art === "zahl") return `<div class="eingabe-zeile">${s.vor ? `<span class="vor">${s.vor}</span>` : ""}<input class="zahl" autocomplete="off" aria-label="Ergebnis" placeholder="Ergebnis" value="${esc(ein ?? "")}">${s.einheit ? `<span class="einheit">${s.einheit}</span>` : ""}</div>`;
    if (s.art === "gegenbeispiel") return `<div class="eingabe-zeile">${s.felder.map((f, i) => `<label class="feld"><span class="vor">${f} =</span><input class="kurz" data-feld="${i}" autocomplete="off" value="${esc(ein?.[i] ?? "")}"></label>`).join("")}</div>`;
    const optionen = s.ordnen ? s.karten.map((_, i) => `${i + 1}.`) : s.optionen;
    const karte = (i) => `<li><span>${s.karten[i].text}</span><select data-feld="${i}" aria-label="Zuordnung"><option value="">${s.ordnen ? "Platz" : "wähle …"}</option>
      ${optionen.map((o, j) => `<option value="${j}" ${String(ein?.[i]) === String(j) ? "selected" : ""}>${o}</option>`).join("")}</select>${st.geprueft?.[i] ? urteil(karteRichtig(s, i, st.geprueft[i])) : ""}</li>`;
    return `<ul class="karten">${ordnung(e, s, s.karten.length).map(karte).join("")}</ul>`;
  }

  function lies(s, bereich) {
    if (s.art === "schaetzen" || s.art === "auswahl") return bereich.querySelector("input:checked")?.value ?? null;
    if (s.art === "text" && !s.saetze) return bereich.querySelector("textarea").value.trim();
    if (s.art === "zahl") return bereich.querySelector("input.zahl").value.trim();
    const felder = {};
    bereich.querySelectorAll("[data-feld]").forEach((f) => { felder[f.dataset.feld] = f.value.trim(); });
    return Object.keys(felder).sort((a, b) => a - b).map((i) => felder[i]);
  }

  // Ergebnis einer Prüfung: { leer: Meldung } oder { ok, text }
  function pruefe(s, ein) {
    if (s.art === "schaetzen") return ein == null ? { leer: "Wähle zuerst eine Schätzung." } : { ok: true };
    if (s.art === "text" && s.saetze) return ein.some((x) => x.length < 3) ? { leer: "Ergänze alle Sätze." } : { ok: true };
    if (s.art === "text") return (ein || "").length < 15 ? { leer: "Schreib mindestens einen kurzen Satz." } : { ok: true };
    if (s.art === "auswahl") return ein == null ? { leer: "Wähle zuerst eine Antwort." } : { ok: Number(ein) === (s.richtig ?? 0), text: s.rueck?.[Number(ein)] };
    if (s.art === "zahl") {
      if (zahl(ein) == null) return { leer: "Gib eine Zahl ein, z. B. 0,25 oder 1/4." };
      const ok = istRichtig(ein, s.wert, s.toleranz ? { toleranz: s.toleranz } : { exakt: true });
      return { ok, text: ok ? "" : (s.fehler || []).find((f) => istRichtig(ein, f.wert))?.text };
    }
    if (ein.some((x) => x === "")) return { leer: s.art === "zuordnung" ? "Wähle für jede Karte etwas aus." : "Fülle alle Felder aus." };
    if (s.art === "tabelle") {
      if (ein.some((x) => zahl(x) == null)) return { leer: "Gib Zahlen ein, z. B. 0,25 oder 1/4." };
      const n = zellen(s).filter((c, i) => !zelleRichtig(c, ein[i])).length;
      return { ok: !n, text: n === 1 ? "Ein Feld stimmt noch nicht (✗)." : `${n} Felder stimmen noch nicht (✗).` };
    }
    if (s.art === "zuordnung") {
      const n = s.karten.filter((_, i) => !karteRichtig(s, i, ein[i])).length;
      return { ok: !n, text: n === 1 ? "Eine Karte passt noch nicht (✗)." : `${n} Karten passen noch nicht (✗).` };
    }
    const w = werte(s, ein);
    return w.some((x) => x == null) ? { leer: "Gib Zahlen ein." } : s.pruefe(w);
  }

  const eigenerText = (s, ein) => `<blockquote class="eigener-text">${s.saetze ? s.saetze.map((a, i) => esc(a.replace(/…$/, "")) + esc(ein?.[i] ?? "")).join("<br>") : esc(ein ?? "")}</blockquote>`;
  // ── Erledigte Schritte: eigene Antwort und Auflösung ──
  function ergebnisHtml(e, s, st) {
    const ein = st.eingabe;
    if (s.art === "schaetzen") return `<p class="rueck mittel">${schaetzwort(s)}: „${s.optionen[Number(ein)]}“. Ob sie passt, findest du in den nächsten Schritten heraus.</p>`;
    if (s.art === "text") return `${eigenerText(s, ein)}${s.vergleichNach ? '<p class="klein">Halte die Vermutung auch im Heft fest. Du prüfst sie jetzt.</p>' : vergleichHtml(s)}
      ${s.offen || s.vergleichNach ? "" : '<p class="klein">Prüfe selbst: Steht bei dir dasselbe, nur mit anderen Worten? Ergänze in deinem Heft, was dir gefehlt hat.</p>'}`;
    let html = st.aufgeloest ? '<p class="klein">Du hast dir die Auflösung zeigen lassen. Vollziehe sie nach, bevor du weitergehst.</p>' : "";
    if (s.art === "tabelle") html += tabelleHtml(s, (z) => `<b class="loesungszelle">${zeigeWert(z)}</b>`);
    if (s.art === "auswahl") html += `<p class="rueck gut">✓ ${s.optionen[s.richtig ?? 0]}</p>${s.grund && st.grund ? `<blockquote class="eigener-text">${esc(st.grund)}</blockquote>` : ""}`;
    if (s.art === "zahl") html += `<p class="rueck gut">✓ ${s.vor ? s.vor + " " : ""}${zeigeWert(s)}${s.einheit ? (s.einheit.startsWith("-") ? "" : " ") + s.einheit : ""}</p>`;
    if (s.art === "gegenbeispiel") {
      const w = st.aufgeloest ? s.beispiel : ein;
      html += `<p class="rueck gut">✓ ${s.felder.map((f, i) => `${f} = ${esc(w[i])}`).join(", ")}. ${s.pruefe(werte(s, w)).text}</p>`;
    }
    if (s.art === "zuordnung") html += s.ordnen ? `<ol class="kette">${s.karten.map((c) => `<li>${c.text}</li>`).join("")}</ol>`
      : `<ul class="karten">${s.karten.map((c) => `<li><span>${c.text}</span> <b>${s.optionen[c.richtig]}</b></li>`).join("")}</ul>`;
    return html;
  }
  const vergleichHtml = (s) => `<div class="merke"><p><b>Zum Vergleich:</b> ${s.vergleich}</p></div>`;
  // Musterformulierung zu einer früheren Vermutung, sobald sie geprüft ist
  function spaeterVergleich(e, s) {
    return e.schritte.filter((x) => x.vergleichNach === s.id && schrittStand(e.id, x.id).fertig).map((x) => {
      const ein = schrittStand(e.id, x.id).eingabe;
      return `<p class="klein">Deine Vermutung war:</p>${eigenerText(x, ein)}${vergleichHtml(x)}<p class="klein">Was hat sich bestätigt, was änderst du? Ergänze es im Heft.</p>`;
    }).join("");
  }
  function rueckblickHtml(e, s) {
    if (!s.rueckblick) return "";
    const q = e.schritte.find((x) => x.id === s.rueckblick), ein = schrittStand(e.id, q.id).eingabe;
    return ein == null ? "" : `<p class="klein">${schaetzwort(q)} war: <b>„${q.optionen[Number(ein)]}“</b>. Vergleiche mit dem Ergebnis.</p>`;
  }

  function schrittHtml(e, s) {
    const st = schrittStand(e.id, s.id);
    let html = `<li class="teil" id="schritt-${s.id}"><div class="teil-kopf"><span class="phase">${s.phase}</span></div><p class="aufgabentext">${s.text}</p>${s.bild || ""}`;
    if (st.fertig) return html + ergebnisHtml(e, s, st) + (s.nach ? `<p class="einordnung">${s.nach}</p>` : "") + rueckblickHtml(e, s) + spaeterVergleich(e, s) + "</li>";
    const knopf = s.art === "schaetzen" ? (s.einschaetzung ? "Einschätzung festhalten" : "Schätzung festhalten") : s.art === "text" ? (s.vergleichNach ? "Vermutung festhalten" : s.offen ? "Festhalten" : "Festhalten und vergleichen") : "Prüfen";
    return html + `<form class="eingabe" novalidate>${eingabeHtml(e, s, st)}
      ${st.hilfe ? `<p class="hilfe"><b>Denkanstoß:</b> ${s.hilfe}</p>` : ""}
      ${st.meldung ? `<p class="rueck mittel">${st.meldung}</p>` : ""}<p class="fehler" role="alert"></p>
      <div class="knopfreihe"><button class="knopf haupt" type="submit">${knopf}</button>
      ${s.hilfe && !st.hilfe ? '<button class="knopf leise" type="button" id="denkanstoss">💡 Denkanstoß</button>' : ""}
      ${st.versuche >= AUFLOESUNG_AB && !OHNE_URTEIL.includes(s.art) ? '<button class="knopf leise" type="button" id="aufloesen">🔎 Auflösung zeigen</button>' : ""}</div></form></li>`;
  }

  // sprung: true = zum neuen Schritt rollen, false = Stelle behalten, sonst nach oben
  function zeige(id, sprung) {
    const e = ERKUNDUNGEN.find((x) => x.id === id), es = erkundungStand(id);
    let aktuell = e.schritte.findIndex((s) => !schrittStand(id, s.id).fertig);
    // Ein Rätsel geht nach der Schätzung erst weiter, wenn die passende Übung erledigt ist
    const gesperrt = aktuell > 0 && e.freiNach && !k.stand().uebungen?.[e.freiNach]?.abgeschlossen;
    const ende = aktuell < 0, bis = ende ? e.schritte.length : gesperrt ? aktuell : aktuell + 1;
    const oben = window.scrollY;
    let html = k.kopf(k.abschnitt(e.abschnitt)) + `<article class="karte aufgabe erkundung">
      <p class="klein">${art(e)} · ${e.sozialform} · etwa ${e.dauer} Minuten${e.material ? ` · du brauchst: ${e.material}` : ""}</p>
      <h1>${symbol(e)} ${e.titel}</h1>
      <p class="forscherfrage"><b>${e.typ === "raetsel" ? "Rätsel" : e.typ === "wahl" ? "Herausforderung" : "Forscherfrage"}:</b> ${e.frage}</p>
      <p class="klein">Hier geht es ums Herausfinden, nicht um Punkte. Du darfst so oft probieren, wie du willst.${e.hinweis ? " " + e.hinweis : ""}</p>
      ${e.sozialform.includes("zu zweit") ? '<p class="klein">Zu zweit: Jede Person tippt auf dem eigenen Gerät. Erst besprechen, dann eintippen, und erst weitergehen, wenn beide so weit sind. Wer allein arbeitet, erklärt die Vermutung laut oder schreibt sie ins Heft.</p>' : ""}
      <p class="klein">Schritt ${bis} von ${e.schritte.length}</p>
      <ol class="teile">${e.schritte.slice(0, bis).map((s) => schrittHtml(e, s)).join("")}</ol>
      ${gesperrt ? `<p class="sperre">🔒 Deine Schätzung ist gespeichert. Lösen kannst du das Rätsel, sobald du die Übung „${UEBUNGEN.find((u) => u.id === e.freiNach).titel}“ erledigt hast. Dann hast du das Werkzeug dafür.</p>
        <div class="knopfreihe"><button class="knopf haupt" id="zurUebung">Zur Übung</button></div>` : ""}`;
    if (ende) {
      const kernOffen = e.kern || e.typ ? null : ERKUNDUNGEN.find((x) => x.abschnitt === e.abschnitt && x.kern && !erledigt(x.id));
      const forscher = e.kern ? ERKUNDUNGEN.find((x) => x.abschnitt === e.abschnitt && !x.kern && !x.typ && !erledigt(x.id)) : null;
      html += `<section class="karte ergebnis feiern" id="erkundungEnde"><h2>${e.typ === "raetsel" ? "Rätsel gelöst!" : e.typ === "wahl" ? "Herausforderung geschafft!" : "Erkundung abgeschlossen"}</h2>
        <p><b>Das gehört in dein Heft:</b> die Forscherfrage, deine Antwort in eigenen Worten, ein Beispiel${e.kern ? " und wann die Regel gilt" : ""}.</p>
        ${e.kern ? "<p><b>Stopp:</b> Vergleicht eure Antworten zuerst zu zweit, dann in der Klasse. Danach helfen dir Merkwissen und Übungen.</p>" : "<p>Stellt eure Ergebnisse in der Klasse vor.</p>"}
        <p class="klein">Deine Lehrkraft sieht, dass du fertig bist, wie oft du probiert und ob du Denkanstöße oder Auflösungen benutzt hast. Deine Texte und Eingaben bleiben auf diesem Gerät.</p>
        <p class="klein" id="sendestatus">${es.gesendet ? "✓ Wurde eingetragen." : "Wird eingetragen …"}</p>
        <div class="knopfreihe">${kernOffen ? `<button class="knopf haupt" data-erkundung="${kernOffen.id}">Weiter: ${kernOffen.titel}</button>` : ""}
        <button class="knopf ${kernOffen ? "leise" : "haupt"}" id="zumAbschnitt">Zum Merkwissen und zu den Übungen</button>
        ${forscher ? `<button class="knopf leise" data-erkundung="${forscher.id}">Schon fertig? Forscherauftrag: ${forscher.titel}</button>` : ""}
        <button class="knopf leise" id="nochmal">Von vorn beginnen</button></div></section>`;
    }
    k.app.innerHTML = html + "</article>";
    k.kopfVerdrahten(() => k.zeigeAbschnitt(e.abschnitt));
    if (ende) verdrahteEnde(e, es); else if (gesperrt) document.getElementById("zurUebung").addEventListener("click", () => k.zeigeUebung(e.freiNach)); else verdrahte(e, e.schritte[aktuell]);
    if (sprung === undefined) window.scrollTo(0, 0);
    else if (sprung) document.getElementById(ende ? "erkundungEnde" : "schritt-" + e.schritte[Math.max(0, aktuell - 1)].id)?.scrollIntoView({ block: "start" });
    else window.scrollTo(0, oben);
  }

  function verdrahteEnde(e, es) {
    document.getElementById("zumAbschnitt").addEventListener("click", () => k.zeigeAbschnitt(e.abschnitt));
    k.app.querySelector("#erkundungEnde [data-erkundung]")?.addEventListener("click", (ev) => zeige(ev.currentTarget.dataset.erkundung));
    document.getElementById("nochmal").addEventListener("click", () => {
      if (!confirm("Erkundung von vorn beginnen? Deine Texte auf diesem Gerät werden dabei gelöscht.")) return;
      k.stand().erkundungen[e.id] = { schritte: {}, abgeschlossen: false, durchgang: (es.durchgang || 1) + 1, schonFertig: true };
      k.speichern();
      zeige(e.id);
    });
    if (!es.abgeschlossen) { es.abgeschlossen = true; k.speichern(); senden(e, es); }
  }

  function verdrahte(e, s) {
    const form = k.app.querySelector("form.eingabe"), st = schrittStand(e.id, s.id);
    form.addEventListener("input", () => { st.eingabe = lies(s, form); if (s.grund) st.grund = form.querySelector(".grund").value.trim(); k.speichern(); form.querySelector(".fehler").textContent = ""; });
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const ein = lies(s, form);
      let r = pruefe(s, ein);
      if (s.grund && !r.leer && (form.querySelector(".grund").value.trim().length < 5)) r = { leer: "Notiere kurz euren Grund." };
      if (r.leer) { form.querySelector(".fehler").textContent = r.leer; return; }
      st.eingabe = ein;
      // dieselbe Eingabe noch einmal zählt nicht als neuer Versuch
      if (JSON.stringify(ein) !== JSON.stringify(st.geprueft)) st.versuche++;
      st.geprueft = ein;
      st.meldung = r.ok ? "" : r.text || "Das passt noch nicht. Probiere weiter.";
      st.fertig = !!r.ok;
      if (r.ok && !OHNE_URTEIL.includes(s.art)) k.toast("Gefunden!");
      k.speichern();
      zeige(e.id, st.fertig);
    });
    document.getElementById("denkanstoss")?.addEventListener("click", () => { st.eingabe = lies(s, form); st.hilfe = true; k.speichern(); zeige(e.id, false); });
    document.getElementById("aufloesen")?.addEventListener("click", () => { st.aufgeloest = true; st.fertig = true; k.speichern(); zeige(e.id, true); });
  }

  // Übertragen wird nur, welche Schritte ohne Auflösung gelöst wurden; keine eigenen Texte, keine Schätzungen
  async function senden(e, es) {
    const teile = e.schritte.map((s) => {
      const st = schrittStand(e.id, s.id);
      return { id: s.id, thema: "", richtig: !st.aufgeloest, versuche: Math.min(9, st.versuche), hilfen: st.hilfe ? 1 : 0, lw: false, eingaben: [] };
    });
    const stand = k.stand();
    const antwort = await Speicher.senden({ name: stand.name, schuelerId: stand.id, art: "uebung", aufgabe: e.id, abschnitt: e.abschnitt, titel: "Erkundung: " + e.titel, niveau: 0, durchgang: es.durchgang || 1,
      punkte: teile.filter((t) => t.richtig).length, max: teile.length, teile, wiederholen: k.wiederholen() });
    k.sendestatus(antwort, () => { es.gesendet = true; k.speichern(); });
  }

  const art = (e) => (e.kern ? "Erkundung für alle" : e.typ === "raetsel" ? "Rätsel des Abschnitts" : e.typ === "wahl" ? "Herausforderung zur Wahl" : "Forscherauftrag (freiwillig)");
  const symbol = (e) => (e.typ === "raetsel" ? "🧩" : e.typ === "wahl" ? "🏔" : "🔍");
  const raetselVon = (ab) => ERKUNDUNGEN.find((e) => e.abschnitt === ab && e.typ === "raetsel");
  // Rätsel: begonnen (geschätzt), aber nicht gelöst, und die Übung ist schon erledigt
  const raetselWartet = (ab) => {
    const e = raetselVon(ab);
    return !!e && begonnen(e.id) && !erledigt(e.id) && !!k.stand().uebungen?.[e.freiNach]?.abgeschlossen;
  };
  function raetselKarte(ab) {
    const e = raetselVon(ab);
    if (!e) return "";
    const st = erledigt(e.id) ? "✓ gelöst" : raetselWartet(ab) ? "Jetzt lösen" : begonnen(e.id) ? `Schätzung gespeichert – lösbar nach der Übung „${UEBUNGEN.find((u) => u.id === e.freiNach).titel}“` : "Erst schätzen, später lösen";
    return `<section class="karte raetsel-karte"><h2>🧩 Rätsel des Abschnitts</h2><p class="raetsel-frage">${e.frage}</p>
      <div class="knopfreihe"><button class="knopf ${erledigt(e.id) ? "leise" : "haupt"}" data-erkundung="${e.id}">${erledigt(e.id) ? "Rätsel ansehen" : begonnen(e.id) ? "Zum Rätsel" : "Schätzen"}</button><span class="klein">${st}</span></div></section>`;
  }
  function wahlKarte(ab) {
    const liste = ERKUNDUNGEN.filter((e) => e.abschnitt === ab && e.typ === "wahl");
    if (!liste.length) return "";
    return `<section class="karte wahl-karte"><h2>🏔 Herausforderung zur Wahl</h2><p>Such dir eine der beiden Aufgaben aus. Wer mag, schafft beide.</p>
      <div class="raster">${liste.map(kachel).join("")}</div></section>`;
  }
  const kachel = (e) => `<button class="aufgabe-kachel ${erledigt(e.id) ? "ist-fertig" : ""}" data-erkundung="${e.id}">
      <span class="nr">${e.kern ? "Für alle" : e.typ === "wahl" ? "Zur Wahl" : "Freiwillig"} · etwa ${e.dauer} min</span><span class="titel">${symbol(e)} ${e.titel}</span><span class="klein">${e.frage}</span>
      <span class="status ${erledigt(e.id) ? "fertig" : begonnen(e.id) ? "begonnen" : ""}">${erledigt(e.id) ? "✓ geschafft" : begonnen(e.id) ? "begonnen" : "neu"}</span></button>`;

  // Kacheln der Erkundungen für die Abschnittsseite
  function kacheln(ab) {
    return ERKUNDUNGEN.filter((e) => e.abschnitt === ab && !e.typ).map((e) => `<button class="aufgabe-kachel ${erledigt(e.id) ? "ist-fertig" : ""}" data-erkundung="${e.id}">
      <span class="nr">${e.kern ? "Für alle" : "Freiwillig"} · etwa ${e.dauer} min</span><span class="titel">🔍 ${e.titel}</span><span class="klein">${e.frage}</span>
      <span class="status ${erledigt(e.id) ? "fertig" : begonnen(e.id) ? "begonnen" : ""}">${erledigt(e.id) ? "✓ erkundet" : begonnen(e.id) ? "begonnen" : "neu"}</span></button>`).join("");
  }
  const kernFertig = (ab) => ERKUNDUNGEN.filter((e) => e.abschnitt === ab && e.kern).every((e) => erledigt(e.id));
  return { zeige, kacheln, kernFertig, erledigt, raetselKarte, wahlKarte, raetselWartet };
};
