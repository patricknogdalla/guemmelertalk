// Auftakt der Startseite: Der Bär druckt die Seite.
// Der Bär rollt gross auf das leere Papier, darunter tippt sich GÜMMELER TALK. Dann tritt er an und zieht den Druck hinter sich her:
// zuerst der Druckgang in Lime, dann die fertige Seite. Am Schluss kommt er klein von links zurück und stellt sich ins Logo.
// Der Bär fährt gerade: beide Räder senkrecht, gleich hoch, auf einer waagrechten Linie. Das Logo selbst ist schräg gezeichnet, erst beim Ausrollen neigt er sich hinein.
// Läuft einmal pro Besuch, rund 3,3 Sekunden, Antippen oder Scrollen überspringt ihn. Zum Anschauen jederzeit: ?auftakt
// Kein Auftakt bei: Sprungmarke in der Adresse, Wechsel von einer anderen Seite der Webseite, «Bewegung reduzieren», Datensparmodus, sehr langsamem Netz.
import { WORT } from './zeichen.mjs';

// Der Schriftzug ist ein einziger Pfad. ANZAHL sagt, wie viele Teile zu jedem Buchstaben gehören (das Ü hat drei, R und A haben ein Loch).
const ANZAHL = [1, 3, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1];
const teile = WORT.match(/ d="([^"]+)"/)[1].split(/(?=M)/);
const buchstaben = ANZAHL.map((n) => teile.splice(0, n).join(''));

// Muss im Kopf vor der Schrift stehen: Ein Skript nach einer Gestaltungsdatei wartet auf sie, und der Bär käme im Handynetz zu spät.
export const auftaktKopf = `<style>
.auftakt::before{content:'';position:fixed;inset:0;z-index:99;background:#efeadd;animation:auftakt-weg 0s 5s forwards}@keyframes auftakt-weg{to{visibility:hidden}}
#auftakt{position:fixed;inset:0;z-index:100;width:100%;height:100%}#auftakt-platte{position:fixed;inset:0;z-index:98;background:#c9f31d;mix-blend-mode:lighten;pointer-events:none;clip-path:inset(50%)}
#auftakt-klein{position:fixed;z-index:97;pointer-events:none}.auftakt-baer .marke-oben img{visibility:hidden}.auftakt .fahrer img,.auftakt .film img{display:none}
</style>
<script>
(() => {
  let gesehen = true;
  try { gesehen = sessionStorage.auftakt; sessionStorage.auftakt = 1; } catch {}
  const intern = document.referrer.startsWith(location.origin + '/');
  if (/[?&]auftakt\\b/.test(location.search) || !(gesehen || intern || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData || navigator.connection?.downlink < 2)) {
    document.documentElement.classList.add('auftakt');
    // Der Bär lädt zuerst, sonst kommt er im Handynetz zu spät und der Auftakt fällt aus. Die Bilder darunter warten so lange (display:none oben und loading="lazy").
    const baer = window.auftaktBaer = new Image(); baer.fetchPriority = 'high'; baer.src = 'bilder/auftakt-baer-gerade.webp';
    setTimeout(() => document.documentElement.classList.remove('auftakt'), 5000);
  } else for (const n of ['aldo', 'micha', 'patrick']) new Image().src = 'bilder/druck-' + n + '.webp';
})();
</script>
`;

