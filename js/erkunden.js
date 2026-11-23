/*
 * Erkundungen: Aufgaben zum Erkenntnisgewinn vor dem Merkwissen.
 * Weg: Schätzen → Erkunden → Vermuten → Prüfen → Begründen → Übertragen / Beurteilen.
 * Die Schritte erscheinen nacheinander, damit die Auflösung eines Schritts den nächsten nicht vorwegnimmt.
 * Texte, Kontexte und Zahlen sind eigene.
 *
 * Schritt:
 *   art "schaetzen"     Auswahl ohne richtig/falsch (einschaetzung: true = Meinung statt Zahl); aufloesung erscheint beim Schritt mit rueckblick: "<id>"
 *   art "tabelle"       kopf, zeilen: [Zeilenname, Zelle …]; Zelle = fester Text oder { wert, pruef, loesung }
 *   art "text"          eigene Formulierung, danach Vergleich mit einer Musterformulierung (vergleich);
 *                       saetze: [Satzanfang …] = mehrere kurze Felder; offen: true = kein Mustertext;
 *                       vergleichNach: "<id>" = Muster erst nach diesem späteren Schritt zeigen
 *   art "zahl"          wert, pruef, einheit, vor, fehler
 *   art "auswahl"       optionen (erste = richtig), rueck je Option; fest: true = Reihenfolge nicht mischen;
 *                       grund: true = kurze Begründung verlangt
 *   art "zuordnung"     karten: [{ text, richtig (Index), pruef? }], optionen (nur Text); ordnen: true = Reihenfolge bilden
 *   art "gegenbeispiel" felder, pruefe(werte) → { ok, text }, beispiel
 *   hilfe   Denkanstoß auf Knopfdruck; nach zwei Fehlversuchen kann man sich die Auflösung zeigen lassen
 *   nach    Einordnung, die nach dem Lösen erscheint
 */
(function () {
  const A = typeof module !== "undefined" ? require("./aufgaben.js") : window;
  const { P, B, W } = A.FORMEL;
  const z = (wert, pruef, loesung) => ({ wert, pruef, loesung });
  const hoch = (b, e) => b ** e;
  const ganz = (x, min = 1) => Number.isInteger(x) && x >= min;
  const KLEIN = 20; // Exponenten bei Gegenbeispielen begrenzen, sonst rechnet JavaScript ungenau

  // Bild: Blatt nach 0 bis 4 Faltungen
  const faltbild = (() => {
    const b = [[96, 68], [48, 68], [48, 34], [24, 34], [24, 17]];
    let x = 0, s = "";
    b.forEach(([w, h], i) => {
      s += `<rect x="${x + 1}" y="1" width="96" height="68" fill="none" stroke="currentColor" stroke-dasharray="3 3" opacity="0.45"/><rect x="${x + 1}" y="${69 - h}" width="${w}" height="${h}" fill="var(--grau)" stroke="currentColor" stroke-width="1.5"/><text x="${x + 49}" y="88" text-anchor="middle" font-size="13" fill="currentColor">${i}</text>`;
      x += 112;
    });
    return `<svg class="erkundungsbild" viewBox="0 0 546 94" role="img" aria-label="Sichtbare Fläche des Blattes nach 0 bis 4 Faltungen">${s}</svg>`;
  })();

  const ERKUNDUNGEN = [
    // ───────────── Abschnitt 1 ─────────────
    {
      id: "E1-1", abschnitt: 1, kern: true, titel: "Falten und Halbieren", dauer: 25, sozialform: "zu zweit",
      frage: "Was könnte ein Exponent 0 oder ein negativer Exponent bedeuten?",
      material: "ein Blatt Papier",
      schritte: [
        { id: "a", phase: "Schätzen", art: "schaetzen", text: "Ein Blatt Papier ist etwa 0,1 mm dick. Stell dir vor, du könntest es zehnmal nacheinander in der Mitte falten. Schätze, wie dick der Stapel dann wäre.",
          optionen: ["etwa 1 mm", "etwa 1 cm", "etwa 10 cm", "etwa 1 m"] },
        { id: "b", phase: "Erkunden", art: "tabelle", rueckblick: "a", text: "Falte ein Blatt mehrmals und zähle die Schichten, die übereinanderliegen. Ergänze die Tabelle. Für 10 Faltungen musst du das Muster fortsetzen.",
          kopf: ["Faltungen", "0", "1", "2", "3", "4", "10"],
          zeilen: [["Schichten", "1", "2", z(4, "I(2)**2"), z(8, "I(2)**3"), z(16, "I(2)**4"), z(1024, "I(2)**10")]],
          hilfe: "Bei jeder Faltung wird die Anzahl der Schichten verdoppelt. Rechne von 4 Faltungen bis 10 Faltungen Schritt für Schritt weiter.",
          nach: `Nach n Faltungen liegen ${P(2, "n")} Schichten übereinander. Bei 10 Faltungen sind es 1024 Schichten, also 1024 · 0,1 mm = 102,4 mm: gut 10 cm.` },
        { id: "c", phase: "Erkunden", art: "tabelle", bild: faltbild, text: "Jetzt geht es um die Fläche, die du nach dem Falten noch siehst. Gib sie als Bruchteil des ganzen Blattes an.",
          kopf: ["Faltungen", "0", "1", "2", "3", "4"],
          zeilen: [["sichtbarer Anteil", "1", B(1, 2), z(1 / 4, "R(1,4)", "1/4"), z(1 / 8, "R(1,8)", "1/8"), z(1 / 16, "R(1,16)", "1/16")]],
          hilfe: "Bei jeder Faltung halbiert sich die sichtbare Fläche." },
        { id: "d", phase: "Erkunden", art: "tabelle", text: "Lies die Tabelle von links nach rechts: Was geschieht mit dem Wert, wenn der Exponent um 1 kleiner wird? Setze das Muster fort.",
          kopf: ["Potenz", P(2, 3), P(2, 2), P(2, 1), P(2, 0), P(2, -1), P(2, -2), P(2, -3)],
          zeilen: [["Wert", "8", "4", "2", z(1, "I(2)**0"), z(1 / 2, "I(2)**-1", "1/2"), z(1 / 4, "I(2)**-2", "1/4"), z(1 / 8, "I(2)**-3", "1/8")]],
          hilfe: "Von 8 zu 4 und von 4 zu 2: Durch welche Zahl wird geteilt? Teile immer weiter: die Hälfte von 2, die Hälfte davon, …",
          nach: "Vergleiche mit der Tabelle davor: Auch dort standen 1, 1/2, 1/4, 1/8." },
        { id: "e", phase: "Vermuten", art: "text", text: `Formuliere eine Vermutung: Welchen Wert hat ${P(2, 0)}? Was bedeutet ${P(2, -3)}, und was bedeutet allgemein ${P(2, "−n")} (n = 1, 2, 3, …)?`,
          platz: "Ich vermute, dass …", vergleichNach: "f",
          vergleich: `${P(2, 0)} hat den Wert 1. ${P(2, -3)} ist der Kehrwert von ${P(2, 3)}: Aus 8 wird ${B(1, 8)}. Allgemein ist ${P(2, "−n")} = ${B(1, P(2, "n"))}. Beim Falten heißt das: Nach n Faltungen siehst du noch ${P(2, "−n")} der Fläche.` },
        { id: "f", phase: "Prüfen", art: "tabelle", text: "Prüfe, ob das Muster auch mit einer anderen Basis funktioniert.",
          kopf: ["Potenz", P(5, 2), P(5, 1), P(5, 0), P(5, -1), P(5, -2)],
          zeilen: [["Wert", "25", "5", z(1, "I(5)**0"), z(1 / 5, "I(5)**-1", "1/5"), z(1 / 25, "I(5)**-2", "1/25")]],
          hilfe: "Wird der Exponent um 1 kleiner, teilst du hier jedes Mal durch 5. Für 1/5 : 5 gilt: Jedes Fünftel wird in 5 gleiche Teile geteilt, das sind Fünfundzwanzigstel.",
          nach: `Allgemein passt zum Muster: ${P("a", 0)} = 1 und ${P("a", "−n")} = ${B(1, P("a", "n"))}. Das ist eine Festlegung, die das Muster fortsetzt. Auch die Probe passt: ${P(5, -1)} · ${P(5, 1)} = ${B(1, 5)} · 5 = 1.` },
        { id: "g", phase: "Begründen", art: "text", text: `„${P(2, 3)} sind drei Faktoren 2.“ Erläutere, warum man ${P(2, 0)} so nicht erklären kann und warum die Festlegung ${P(2, 0)} = 1 trotzdem sinnvoll ist.`, platz: "Null Faktoren …",
          vergleich: `Ein Produkt aus null Faktoren kann man nicht ausrechnen, die Vorstellung „wiederholt multiplizieren“ hilft hier nicht weiter. Man legt ${P(2, 0)} = 1 fest, weil dann das Muster „ein Schritt zurück heißt durch 2 teilen“ weiter gilt. Eine solche Festlegung wird nicht bewiesen, sondern begründet gewählt.` },
        { id: "h", phase: "Begründen", art: "auswahl", text: `Untersuche die Basis 0: ${P(0, 3)} = 0, ${P(0, 2)} = 0, ${P(0, 1)} = 0. Entscheide, was mit ${P(0, 0)} und ${P(0, -1)} ist.`,
          optionen: ["Das Muster lässt sich nicht fortsetzen, weil man dafür durch 0 teilen müsste. Deshalb verlangt die Regel a ≠ 0.",
            `Das Muster ergibt ${P(0, 0)} = 0 und ${P(0, -1)} = 0.`, `${P(0, 0)} = 1 und ${P(0, -1)} = 1, denn die Regel gilt für jede Zahl.`],
          rueck: ["", `Der Schritt von ${P(0, 1)} zu ${P(0, 0)} wäre 0 : 0. Ist das Ergebnis eindeutig? Für jede Zahl x ist x · 0 = 0.`, `${P(0, -1)} wäre ${B(1, 0)}. Gibt es diese Zahl?`],
          hilfe: "Durch welche Zahl müsstest du bei jedem Schritt teilen?",
          nach: `Eine Regel braucht Bedingungen: ${P("a", 0)} = 1 und ${P("a", "−n")} = ${B(1, P("a", "n"))} gelten für a ≠ 0.` },
        { id: "i", phase: "Übertragen", art: "zahl", text: `Von einem gefalteten Blatt ist noch der Anteil ${P(2, -6)} sichtbar. Bestimme, wie viele Schichten übereinanderliegen.`, einheit: "Schichten", wert: 64, pruef: "1/(I(2)**-6)",
          fehler: [{ wert: 6, text: "6 ist die Anzahl der Faltungen. Gefragt sind die Schichten." }, { wert: 1 / 64, text: "Das ist der sichtbare Anteil. Gefragt sind die Schichten." }],
          hilfe: "Wie oft wurde gefaltet? Wie viele Schichten sind es dann? Verdopple wie in der ersten Tabelle.",
          nach: `6 Faltungen, also ${P(2, 6)} = 64 Schichten. Anteil und Schichten sind Kehrwerte voneinander: ${P(2, -6)} · ${P(2, 6)} = 1.` }
      ]
    },
    {
      id: "E1-2", abschnitt: 1, kern: false, titel: "Wann wird eine Potenz größer?", dauer: 20, sozialform: "allein oder zu zweit",
      frage: "Wie hängen Basis, Exponent, Vorzeichen und Größe einer Potenz zusammen?",
      schritte: [
        { id: "a", phase: "Einschätzen", art: "schaetzen", einschaetzung: true, text: "Lea behauptet: „Je größer der Exponent, desto größer die Potenz.“ Was meinst du? Entscheide, bevor du rechnest.",
          optionen: ["Das stimmt immer", "Das stimmt für manche Basen", "Das stimmt nie"] },
        { id: "b", phase: "Erkunden", art: "tabelle", text: "Ergänze die Tabelle.",
          kopf: ["Basis", "hoch 1", "hoch 2", "hoch 3", "hoch 4"],
          zeilen: [["4", "4", "16", "64", "256"],
            ["−4", "−4", z(16, "I(-4)**2"), z(-64, "I(-4)**3"), z(256, "I(-4)**4")],
            ["0,1", "0,1", z(0.01, "R(1,10)**2", "0,01"), z(0.001, "R(1,10)**3", "0,001"), z(0.0001, "R(1,10)**4", "0,0001")],
            ["−1", "−1", z(1, "I(-1)**2"), z(-1, "I(-1)**3"), z(1, "I(-1)**4")]],
          hilfe: "Multipliziere den Wert links daneben noch einmal mit der Basis." },
        { id: "c", phase: "Prüfen", art: "gegenbeispiel", text: `Finde ein Gegenbeispiel zu Leas Behauptung: eine Basis a und zwei natürliche Zahlen m < n (von 1 bis 20), für die ${P("a", "n")} <b>nicht</b> größer als ${P("a", "m")} ist.`,
          felder: ["a", "m", "n"], beispiel: ["0,1", "1", "2"],
          pruefe: ([a, m, n]) => {
            if (!ganz(m) || !ganz(n) || m > KLEIN || n > KLEIN) return { ok: false, text: "Wähle für m und n natürliche Zahlen von 1 bis 20." };
            if (Math.abs(a) > 1000 || (a !== 0 && Math.abs(a) < 0.001)) return { ok: false, text: "Wähle für a eine Zahl, mit der du gut rechnen kannst (Betrag zwischen 0,001 und 1000, oder 0)." };
            if (m >= n) return { ok: false, text: "m muss kleiner als n sein." };
            if (hoch(a, n) > hoch(a, m)) return { ok: false, text: "Für diese Zahlen stimmt Leas Behauptung. Suche in der Tabelle nach einer Zeile, in der die Werte nicht wachsen." };
            return { ok: true, text: "Das ist ein Gegenbeispiel. Ein einziges reicht, um die Behauptung „immer“ zu widerlegen." };
          },
          hilfe: "Sieh dir in der Tabelle die Zeile mit der Basis 0,1 an." },
        { id: "d", phase: "Vermuten", art: "text", rueckblick: "a", text: `Für welche Basen a hat Lea recht, für welche nicht? Und wann ist ${P("a", "n")} negativ? Formuliere deine Vermutung.`, platz: "Lea hat recht, wenn …", vergleichNach: "e",
          vergleich: `Für a > 1 wachsen die Werte, Lea hat dort recht. Für 0 < a < 1 werden sie immer kleiner, für a = 1 und a = 0 bleiben sie gleich. Für a < 0 wechselt das Vorzeichen: Bei geradem Exponenten ist ${P("a", "n")} positiv, bei ungeradem negativ. Auch hier hat Lea nicht recht, z. B. ist ${P("(−4)", 3)} < ${P("(−4)", 2)}. Für a ≤ 1 stimmt ihre Behauptung also nicht.` },
        { id: "e", phase: "Prüfen", art: "zuordnung", text: "Entscheide jeweils, ob die Zahl positiv oder negativ ist. Achte auf die Klammern.",
          optionen: ["positiv", "negativ"],
          karten: [{ text: P("(−7)", 12), richtig: 0, pruef: "I(-7)**12" }, { text: P("(−7)", 13), richtig: 1, pruef: "I(-7)**13" }, { text: `−${P(7, 12)}`, richtig: 1, pruef: "-I(7)**12" }, { text: `−${P("(−7)", 13)}`, richtig: 0, pruef: "-(I(-7)**13)" }],
          hilfe: "Steht das Minuszeichen in der Klammer, gehört es zur Basis und wird mitpotenziert. Sonst kommt es ganz zum Schluss." },
        { id: "f", phase: "Begründen", art: "zuordnung", ordnen: true, text: `Warum ist ${P("(−7)", 12)} positiv? Ordne die Sätze zu einer Begründung.`,
          karten: [{ text: `${P("(−7)", 12)} ist ein Produkt aus 12 Faktoren −7.` }, { text: "Ich fasse je zwei Faktoren zu einem Paar zusammen. Das ergibt 6 Paare." }, { text: "Jedes Paar hat den Wert (−7) · (−7) = 49." }, { text: "Also ist das Produkt dieser sechs positiven Zahlen positiv." }],
          hilfe: "Beginne damit, was die Schreibweise bedeutet." },
        { id: "g", phase: "Übertragen", art: "auswahl", text: `Entscheide, ohne auszurechnen, welches Vorzeichen ${P("(−4)", 7)} · ${P(2, 6)} · (−${P("(−3)", 5)}) hat.`,
          optionen: [`negativ: ${P("(−4)", 7)} ist negativ, die beiden anderen Faktoren sind positiv.`, "positiv: Zwei Faktoren sind negativ, zusammen ergibt das etwas Positives.", "negativ: Es kommen drei Minuszeichen vor, und drei ist ungerade."],
          rueck: ["", `${P("(−3)", 5)} ist negativ. Was macht das Minus davor daraus?`, "Das Ergebnis stimmt, die Begründung nicht: Die Anzahl der Minuszeichen allein entscheidet nicht, auch die Exponenten zählen."],
          hilfe: "Bestimme erst das Vorzeichen jedes der drei Faktoren." }
      ]
    },
    // ───────────── Abschnitt 2 ─────────────
    {
      id: "E2-1", abschnitt: 2, kern: true, titel: "Zehnersprünge", dauer: 25, sozialform: "zu zweit",
      frage: "Was verrät der Exponent einer Zehnerpotenz über die Stellung des Kommas?",
      schritte: [
        { id: "a", phase: "Erkunden", art: "tabelle", text: "Beschreibe für dich, wie sich der Wert von Schritt zu Schritt ändert, und setze die Reihe fort.",
          kopf: ["Zahl", ...[3, 2, 1, 0, -1, -2, -3].map((n) => `4,7 · ${P(10, n)}`)],
          zeilen: [["Wert", "4700", "470", z(47, "R(47,10)*10**1"), z(4.7, "R(47,10)", "4,7"), z(0.47, "R(47,10)*I(10)**-1", "0,47"), z(0.047, "R(47,10)*I(10)**-2", "0,047"), z(0.0047, "R(47,10)*I(10)**-3", "0,0047")]],
          hilfe: "Teile jeden Wert durch 10. Was geschieht dabei mit dem Komma?" },
        { id: "b", phase: "Vermuten", art: "text", text: `Formuliere eine Regel: Wie findest du den Wert von 4,7 · ${P(10, "n")}, ohne zu rechnen? Unterscheide positive und negative Exponenten.`, platz: "Bei positivem Exponenten …", vergleichNach: "c",
          vergleich: "Bei positivem Exponenten n rückt das Komma um n Stellen nach rechts, bei negativem Exponenten −n um n Stellen nach links. Fehlende Stellen füllt man mit Nullen auf. Beim Exponenten 0 bleibt die Zahl gleich. Beispiele: 10³ bedeutet 3 Stellen nach rechts, 10⁻³ bedeutet 3 Stellen nach links." },
        { id: "c", phase: "Prüfen", art: "tabelle", text: "Jonas hat eine andere Idee: „Der Exponent ist einfach die Anzahl der Nullen in der Zahl, bei kleinen Zahlen mit Minus davor.“ Schreibe jede Zahl mit einem Vorfaktor von 1 bis unter 10 (wie 6000 = 6 · 10³) und trage den Exponenten ein. Vergleiche mit der Anzahl der Nullen.",
          kopf: ["Zahl", "Nullen in der Zahl", "Exponent"],
          zeilen: [["6000", "3", "3"], ["5 030 000", "5", z(6, "floor(log(5030000,10))")], ["40 200", "3", z(4, "floor(log(40200,10))")], ["0,004", "3", z(-3, "floor(log(R(4,1000),10))")], ["0,000 52", "4", z(-4, "floor(log(R(52,100000),10))")], ["0,0305", "3", z(-2, "floor(log(R(305,10000),10))")]],
          hilfe: "5 030 000 = 5,03 · 10 hoch ? Um wie viele Stellen muss das Komma von 5,03 nach rechts wandern? Bei 0,004 = 4 · 10 hoch ? wandert es nach links, der Exponent ist negativ." },
        { id: "d", phase: "Prüfen", art: "gegenbeispiel", text: "Finde selbst eine ganze Zahl größer als 10, bei der die Regel von Jonas falsch ist.", felder: ["Zahl"], ganzzahlig: true, beispiel: ["1234"],
          pruefe: ([x]) => {
            if (!Number.isInteger(x) || x <= 10) return { ok: false, text: "Die Zahl soll ganz und größer als 10 sein." };
            if (x > 1e12) return { ok: false, text: "Nimm eine kleinere Zahl, höchstens eine Billion." };
            if ([6000, 5030000, 40200].includes(x)) return { ok: false, text: "Diese Zahl steht in der Tabelle. Finde eine eigene." };
            const s = String(x), nullen = (s.match(/0/g) || []).length;
            return nullen === s.length - 1 ? { ok: false, text: "Bei dieser Zahl stimmt die Regel: Hinter der ersten Ziffer stehen nur Nullen." } : { ok: true, text: `Gegenbeispiel: Anzahl der Nullen ${nullen}, aber Exponent ${s.length - 1}.` };
          }, hilfe: "In welchen Zeilen der Tabelle war die Regel falsch? Was haben die Zahlen gemeinsam?" },
        { id: "e", phase: "Begründen", art: "auswahl", text: "Entscheide, welche Aussage die Beobachtungen richtig zusammenfasst.",
          optionen: ["Bei ganzen Zahlen ab 10 zählen alle Ziffern außer der ersten. Bei Zahlen zwischen 0 und 1 zählen nur die Nullen am Anfang (auch die vor dem Komma).",
            "Bei ganzen Zahlen ab 10 zählen nur die Nullen am Ende. Bei Zahlen zwischen 0 und 1 zählen alle Nullen.",
            "Bei ganzen Zahlen ab 10 zählen alle Ziffern. Bei Zahlen zwischen 0 und 1 zählen alle Ziffern hinter dem Komma."],
          rueck: ["", "40 200 hat zwei Nullen am Ende, 0,0305 hat drei Nullen. Welche Exponenten stehen in der Tabelle?", "6000 hat vier Ziffern, 0,000 52 hat fünf Ziffern hinter dem Komma. Welche Exponenten stehen in der Tabelle?"],
          hilfe: "Teste jede Aussage an 6000, 40 200 und 0,0305.",
          nach: "Der Grund: So viele Stellen muss das Komma wandern, bis genau eine Ziffer ungleich 0 davorsteht. Ob die übersprungenen Ziffern Nullen sind, spielt keine Rolle." },
        { id: "f", phase: "Übertragen", art: "zahl", text: `Ein Atom ist etwa ${P(10, -10)} m groß, der Erddurchmesser liegt in der Größenordnung ${P(10, 7)} m. Bestimme, wie viele Zehnersprünge (jeweils mal 10) dazwischenliegen.`, einheit: "Sprünge", wert: 17, pruef: "log(10**7/(R(1,10**10)),10)",
          fehler: [{ wert: 3, text: "Die Exponenten −10 und 7 liegen auf verschiedenen Seiten der Null." }, { wert: -3, text: "Die Exponenten −10 und 7 liegen auf verschiedenen Seiten der Null." }],
          hilfe: "Zähle auf dem Zahlenstrahl der Exponenten von −10 bis 0 und von 0 bis 7." },
        { id: "g", phase: "Übertragen", art: "tabelle", text: `${P(10, 3)} bedeutet drei Zehnersprünge nach oben. Bestimme, wie viele Zehnersprünge es insgesamt sind.`,
          kopf: ["Rechnung", `${P(10, 3)} · ${P(10, 4)}`, `${P(10, 8)} : ${P(10, 5)}`, `${P(10, 2)} · ${P(10, -5)}`], zeilen: [["Sprünge", z(7, "log(10**3*10**4,10)"), z(3, "log(I(10)**8/10**5,10)"), z(-3, "log(I(10)**2*I(10)**-5,10)")]],
          hilfe: "Mal 10⁴ heißt: vier Sprünge weiter nach oben. Durch 10⁵ heißt: fünf Sprünge zurück. Ein Minus bedeutet: nach unten.",
          nach: "Bei Zehnerpotenzen werden die Exponenten beim Multiplizieren addiert und beim Dividieren subtrahiert. In Abschnitt 4 untersuchst du, ob das für jede Basis gilt." },
        { id: "h", phase: "Übertragen", art: "zahl", text: `Mia sagt: „${P(10, 14)} ist größer als ${P(1000, 5)}, weil 14 größer ist als 5.“ Prüfe das: Berechne, wie oft ${P(10, 14)} in ${P(1000, 5)} passt.`, wert: 10, pruef: "I(1000)**5/10**14", einheit: "mal",
          fehler: [{ wert: 0.1, text: "Umgekehrt: Gefragt ist 1000⁵ : 10¹⁴." }],
          hilfe: "Schreibe 1000 als Zehnerpotenz. Wie viele Nullen hat 1000 · 1000 · 1000 · 1000 · 1000?",
          nach: `${P(1000, 5)} hat 5 · 3 = 15 Nullen, also ist ${P(1000, 5)} = ${P(10, 15)}. An den Exponenten allein darf man nur vergleichen, wenn die Basis gleich und größer als 1 ist.` }
      ]
    },
    {
      id: "E2-2", abschnitt: 2, kern: false, titel: "Weitersagen", dauer: 30, sozialform: "zu zweit oder zu dritt",
      frage: "Wie schnell verbreitet sich eine Nachricht, und wie gut ist das Modell?",
      schritte: [
        { id: "a", phase: "Schätzen", art: "schaetzen", text: `Mila plant eine Müllsammelaktion. Am Tag 0 weiß nur sie davon. Wer an einem Tag davon erfährt, erzählt es am nächsten Tag genau drei Personen, die noch nichts wissen; niemand erfährt es doppelt. Schätze, wann nach diesem Modell alle Menschen der Erde (rund 8 · ${P(10, 9)}) davon wüssten.`,
          optionen: ["nach etwa 3 Wochen", "nach etwa 3 Monaten", "nach etwa 3 Jahren", "nach mehr als 30 Jahren"] },
        { id: "b", phase: "Erkunden", art: "tabelle", text: "Zeichne die ersten Tage als Baum ins Heft und ergänze die Tabelle.",
          kopf: ["Tag", "0", "1", "2", "3", "4", "5"],
          zeilen: [["neu", "1", "3", "9", z(27, "I(3)**3"), z(81, "I(3)**4"), z(243, "I(3)**5")],
            ["insgesamt", "1", "4", "13", z(40, "1+3+9+27"), z(121, "1+3+9+27+81"), z(364, "1+3+9+27+81+243")]],
          hilfe: "Neu: immer mal 3. Insgesamt: alle bisherigen und die neuen zusammenzählen." },
        { id: "c", phase: "Vermuten", art: "auswahl", text: "Entscheide, welcher Term angibt, wie viele Personen am Tag n neu dazukommen.",
          optionen: [P(3, "n"), "3 · n", P("n", 3)], rueck: ["", "Setze n = 2 ein: 3 · 2 = 6. Was steht in der Tabelle?", `Setze n = 2 ein: ${P(2, 3)} = 8. Was steht in der Tabelle?`],
          hilfe: "Setze n = 2 und n = 3 in jeden Term ein und vergleiche mit der Tabelle." },
        { id: "d", phase: "Erkunden", art: "tabelle", text: "Vergleiche die Gesamtzahl G mit der nächsten Dreierpotenz: 1 mit 3, 4 mit 9, 13 mit 27. G ist immer etwas weniger als die Hälfte. Wie viel fehlt, zeigt die Rechnung 2 · G + 1.",
          kopf: ["Tag n", "0", "1", "2", "3", "4"], zeilen: [["G", "1", "4", "13", "40", "121"], ["2 · G + 1", "3", z(9, "2*4+1"), z(27, "2*13+1"), z(81, "2*40+1"), z(243, "2*121+1")]],
          hilfe: "2 · 4 + 1 = ?" },
        { id: "e", phase: "Vermuten", art: "text", text: "Welche besonderen Zahlen stehen in der letzten Zeile? Formuliere eine Vermutung, wie man G für den Tag n direkt berechnen kann.", platz: "2 · G + 1 ist immer …", vergleichNach: "f",
          vergleich: `In der letzten Zeile stehen Dreierpotenzen: 2 · G + 1 = ${P(3, "n + 1")}. Daraus folgt G = ${B(`${P(3, "n + 1")} − 1`, 2)}.` },
        { id: "f", phase: "Begründen", art: "zuordnung", ordnen: true, text: "Warum ist das so? Ordne die Schritte zu einer Begründung.",
          karten: [{ text: `G = 1 + 3 + ${P(3, 2)} + … + ${P(3, "n")}` }, { text: `Alles mal 3: 3 · G = 3 + ${P(3, 2)} + … + ${P(3, "n")} + ${P(3, "n + 1")}` }, { text: `Beim Subtrahieren 3 · G − G fallen fast alle Summanden weg: 2 · G = ${P(3, "n + 1")} − 1` }, { text: `Also ist G = ${B(`${P(3, "n + 1")} − 1`, 2)}.` }],
          hilfe: "Zuerst steht, was G ist. Dann wird alles mit 3 multipliziert." },
        { id: "g", phase: "Übertragen", art: "zahl", rueckblick: "a", text: `Es ist ${P(3, 20)} ≈ 3,5 · ${P(10, 9)}, ${P(3, 21)} ≈ 1,05 · ${P(10, 10)} und ${P(3, 22)} ≈ 3,1 · ${P(10, 10)}. Bestimme den ersten Tag, an dem G nach der Formel größer als 8 · ${P(10, 9)} ist.`, vor: "Tag", wert: 21, pruef: "21 if ((I(3)**22-1)/2 > 8*10**9 and (I(3)**21-1)/2 < 8*10**9) else 0",
          fehler: [{ wert: 20, text: `Am Tag 20 ist G ≈ ${P(3, 21)} : 2 ≈ 5,2 · ${P(10, 9)}. Reicht das schon?` }, { wert: 22, text: `Am Tag 22 ist es sicher erreicht. Prüfe auch den Tag davor: G ≈ ${P(3, 22)} : 2.` }],
          hilfe: `G ist ungefähr die Hälfte von ${P(3, "n + 1")}. Setze n = 20 und n = 21 ein.`,
          nach: "Nach dem Modell dauert es nur drei Wochen." },
        { id: "h", phase: "Beurteilen", art: "text", text: "Nenne mindestens zwei Gründe, warum sich eine Nachricht in Wirklichkeit nicht so ausbreitet. Beurteile, für welche Tage das Modell trotzdem brauchbar ist.", platz: "In Wirklichkeit …",
          vergleich: "Mögliche Gründe: Viele erfahren die Nachricht mehrfach, weil Freundeskreise sich überschneiden. Nicht alle erzählen sie weiter. Es gibt nur endlich viele Menschen: Am Tag 21 bräuchte das Modell mehr Menschen, als es gibt, das Wachstum muss also vorher langsamer werden. Für die ersten Tage, wenn erst wenige Bescheid wissen, ist das Modell am ehesten brauchbar." }
      ]
    },
    // ───────────── Abschnitt 3 ─────────────
    {
      id: "E3-1", abschnitt: 3, kern: true, titel: "Halbe Schritte", dauer: 40, sozialform: "zu zweit",
      frage: "Was könnte ein Bruch als Exponent bedeuten?",
      schritte: [
        { id: "a", phase: "Schätzen", art: "schaetzen", text: `Eine Hefekultur wird jeden Tag 9-mal so schwer. Zu Beginn ist es 1 g, nach t Tagen sind es ${P(9, "t")} g. In gleich langen Zeiten wächst sie immer mit dem gleichen Faktor. Schätze die Masse nach einem halben Tag.`,
          optionen: ["3 g", "4,5 g", "5 g"] },
        { id: "b", phase: "Erkunden", art: "tabelle", rueckblick: "a", text: "Gesucht ist die Zahl k, mit der man für einen halben Tag multipliziert. Zwei halbe Tage sind ein ganzer Tag, also muss k · k = 9 sein. Welche Zahl k passt? Berechne jeweils k · k.",
          kopf: ["k", "5", "4,5", "3"], zeilen: [["k · k", z(25, "I(5)**2"), z(20.25, "R(9,2)**2", "20,25"), z(9, "I(3)**2")]],
          hilfe: "4,5 · 4,5 = 4,5 · 4 + 4,5 · 0,5", nach: "Von diesen Zahlen passt nur k = 3: Nach einem halben Tag sind es 3 g. (Auch −3 ergibt mit sich selbst multipliziert 9, aber eine Masse ist nie negativ.)" },
        { id: "c", phase: "Vermuten", art: "text", text: `Nach einem halben Tag sind es also ${P(9, "1/2")} g = 3 g, d. h. ${P(9, "1/2")} = 3. Formuliere eine Vermutung: Was bedeutet ${P("a", "1/2")}? Denke an 3 · 3 = 9.`, platz: "a hoch 1/2 ist die Zahl, die …", vergleichNach: "d",
          vergleich: `${P("a", "1/2")} ist für a ≥ 0 die nichtnegative Zahl, die mit sich selbst multipliziert a ergibt, also die Quadratwurzel ${W(2, "a")}.` },
        { id: "d", phase: "Erkunden", art: "tabelle", text: "Und für ein Drittel oder ein Viertel der Zeit? Finde die Zahl, die dreimal bzw. viermal als Faktor gesetzt die Basis ergibt. Für die erste Spalte: ☐ · ☐ · ☐ = 8.",
          kopf: ["Potenz", P(8, "1/3"), P(27, "1/3"), P(16, "1/4")], zeilen: [["Wert", z(2, "I(8)**R(1,3)"), z(3, "I(27)**R(1,3)"), z(2, "I(16)**R(1,4)")]],
          hilfe: "Probiere kleine Zahlen: 1 · 1 · 1 = 1 ist zu klein. Was ergibt 2 · 2 · 2?" },
        { id: "e", phase: "Vermuten", art: "text", text: `Formuliere eine Vermutung: Was bedeutet ${P("a", "1/n")} allgemein?`, platz: "a hoch 1/n ist die Zahl, die …", vergleichNach: "f",
          vergleich: `${P("a", "1/n")} ist für a ≥ 0 die nichtnegative Zahl, die n-mal als Faktor gesetzt a ergibt. Man nennt sie n-te Wurzel: ${P("a", "1/n")} = ${W("n", "a")} (n ≥ 2). Beispiel: ${P(8, "1/3")} = ${W(3, 8)} = 2, denn 2 · 2 · 2 = 8.` },
        { id: "f", phase: "Prüfen", art: "tabelle", text: "Passt die Vermutung zum Wachstum? Eine andere Kultur wächst pro Tag auf das 64-Fache. Bestimme die Faktoren für 12, 8 und 4 Stunden. Mache dann die Probe: Drei 4-Stunden-Schritte müssen den 12-Stunden-Faktor ergeben, zwei den 8-Stunden-Faktor.",
          kopf: ["Zeitraum", "12 Stunden", "8 Stunden", "4 Stunden"],
          zeilen: [["Potenz", P(64, "1/2"), P(64, "1/3"), P(64, "1/6")], ["Faktor", z(8, "I(64)**R(1,2)"), z(4, "I(64)**R(1,3)"), z(2, "I(64)**R(1,6)")], ["Probe", z(8, "(I(64)**R(1,6))**3"), z(4, "(I(64)**R(1,6))**2"), "–"]],
          hilfe: "8 Stunden sind ein Drittel des Tages: 2 · 2 · 2 = 8 ist zu klein, 3 · 3 · 3 = 27 auch. Was ergibt 4 · 4 · 4? Für die Probe nimmst du den 4-Stunden-Faktor zwei- oder dreimal." },
        { id: "g", phase: "Erkunden", art: "tabelle", text: `Zurück zur Hefe: Wie viel Gramm sind es nach eineinhalb Tagen, also nach t = ${B(3, 2)}? Rechne auf drei Wegen.`,
          kopf: ["Weg", "Rechnung", "Ergebnis in g"],
          zeilen: [["ein ganzer und ein halber Tag", "9 · 3", z(27, "9*3")], ["drei halbe Tage", `${P(`(${W(2, 9)})`, 3)} = ${P(3, 3)}`, z(27, "sqrt(9)**3")], ["Hälfte von drei Tagen: k · k = 9³", `${W(2, P(9, 3))} = ${W(2, 729)}`, z(27, "sqrt(I(9)**3)")]],
          hilfe: "27 · 27 = 729" },
        { id: "h", phase: "Vermuten", art: "text", text: `Wie rechnet man ${P(9, "3/2")}? Formuliere, was der Nenner und was der Zähler im Exponenten bedeutet.`, saetze: ["Der Nenner 2 sagt, …", "Der Zähler 3 sagt, …"], vergleichNach: "i",
          vergleich: `Der Nenner sagt, welche Wurzel man zieht, der Zähler sagt, womit man potenziert. Allgemein gilt für a > 0, eine ganze Zahl m und eine natürliche Zahl n ≥ 2: ${P("a", "m/n")} = ${P(`(${W("n", "a")})`, "m")} = ${W("n", P("a", "m"))}. Meist zieht man zuerst die Wurzel, weil die Zahlen dann klein bleiben.` },
        { id: "i", phase: "Begründen", art: "auswahl", text: `Entscheide, welche Begründung erklärt, warum ${P(`(${W(2, 9)})`, 3)} und ${W(2, P(9, 3))} gleich sind, ohne beide auszurechnen.`,
          optionen: [`Beide Zahlen sind positiv, und beide ergeben quadriert ${P(9, 3)}. Es gibt nur eine solche Zahl.`, "Rechenschritte darf man immer vertauschen, also auch Wurzelziehen und Potenzieren.", "Bei kleinen Zahlen hat es gestimmt, deshalb stimmt es immer und muss auch hier stimmen."],
          rueck: ["", `Nein: ${W(2, "9 + 16")} = 5, aber ${W(2, 9)} + ${W(2, 16)} = 7. Dort darf man nicht vertauschen.`, "Ein Beispiel kann eine Vermutung stützen, aber nicht allgemein begründen."],
          hilfe: `Quadriere beide Zahlen. ${P(`(${W(2, 9)})`, 3)} zum Quadrat sind sechs Faktoren ${W(2, 9)}. Wie viele Neunen sind das?`,
          nach: `Genauso argumentiert man allgemein: ${P(`(${W("n", "a")})`, "m")} und ${W("n", P("a", "m"))} sind für a > 0 positiv. Mit n potenziert ergibt die erste Zahl ein Produkt aus m · n Faktoren ${W("n", "a")}; je n davon ergeben a, zusammen also ${P("a", "m")}. Die zweite ergibt ebenfalls ${P("a", "m")}.` },
        { id: "j", phase: "Übertragen", art: "zahl", text: `Berechne ${P(9, "2,5")}. So viel Gramm sind es nach zweieinhalb Tagen.`, einheit: "g", wert: 243, pruef: "I(9)**R(5,2)",
          fehler: [{ wert: 22.5, text: `${P(9, "2,5")} ist nicht 9 · 2,5.` }, { wert: 84, text: "Für den halben Tag wird mit 3 multipliziert, nicht 3 addiert." }, { wert: 364.5, text: "Der Faktor für einen halben Tag ist 3, nicht 4,5." }],
          hilfe: "Zwei ganze Tage und ein halber Tag: Welche drei Faktoren sind das?" },
        { id: "k", phase: "Übertragen", art: "zahl", text: `Bestimme die Masse einen halben Tag vor Beginn, also ${P(9, "−1/2")}.`, einheit: "g", wert: 1 / 3, loesung: "1/3", pruef: "I(9)**R(-1,2)",
          fehler: [{ wert: -3, text: "Eine Masse ist nie negativ. Was bedeutet ein negativer Exponent?" }, { wert: 3, text: "Das ist die Masse einen halben Tag nach Beginn." }, { wert: -4.5, text: "Eine Masse ist nie negativ. Was bedeutet ein negativer Exponent?" }],
          hilfe: "Einen halben Tag zurück: Durch welchen Faktor wird 1 g geteilt? Gib das Ergebnis als Bruch an." }
      ]
    },
    {
      id: "E3-2", abschnitt: 3, kern: false, titel: "Wo Regeln an Grenzen stoßen", dauer: 20, sozialform: "allein oder zu zweit",
      frage: "Wo gelten Regeln für Potenzen und Wurzeln nicht mehr, und warum?",
      schritte: [
        { id: "a", phase: "Erkunden", art: "tabelle", text: `${B(1, 3)} und ${B(2, 6)} sind gleich. Also sollte auch ${P(8, "1/3")} = ${P(8, "2/6")} sein. Prüfe das.`,
          kopf: ["Rechnung", W(3, 8), P(8, 2), W(6, P(8, 2))], zeilen: [["Ergebnis", z(2, "I(8)**R(1,3)"), z(64, "I(8)**2"), z(2, "(I(8)**2)**R(1,6)")]], hilfe: "Für die letzte Spalte: Welche Zahl muss man sechsmal als Faktor setzen, um 64 zu erhalten?" },
        { id: "b", phase: "Einschätzen", art: "schaetzen", einschaetzung: true, text: "Was meinst du: Klappt das auch mit der Basis −8?", optionen: ["Ja, es kommt beide Male dasselbe heraus", "Nein, es kommt Verschiedenes heraus", "Ich bin noch nicht sicher"] },
        { id: "c", phase: "Prüfen", art: "tabelle", text: "Rechne nach.",
          kopf: ["Rechnung", `Zahl, deren dritte Potenz −8 ist`, P("(−8)", 2), W(6, P("(−8)", 2))], zeilen: [["Ergebnis", z(-2, "-I(8)**R(1,3)"), z(64, "I(-8)**2"), z(2, "((I(-8))**2)**R(1,6)")]], hilfe: "Welche Zahl ergibt dreimal als Faktor −8? Sie muss negativ sein." },
        { id: "d", phase: "Begründen", art: "text", rueckblick: "b", text: `Je nachdem, ob man mit dem Exponenten ${B(1, 3)} oder ${B(2, 6)} rechnet, käme −2 oder 2 heraus. Erläutere, was daraus für die Definition von ${P("a", "m/n")} folgt.`, platz: "Daraus folgt, dass …",
          vergleich: `Der Wert einer Potenz darf nicht davon abhängen, wie man den Bruch im Exponenten schreibt. Bei negativer Basis wäre das so, deshalb lässt man negative Basen nicht zu. Die Basis 0 schließt man aus, weil man bei negativen Exponenten durch 0 teilen müsste. Also verlangt man a > 0.` },
        { id: "e", phase: "Prüfen", art: "gegenbeispiel", text: `Tarek behauptet: „Für alle nichtnegativen Zahlen gilt ${W(2, "a + b")} = ${W(2, "a")} + ${W(2, "b")}.“ Widerlege das mit einem Gegenbeispiel.`, felder: ["a", "b"], beispiel: ["9", "16"],
          pruefe: ([a, b]) => a < 0 || b < 0 ? { ok: false, text: "a und b sollen nicht negativ sein." } : a === 0 || b === 0 ? { ok: false, text: "Für diese Zahlen stimmt die Gleichung. Probiere zwei Zahlen, die beide nicht 0 sind." } : { ok: true, text: `Gegenbeispiel gefunden. Ein einziges genügt.` },
          hilfe: "Wähle Quadratzahlen, deren Summe wieder eine Quadratzahl ist, dann kannst du im Kopf rechnen." },
        { id: "f", phase: "Erkunden", art: "gegenbeispiel", text: "Gibt es Zahlen, für die Tareks Gleichung doch stimmt? Finde ein Beispiel.", felder: ["a", "b"], beispiel: ["0", "4"],
          pruefe: ([a, b]) => a < 0 || b < 0 ? { ok: false, text: "a und b sollen nicht negativ sein." } : a === 0 || b === 0 ? { ok: true, text: "Ja, hier stimmt die Gleichung." } : { ok: false, text: "Hier stimmt sie nicht. Welche besondere Zahl ändert eine Summe nicht?" }, hilfe: "Welche Zahl verändert eine Summe nicht?" },
        { id: "g", phase: "Begründen", art: "auswahl", text: `Entscheide, welche Überlegung zeigt, wann ${W(2, "a + b")} = ${W(2, "a")} + ${W(2, "b")} gilt (a, b ≥ 0).`,
          optionen: [`Beide Seiten sind nicht negativ, also darf man die Quadrate vergleichen: a + b und a + 2 · ${W(2, "a")} · ${W(2, "b")} + b. Sie sind nur gleich, wenn a = 0 oder b = 0 ist.`, "Beide Seiten sind nicht negativ, also darf man die Quadrate vergleichen: Auf beiden Seiten entsteht a + b. Die Gleichung gilt deshalb immer.", "Wurzeln aus Quadratzahlen gehen glatt auf. Die Gleichung gilt deshalb genau dann, wenn a und b Quadratzahlen sind."],
          rueck: ["", "Denk an die binomischen Formeln: Welches Glied fehlt?", "9 und 16 sind Quadratzahlen. Stimmt die Gleichung dort?"], hilfe: "Welche binomische Formel brauchst du?" },
        { id: "h", phase: "Übertragen", art: "zahl", text: `Berechne, um wie viel ${W(2, 36)} + ${W(2, 64)} größer ist als ${W(2, "36 + 64")}.`, wert: 4, pruef: "sqrt(36)+sqrt(64)-sqrt(36+64)", hilfe: "Berechne beide Terme einzeln." }
      ]
    },
    // ───────────── Abschnitt 4 ─────────────
    {
      id: "E4-1", abschnitt: 4, kern: true, titel: "Karten sortieren", dauer: 40, sozialform: "zu zweit",
      frage: "Welche Regeln gelten beim Rechnen mit Potenzen, und welche nicht?",
      schritte: [
        { id: "a", phase: "Erkunden", art: "zuordnung", text: "Rechne aus und finde zu jeder Karte die Potenz mit demselben Wert. Ihr braucht keinen Taschenrechner: 2⁴ = 16, 2⁵ = 32, 2⁶ = 64, 2⁷ = 128, 2¹² = 4096, 3³ = 27, 6³ = 216. Manche Potenzen passen zu mehreren Karten, andere zu keiner.",
          optionen: ["2⁴", "2⁵", "2⁶", "2⁷", "2¹²", "3³", "10³", "10⁶"], optionenPruef: ["I(2)**4", "I(2)**5", "I(2)**6", "I(2)**7", "I(2)**12", "I(3)**3", "I(10)**3", "I(10)**6"],
          karten: [{ text: `${P(2, 3)} · ${P(2, 4)}`, richtig: 3, pruef: "I(2)**3*I(2)**4" }, { text: `${P(2, 7)} : ${P(2, 3)}`, richtig: 0, pruef: "I(2)**7/I(2)**3" }, { text: P(`(${P(2, 3)})`, 2), richtig: 2, pruef: "(I(2)**3)**2" }, { text: `${P(2, 3)} · ${P(5, 3)}`, richtig: 6, pruef: "I(2)**3*I(5)**3" }, { text: `${P(6, 3)} : ${P(2, 3)}`, richtig: 5, pruef: "I(6)**3/I(2)**3" }, { text: `3 · ${P(3, 2)}`, richtig: 5, pruef: "I(3)*I(3)**2" }, { text: P(`(${P(10, 2)})`, 3), richtig: 7, pruef: "(I(10)**2)**3" }],
          hilfe: "Rechne zuerst die einzelnen Potenzen aus, z. B. 8 · 16." },
        { id: "b", phase: "Vermuten", art: "text", text: "Vergleiche Basen und Exponenten vorher und nachher. Formuliere drei Vermutungen.",
          saetze: ["Gleiche Basis: Beim Multiplizieren (Dividieren) werden die Exponenten …", "Gleicher Exponent: Beim Multiplizieren (Dividieren) werden die Basen …, der Exponent …", "Potenz einer Potenz: Die Exponenten werden …"], vergleichNach: "d",
          vergleich: "Gleiche Basis: Beim Multiplizieren werden die Exponenten addiert, beim Dividieren subtrahiert, die Basis bleibt. Gleicher Exponent: Beim Multiplizieren (Dividieren) werden die Basen multipliziert (dividiert), der Exponent bleibt. Potenz einer Potenz: Die Exponenten werden multipliziert, die Basis bleibt." },
        { id: "c", phase: "Prüfen", art: "gegenbeispiel", text: `Prüfe deine Vermutungen an eigenen Zahlen. Wähle eine Basis a von 2 bis 5 und zwei verschiedene Exponenten m und n von 1 bis 4. Berechne ${P("a", "m")} · ${P("a", "n")} und ${P(`(${P("a", "m")})`, "n")} erst selbst im Heft; danach vergleicht die App.`, felder: ["a", "m", "n"], beispiel: ["5", "1", "2"],
          pruefe: ([a, m, n]) => ![a, m, n].every(Number.isInteger) || a < 2 || a > 5 || m < 1 || n < 1 || m > 4 || n > 4 ? { ok: false, text: "a: ganze Zahl von 2 bis 5; m und n: ganze Zahlen von 1 bis 4." }
            : m === n ? { ok: false, text: "Wähle zwei verschiedene Exponenten." }
            : { ok: true, text: `${A.zf(a ** m)} · ${A.zf(a ** n)} = ${A.zf(a ** (m + n))}, das ist ${P(a, m + n)}. Und ${P(`(${P(a, m)})`, n)} = ${A.zf(a ** (m * n))}, das ist ${P(a, m * n)}. Passt das zu deinen Vermutungen?` },
          hilfe: "Nimm kleine Zahlen, z. B. eine Basis, die noch auf keiner Karte stand." },
        { id: "d", phase: "Prüfen", art: "tabelle", text: "Gelten die Regeln auch mit negativen und gebrochenen Exponenten? Berechne beide Seiten.",
          kopf: ["Term", "Wert", "mit der Regel", "Wert"],
          zeilen: [[`${P(2, 5)} · ${P(2, -2)}`, z(8, "I(2)**5*I(2)**-2"), P(2, "5 + (−2)"), z(8, "I(2)**3")], [P(`(${P(2, -1)})`, 3), z(1 / 8, "(I(2)**-1)**3", "1/8"), P(2, "(−1) · 3"), z(1 / 8, "I(2)**-3", "1/8")],
            [`${P(9, "1/2")} · ${P(9, "1/2")}`, z(9, "I(9)**R(1,2)*I(9)**R(1,2)"), P(9, "1/2 + 1/2"), z(9, "I(9)**1")], [P(`(${P(64, "1/2")})`, "1/3"), z(2, "(I(64)**R(1,2))**R(1,3)"), P(64, "1/2 · 1/3"), z(2, "I(64)**R(1,6)")]],
          nach: `Das ist kein Zufall: ${P("a", 0)}, ${P("a", "−n")} und ${P("a", "1/n")} wurden gerade so festgelegt, dass diese Regeln weiter gelten. Probe: Was müsste ${P("a", 3)} : ${P("a", 5)} nach der Regel sein, und was ergibt sich durch Kürzen?`,
          hilfe: `${P(2, -2)} = ${B(1, 4)}, und 32 · ${B(1, 4)} = 32 : 4. Außerdem ist ${P(`(${B(1, 2)})`, 3)} = ${B(1, 2)} · ${B(1, 2)} · ${B(1, 2)}.` },
        { id: "e", phase: "Begründen", art: "zuordnung", ordnen: true, text: `Warum gilt ${P("a", "m")} · ${P("a", "n")} = ${P("a", "m + n")} für natürliche Zahlen m und n? Ordne die Sätze zu einer Begründung.`,
          karten: [{ text: `${P("a", "m")} ist ein Produkt aus m Faktoren a, ${P("a", "n")} ein Produkt aus n Faktoren a.` }, { text: "Im Produkt stehen deshalb erst m und dann noch einmal n Faktoren a." }, { text: "Zusammen sind das m + n Faktoren a." }, { text: `Das schreibt man kurz als ${P("a", "m + n")}.` }], hilfe: "Beginne mit der Bedeutung der Potenzen." },
        { id: "f", phase: "Begründen", art: "text", text: `Begründe ebenso für natürliche Exponenten ${P(`(${P("a", "m")})`, "n")} = ${P("a", "m · n")} oder ${P("a", "n")} · ${P("b", "n")} = ${P("(a · b)", "n")}. Wähle eine der beiden Regeln.`, platz: "(a hoch m) hoch n bedeutet … / a hoch n · b hoch n bedeutet …",
          vergleich: `${P(`(${P("a", "m")})`, "n")} ist ein Produkt aus n Faktoren ${P("a", "m")}, und jeder davon besteht aus m Faktoren a. Das sind m · n Faktoren a. – In ${P("a", "n")} · ${P("b", "n")} stehen n Faktoren a und n Faktoren b. Man darf umordnen und je ein a mit einem b zu a · b zusammenfassen: n Faktoren a · b.` },
        { id: "g", phase: "Beurteilen", art: "auswahl", text: `Ben rechnet ${P(3, 2)} · ${P(3, 2)} = ${P(3, 4)}. Aylin rechnet ${P(3, 2)} · ${P(3, 2)} = ${P(9, 2)}. Entscheide, wer recht hat.`,
          optionen: ["Beide: Ben nutzt die gleiche Basis, Aylin den gleichen Exponenten. Beides ergibt 81.", "Nur Ben: Bei gleicher Basis muss man die Exponenten addieren.", "Nur Aylin: Bei gleichem Exponenten muss man die Basen multiplizieren."],
          rueck: ["", "Rechne auch Aylins Ergebnis aus.", "Rechne auch Bens Ergebnis aus."], hilfe: "Rechne beide Ergebnisse aus." },
        { id: "h", phase: "Prüfen", art: "gegenbeispiel", text: `Olga vermutet: „Für alle natürlichen Zahlen m und n (ab 1) gilt ${P(2, "m")} + ${P(2, "n")} = ${P(2, "m + n")}.“ Widerlege das mit einem Gegenbeispiel.`, felder: ["m", "n"], beispiel: ["2", "3"],
          pruefe: ([m, n]) => !ganz(m) || !ganz(n) || m > KLEIN || n > KLEIN ? { ok: false, text: "Wähle natürliche Zahlen von 1 bis 20." } : 2 ** m + 2 ** n === 2 ** (m + n) ? { ok: false, text: "Hier stimmt die Gleichung tatsächlich. Findest du Zahlen, für die sie nicht stimmt?" } : { ok: true, text: `Gegenbeispiel: ${2 ** m} + ${2 ** n} = ${2 ** m + 2 ** n}, aber 2 hoch ${m + n} ist ${2 ** (m + n)}.` },
          hilfe: "Setze zwei verschiedene kleine Zahlen ein und rechne beide Seiten aus." },
        { id: "i", phase: "Erkunden", art: "gegenbeispiel", text: "Es gibt genau ein Paar natürlicher Zahlen m und n (ab 1), für das Olgas Gleichung stimmt. Finde es.", felder: ["m", "n"], beispiel: ["1", "1"],
          pruefe: ([m, n]) => !ganz(m) || !ganz(n) || m > KLEIN || n > KLEIN ? { ok: false, text: "Wähle natürliche Zahlen von 1 bis 20." } : 2 ** m + 2 ** n === 2 ** (m + n) ? { ok: true, text: "Ja: 2 + 2 = 4." } : { ok: false, text: "Hier stimmt sie nicht. Probiere noch kleinere Zahlen." }, hilfe: "Probiere der Reihe nach: erst m = 1 mit n = 1, 2, 3, dann m = 2.", nach: "Für Schnelle: Warum gibt es kein zweites Paar? Forme die Gleichung um zu (2ᵐ − 1) · (2ⁿ − 1) = 1." },
        { id: "j", phase: "Begründen", art: "auswahl", text: "Entscheide, was man aus den letzten beiden Schritten lernen kann.",
          optionen: ["Ein passendes Beispiel beweist keine Regel, aber ein einziges Gegenbeispiel widerlegt sie (zeigt, dass sie falsch ist).", "Olgas Regel ist richtig, weil ein passendes Beispiel genügt, um eine Regel zu zeigen.", "Olgas Regel ist falsch, weil man Potenzen grundsätzlich nicht addieren darf."],
          rueck: ["", "Olga sagt „für alle“. Reicht dafür ein Beispiel?", `Addieren kann man sie: ${P(2, 2)} + ${P(2, 3)} = 4 + 8 = 12. Es gibt nur keine allgemeine Regel dafür.`], hilfe: "Olga sagt „für alle“." },
        { id: "k", phase: "Übertragen", art: "tabelle", text: `Dieselbe Zahl lässt sich auf verschiedene Arten als Potenz schreiben. Ergänze die Exponenten zu ${P(4, 6)}.`,
          kopf: ["Basis", "4", "2", "16", "64"], zeilen: [["Exponent", "6", z(12, "log(I(4)**6,2)"), z(3, "log(I(4)**6,16)"), z(2, "log(I(4)**6,64)")]],
          hilfe: `4 = ${P(2, 2)}. Ersetze die 4 und nutze die Regel für die Potenz einer Potenz. Für 16 = 4 · 4 kannst du die sechs Vieren in Zweiergruppen ordnen, für 64 in Dreiergruppen.` }
      ]
    },
    {
      id: "E4-2", abschnitt: 4, kern: false, titel: "Einerstellen-Detektive", dauer: 25, sozialform: "allein oder zu zweit",
      frage: "Wie findet man die letzte Ziffer riesiger Potenzen ohne Taschenrechner?",
      schritte: [
        { id: "a", phase: "Erkunden", art: "tabelle", text: "Bestimme die Einerstellen. Du brauchst immer nur die Einerstelle weiterzurechnen, z. B. 7 · 9 = 63, also endet 7³ auf 3.",
          kopf: ["Potenz", ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => P(7, n))], zeilen: [["Einerstelle", "7", "9", "3", z(1, "I(7)**4 % 10"), z(7, "I(7)**5 % 10"), z(9, "I(7)**6 % 10"), z(3, "I(7)**7 % 10"), z(1, "I(7)**8 % 10")]], hilfe: "Multipliziere die Einerstelle links daneben mit 7 und nimm nur die letzte Ziffer." },
        { id: "b", phase: "Vermuten", art: "text", text: "Beschreibe das Muster. Wie kannst du daraus die Einerstelle von 7 hoch 50 vorhersagen?", platz: "Mir fällt auf …",
          vergleich: "Die Einerstellen 7, 9, 3, 1 wiederholen sich alle vier Exponenten. Entscheidend ist der Rest, den der Exponent beim Teilen durch 4 lässt: Rest 1 gehört zu 7, Rest 2 zu 9, Rest 3 zu 3 und Rest 0 zu 1." },
        { id: "c", phase: "Übertragen", art: "zahl", text: `Bestimme die Einerstelle von ${P(7, 50)}.`, wert: 9, pruef: "I(7)**50 % 10", fehler: [{ wert: 7, text: "Welchen Rest lässt 50 beim Teilen durch 4?" }, { wert: 1, text: "Das wäre richtig, wenn 50 durch 4 teilbar wäre." }, { wert: 3, text: "Welchen Rest lässt 50 beim Teilen durch 4?" }], hilfe: "50 = 4 · 12 + 2" },
        { id: "d", phase: "Begründen", art: "zuordnung", ordnen: true, text: "Warum ist das so? Ordne die Schritte zu einer Begründung mit den Potenzgesetzen.",
          karten: [{ text: `${P(7, 50)} = ${P(7, 48)} · ${P(7, 2)} (gleiche Basis)` }, { text: `Dabei ist ${P(7, 48)} = ${P(`(${P(7, 4)})`, 12)} (Potenz einer Potenz).` }, { text: `Weil ${P(7, 4)} = 2401 auf 1 endet, endet auch ${P(`(${P(7, 4)})`, 12)} auf 1.` }, { text: `Deshalb hat ${P(7, 50)} dieselbe Einerstelle wie ${P(7, 2)} = 49.` }], hilfe: "Zuerst wird der Exponent 50 zerlegt." },
        { id: "e", phase: "Erkunden", art: "zuordnung", text: "Untersuche andere Basen: Nach wie vielen Schritten wiederholen sich die Einerstellen zum ersten Mal?", optionen: ["1", "2", "4"],
          karten: [{ text: "Basis 4", richtig: 1 }, { text: "Basis 5", richtig: 0 }, { text: "Basis 8", richtig: 2 }, { text: "Basis 9", richtig: 1 }], hilfe: "Schreibe die Einerstellen der ersten Potenzen auf. Basis 4: 4, 6, 4, …" },
        { id: "f", phase: "Übertragen", art: "zahl", text: `Bestimme die Einerstelle von ${P(8, 2027)}.`, wert: 2, pruef: "I(8)**2027 % 10", hilfe: "Die Einerstellen von 8, 8², 8³, 8⁴ sind 8, 4, 2, 6. Welchen Rest lässt 2027 beim Teilen durch 4?" },
        { id: "g", phase: "Übertragen", art: "text", text: "Forsche weiter: Untersuche die letzten beiden Ziffern von Potenzen, z. B. mit der Basis 25 oder 76. Beschreibe, was dir auffällt.", platz: "Mir fällt auf …",
          vergleich: "Die Potenzen von 25 enden alle auf 25, denn 25 · 25 = 625. Die Potenzen von 76 enden alle auf 76, denn 76 · 76 = 5776. Auch bei jeder anderen Basis wiederholen sich die Endungen irgendwann, denn es gibt nur 100 Möglichkeiten: bei 7 zum Beispiel alle vier Schritte 07, 49, 43, 01." }
      ]
    },
    {
      id: "E4-3", abschnitt: 4, kern: false, titel: "Immer, manchmal, nie?", dauer: 25, sozialform: "mit Lernpartnerin oder Lernpartner",
      frage: "Welche Behauptungen über Potenzen stimmen immer, manchmal oder nie?",
      hinweis: "Entscheidet zuerst allein und notiert im Heft Beispiel, Gegenbeispiel oder Begründung. Erklärt euch dann gegenseitig eure Gründe und tippt danach die gemeinsame Antwort ein. „Manchmal“ braucht ein passendes Beispiel und ein Gegenbeispiel.",
      schritte: [
        ["Eine Potenz mit negativem Exponenten (Basis ≠ 0) ist negativ.", 1, `Manchmal: ${P("(−2)", -3)} = −${B(1, 8)} ist negativ, ${P(2, -3)} = ${B(1, 8)} ist positiv. Das Vorzeichen hängt nicht daran, dass der Exponent negativ ist.`],
        ["Verdoppelt man den Exponenten einer Potenz, verdoppelt sich ihr Wert.", 1, `Manchmal: Von ${P(2, 1)} = 2 zu ${P(2, 2)} = 4 stimmt es, von ${P(2, 2)} = 4 zu ${P(2, 4)} = 16 nicht.`],
        [`Für a > 0 und eine natürliche Zahl n gilt: ${P("a", "n")} · ${P("a", "−n")} = 1.`, 0, `Immer: ${P("a", "−n")} ist der Kehrwert von ${P("a", "n")}. Mit dem Potenzgesetz für gleiche Basen folgt es auch: ${P("a", "n + (−n)")} = ${P("a", 0)} = 1.`],
        ["Schreibt man eine Zahl mit genau sieben Ziffern vor dem Komma (die erste ist nicht 0) ohne Runden mit Vorfaktor von 1 bis unter 10, so ist der Exponent 7.", 2, `Nie: Das Komma wandert nur um sechs Stellen, der Exponent ist 6.`],
        ["Die Quadratwurzel aus einer positiven Zahl ist kleiner als die Zahl selbst.", 1, `Manchmal: ${W(2, 9)} = 3 < 9, aber ${W(2, "0,25")} = 0,5 > 0,25. Für Zahlen zwischen 0 und 1 ist die Wurzel größer, bei 1 sind beide gleich.`],
        [`Für a > 0 und b > 0 gilt ${P("a", 3)} + ${P("b", 3)} = ${P("(a + b)", 3)}.`, 2, `Nie: Ein Würfel mit der Kantenlänge a + b enthält die Würfel mit den Kanten a und b und noch weitere Teile. Für positive Zahlen ist ${P("(a + b)", 3)} deshalb immer größer.`],
        [`Für a > 0 und alle ganzen Zahlen m und n gilt ${P(`(${P("a", "m")})`, "n")} = ${P(`(${P("a", "n")})`, "m")}.`, 0, `Immer: Nach dem Gesetz für die Potenz einer Potenz steht auf beiden Seiten ${P("a", "m · n")}.`]
      ].map(([text, richtig, nach], i) => ({ id: "abcdefgh"[i], phase: "Beurteilen", art: "auswahl", fest: true, grund: true, richtig, text: `„${text}“`, optionen: ["immer", "manchmal", "nie"], nach,
          rueck: [["", "Welches Gegenbeispiel habt ihr? Rechnet es nach.", "Sucht ein passendes Beispiel. Findet ihr eines?"], ["Sucht ein Gegenbeispiel.", "", "Sucht ein passendes Beispiel."], ["Sucht ein Gegenbeispiel.", "Welches passende Beispiel habt ihr? Rechnet es nach.", ""]][richtig],
        hilfe: ["Probiere eine positive und eine negative Basis.", "Probiere die Basis 2 mit kleinen Exponenten.", "Was ist der Kehrwert?", "Probiere 1 000 000. Wie viele Ziffern hat die Zahl?", "Probiere auch eine Zahl zwischen 0 und 1.", "Probiere a = b = 1 und denke an das Volumen von Würfeln.", "Welches Potenzgesetz passt?"][i] }))
        .concat([{ id: "h", phase: "Beurteilen", art: "text", text: "Erfinde selbst eine Behauptung über Potenzen für deine Lernpartnerin oder deinen Lernpartner und notiere dazu, ob sie immer, manchmal oder nie stimmt.", platz: "Behauptung: …", offen: true, vergleich: "Prüft gemeinsam: Gibt es ein passendes Beispiel? Gibt es ein Gegenbeispiel? Lässt sich „immer“ oder „nie“ begründen?" }])
    }
  ];

  const daten = { ERKUNDUNGEN };
  Object.assign(typeof window !== "undefined" ? window : globalThis, daten);
  if (typeof module !== "undefined") module.exports = daten;
})();