export const auftaktKoerper = `<script>
(() => {
  const wurzel = document.documentElement;
  if (!wurzel.classList.contains('auftakt')) return;
  const PAPIER = '#efeadd', TINTE = '#11120c', LIME = '#c9f31d';
  // Eine Zelle der Bilderreihe und darin der Punkt, wo das Vorderrad aufsetzt
  const BW = 758, BH = 582, RAD = [637, 559];
  // Sekunden: Bär rollt herein, Tippen (Beginn und Abstand der Anschläge), Antritt und Druck, kleiner Bär fährt ins Logo, Schluss
  const REIN = .65, TIPP = .55, ANSCHLAG = .062, DRUCK = [1.5, 2.6], HEIM = [2.5, 3.2], NEIGT = 2.75, ENDE = 3.32;
  // Lage des kleinen Bären in seiner Zeichenfläche (perspektivische Abbildung a b c, d e f, g h): gerade auf der Strasse und so wie im Logo gezeichnet.
  // Die Fläche ist links um 40 breiter als das Logo.
  const GERADE = [.2717, 0, 24.7188, 0, .2717, 31.25, 0, 0], LOGO = [.1281, -.0062, 59.6497, -.031, .2245, 26.8958, -.0004766, .0000557];
  const neu = (art, id) => { const e = document.createElement(art); e.id = id; e.setAttribute('aria-hidden', 'true'); return e; };
  const leinwand = neu('canvas', 'auftakt'), platte = neu('div', 'auftakt-platte'), klein = neu('canvas', 'auftakt-klein'), baer = window.auftaktBaer;
  klein.width = 260; klein.height = 194; klein.style.visibility = 'hidden';
  document.body.prepend(leinwand, platte, klein);
  const g = leinwand.getContext('2d'), kg = klein.getContext('2d'), buchstaben = ${JSON.stringify(buchstaben)}.map((d) => new Path2D(d));
  const klemme = (x) => Math.min(1, Math.max(0, x)), teil = (t, a, b) => klemme((t - a) / (b - a)), misch = (a, b, k) => a + (b - a) * k, weich = (k) => k * k * (3 - 2 * k), aus = (k) => 1 - (1 - k) ** 3;
  // Rechte Kante jedes Buchstabens, dort steht die Schreibmarke. Mitte und Breite des Schriftzugs im eigenen Mass.
  const KANTEN = [23.5, 35.8, 53.3, 71, 83.3, 94.9, 106.4, 119.5, 51.3, 64.5, 75.7, 90.5], MITTE = [66.1, 133.2], BREITE = 106.8;
  // Ausgefranste Kante wie beim Farbwechsel im Intro, v läuft von oben (0) nach unten (1)
  const fransen = (v) => (Math.sin(v * 23 + 1) + Math.sin(v * 57) * .6 + Math.sin(v * 131) * .35) * .007 - v * .03;
  const STUFEN = 48;
  let start = 0, fertig = false, blende = 0, tempo = 0;

  const beenden = () => {
    if (fertig) return;
    fertig = true; cancelAnimationFrame(tempo); wurzel.classList.remove('auftakt', 'auftakt-baer');
    for (const e of [leinwand, platte, klein]) e.remove();
    for (const e of ['pointerdown', 'wheel', 'touchmove', 'keydown']) removeEventListener(e, weiter, true);
  };
  const weiter = () => { blende ||= performance.now(); if (!start) beenden(); };
  for (const e of ['pointerdown', 'wheel', 'touchmove', 'keydown']) addEventListener(e, weiter, { capture: true, passive: true });

  const zeichnen = (jetzt) => {
    tempo = requestAnimationFrame(zeichnen);
    const t = (jetzt - start) / 1000, W = innerWidth, H = leinwand.clientHeight, dichte = Math.min(devicePixelRatio || 1, 2);
    const weg = blende ? 1 - teil(jetzt, blende, blende + 180) : 1;
    if (t > ENDE || weg <= 0) return beenden();
    if (leinwand.width !== Math.round(W * dichte) || leinwand.height !== Math.round(H * dichte)) { leinwand.width = Math.round(W * dichte); leinwand.height = Math.round(H * dichte); }
    leinwand.style.opacity = platte.style.opacity = weg;

    // Aufteilung: Bär über dem Schriftzug, zusammen in der Mitte
    const quer = W > 700, breite = quer ? Math.min(W * .5, H * .95) : W * .86, hoch = breite * .215, gross = quer ? Math.min(W * .5, H * .8) : Math.min(W * 1.02, H * .55), luft = H * .05;
    const oben = (H - gross * .72 - luft - hoch) / 2, strasse = oben + gross * .7, mitte = oben + gross * .72 + luft + hoch / 2, s = breite / BREITE;
    // Zwei Druckkanten laufen von links über die Seite: vorn Lime, dahinter Schwarz
    const d = teil(t, DRUCK[0], DRUCK[1]), lauf = d ** 1.5, band = Math.max(W * .2, 150), schwarz = misch(-band - W * .06, W * 1.06, lauf), lime = schwarz + band, druckt = d < 1;
    g.setTransform(dichte, 0, 0, dichte, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
    leinwand.style.pointerEvents = druckt && !blende ? 'auto' : 'none';

    if (druckt) {
      // 1) Leeres Papier rechts der ersten Druckkante, darauf Passkreuze, Fahrtwind und der getippte Name
      g.save(); g.beginPath(); g.moveTo(W + 9, -9); for (let i = 0; i <= STUFEN; i++) g.lineTo(lime + fransen(i / STUFEN) * W, i / STUFEN * H); g.lineTo(W + 9, H + 9); g.closePath(); g.clip();
      g.fillStyle = PAPIER; g.fillRect(0, 0, W, H);
      g.strokeStyle = TINTE; g.lineWidth = 1.2; g.beginPath();
      for (const x of [28, W - 28]) for (const y of [28, H - 28]) { g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.moveTo(x, y - 11); g.lineTo(x, y + 11); g.moveTo(x + 6, y); g.arc(x, y, 6, 0, 7); }
      g.stroke();
      g.fillStyle = TINTE;
      const da = klemme((t - TIPP) / (12 * ANSCHLAG)) * 12 | 0;
      g.save(); g.translate(W / 2, mitte); g.scale(s, s); g.translate(-MITTE[0], -MITTE[1]);
      for (let i = 0; i < da; i++) g.fill(buchstaben[i]);
      const seit = t - TIPP - 12 * ANSCHLAG;
      if (t > TIPP - .15 && (seit < 0 || seit % .3 < .17)) { g.fillStyle = LIME; g.fillRect(da < 1 ? 12.7 : da === 8 ? 41.9 : KANTEN[da - 1] + 1.6, da >= 8 ? 136.8 : 124, 2.2, 8); }
      g.restore();
      // Fahrtwind als feine Kerben, wie in Linol geschnitten
      g.fillStyle = TINTE;
      for (let i = 0; i < 8; i++) {
        const l = W * (.06 + i * 37 % 11 / 90), x = W + l - ((t * (1.3 + i % 3 * .3 + d * 1.5) + i * .37) % 1.3) * (W + 2 * l) / 1.1, y = strasse - gross * [.03, .63, .3, .1, .47, .2, .55, .38][i];
        g.globalAlpha = teil(t, 0, .25) * (i % 2 ? .55 : .9); g.beginPath(); g.moveTo(x, y - 1.5); g.lineTo(x + l, y); g.lineTo(x, y + 1.5); g.fill();
      }
      g.restore();
      // Farbspritzer vor der Kante
      if (d > 0) { g.fillStyle = LIME; for (let i = 0; i < 26; i++) { const v = (i + .5) / 26, x = lime + fransen(v) * W, l = W * (.012 + i * 29 % 13 / 260), y = v * H; g.beginPath(); g.moveTo(x - 3, y - 2.6); g.lineTo(x + l, y); g.lineTo(x - 3, y + 2.6); g.fill(); } }
    }
    // 2) Zwischen den Kanten ist alles Schwarze erst Lime
    if (druckt && d > 0) {
      const punkte = [];
      for (let i = 0; i <= STUFEN; i++) punkte.push((lime + fransen(i / STUFEN) * W).toFixed(1) + 'px ' + (i / STUFEN * H).toFixed(1) + 'px');
      for (let i = STUFEN; i >= 0; i--) punkte.push((schwarz + fransen(1 - i / STUFEN + .37) * W).toFixed(1) + 'px ' + (i / STUFEN * H).toFixed(1) + 'px');
      platte.style.clipPath = 'polygon(' + punkte.join() + ')';
    } else platte.style.clipPath = 'inset(50%)';

    // 3) Der grosse Bär: rollt herein, holt kurz Schwung und tritt an. Er steht mittig über dem Namen, Bezugspunkt ist das Vorderrad.
    if (d < 1) {
      const steht = W / 2 + gross * .21, px = misch(misch(-gross * .25, steht, aus(teil(t, 0, REIN))), W + gross * .85, d ** 2.1) - Math.sin(teil(t, DRUCK[0] - .22, DRUCK[0] + .24) * Math.PI) * gross * .05;
      const tritte = t / .065 + d * d * 9, zelle = Math.floor(tritte) % 13;
      const mass = gross * .95 / BW;
      g.drawImage(baer, zelle % 5 * BW, Math.floor(zelle / 5) * BH, BW, BH, px - RAD[0] * mass, strasse - RAD[1] * mass, BW * mass, BH * mass);
    }
    // 4) Der kleine Bär kommt von links zurück, rollt aus und steht genau im Logo
    const logo = document.querySelector('.marke-oben img');
    if (logo) {
      const l = logo.getBoundingClientRect(), k = aus(teil(t, HEIM[0], HEIM[1])), rest = Math.max(0, HEIM[1] - t), zelle = 12 - Math.floor(15.4 * (rest < .5 ? rest * rest : rest - .25)) % 13;
      if (rest < .03) wurzel.classList.remove('auftakt-baer');
      klein.style.cssText = 'left:' + (misch(-l.width * 1.1, l.x, k) - l.width * 40 / 220) + 'px;top:' + l.y + 'px;width:' + l.width * 260 / 220 + 'px;height:' + l.height + 'px;opacity:' + Math.min(weg, 1 - teil(t, HEIM[1], ENDE)) + ';visibility:' + (t < HEIM[0] ? 'hidden' : 'visible');
      // Gerade Fahrt, beim Ausrollen geht GERADE über in LOGO, dann blendet er auf das echte Logo über. Die Perspektive entsteht aus schmalen Streifen.
      const n = weich(teil(t, NEIGT, HEIM[1])), [a, b, c, d, e, f, p, q] = GERADE.map((x, i) => misch(x, LOGO[i], n)), S = n ? BW / 120 : BW;
      const ort = (x, y) => { const w = p * x + q * y + 1; return [(a * x + b * y + c) / w, (d * x + e * y + f) / w]; };
      kg.setTransform(1, 0, 0, 1, 0, 0); kg.clearRect(0, 0, 260, 194);
      for (let x = 0; x < BW - 1; x += S) {
        const [x0, y0] = ort(x, 0), [x1, y1] = ort(x, BH), [xm, ym] = ort(x, BH / 2), [x2, y2] = ort(x + S, BH / 2), u = Math.min(S + 6, BW - x);
        kg.setTransform((x2 - xm) / S, (y2 - ym) / S, (x1 - x0) / BH, (y1 - y0) / BH, x0, y0);
        kg.drawImage(baer, zelle % 5 * BW + x, Math.floor(zelle / 5) * BH, u, BH, 0, 0, u, BH);
      }
    }
  };

  // Los geht es, sobald die Seite gelesen und der Bär bereit ist. Kommt er nicht rechtzeitig, zeigt sich die Seite sofort.
  const los = () => { if (start || fertig) return; requestAnimationFrame((jetzt) => { if (fertig) return; start = jetzt; wurzel.classList.add('auftakt-baer'); zeichnen(jetzt); wurzel.classList.remove('auftakt'); }); };
  const gelesen = new Promise((r) => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', r, { once: true }); else r(); });
  Promise.all([baer.decode(), gelesen]).then(los, beenden);
  setTimeout(() => { if (!start) { beenden(); baer.removeAttribute('src'); } }, 1200);
})();
</script>`;
