// Macht aus der Folgenbeschreibung im Podcast-Feed sauberen Text für die Folgenseite:
// ohne Emojis, Rabattcodes, Partnerblöcke und «Abonniert uns». Kapitelzeiten werden erkannt.
import { klartext } from './folgen.mjs';

const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u20E3\uFE0F\u200D\u{E0020}-\u{E007F}]/gu;
const PUNKT = /^(?:\d\uFE0F?\u20E3|[•·▪◦‣✓✔]|[-–]\s|[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}])/u;
const ohneEmoji = (t) => t.replace(/\d\uFE0F?\u20E3/g, '').replace(EMOJI, '').replace(/^[\s•·▪◦‣✓✔–-]+/, '').replace(/\s+/g, ' ').replace(/ ([,.!?:;])(?=\s|$)/g, '$1').trim();

const WERBUNG = [
  /\bcodes?\b|rabatt|gümmeler\s?(10|15|20)\b|prozent auf|gutschein|gewinnspiel|verlos/i,
  /abonnier|\bbewert(e|et|ung|ungen)\b|5[- ]sterne?n?\b|folgt? (uns|dem|gümmeler)|folge (uns|unserem)|lasst? (uns )?(ein|eine) (like|bewertung|abo)|kommentar|teilt sie|werde teil|teil des gümmeler talk werden/i,
  /schreibt? (es )?uns|schickt? uns|per (dm|e-?mail)|sag(t)? uns|@guemmelertalk|hallo@|instagram|whatsapp|strava\.com|newsletter|sprachnachricht (an|schicken)/i,
  /partner werden|partner(schaft)?(en)? (gesucht|und kooperation)|deine marke|kooperationen|sponsor(ed|ing) by|präsentiert von|unterstützt von|unsere[mnr]? (starken )?partner|partner (der|dieser) (folge|episode)|partner von gümmeler|gümmeler talk partner|nutrition-partner|ernährungspartner|offizieller .*partner/i,
  /t-?\s?shirt|bestellung|chf \d|onlineshop|online-shop:|jetzt (rein|an)hören|hör(t)? (jetzt )?rein|reinhören|viel spass (mit|bei)|viu spass|wir sagen danke|\blike\b da/i,
  /powered by|hauptunterstützer|supporter dieser|food-(supporter|partner)|dein partner für|unser partner|partner der heutigen|neu join|join – training|teste join|trainingsplänen von join|join cycling x|klare sicht auf und neben|optic 2000 murten ag\s*–|steigere deine performance|besser sehen, besser fahren/i,
  /(lust auf|offen für|ob|freuen uns auf|für) .{0,25}(partnerschaft|kooperation)|als brand|anmeld(en|ung)|meet & greet|ort: |jetzt (shoppen|testen|sichern)|powerplay-code|dm an|link in/i,
  /vegane schweizer sportnahrung|trainiere smarter|stylische velokorb|dr cycling podcast uf mundart|jeden donnerstag eine neue folge|kostenlos (testen|registrieren)|kreditkarten|spezialpreis|unser optic|fuel (your|für)|trainingsapp join/i,
  /meld(e|et) (dich|euch) (bei|über)|startplatz|per zufall|treuen partner|einfach .{0,20} suchen|interesse an einer koop|helft ihr uns|(folge|video|videopodcast)( jetzt)? auf spotify|deine meinung wissen|glocke|neue folge anhören|nachmeldung|event-?tipp|markiere deine|deine story/i,
  /#\S+(\s+#\S+)+|(^|\s)@\w|\S+@\S+\.\w+|https?:|www\.|\b[\w-]+\.(ch|com|cc|net|de)\b/i,
];
const PARTNER = /^(neu:? )?(super ?)?(optic ?2000|peak ?punk|join\b|velokiste|shimano schweiz|fuchs[- ]movesa|fuchs movesa)/i;
const PARTNERKOPF = /^(unsere |die |gümmeler talk )?(starken )?partner\b.{0,30}$/i;
const ZEIT = /^[([]?((?:\d{1,2}:)?\d{1,2}:\d{2})[)\]]?\s*[-–—:|]?\s*(.+)$/;
const norm = (t) => t.toLowerCase().replace(/[^\p{L}\d]/gu, '');
const sekunden = (t) => t.split(':').reduce((a, b) => a * 60 + Number(b), 0);

export function textLesen(roh = '', titel = '') {
  const html = klartext(roh).replace(/\r?\n/g, ' ').replace(/<li[^>]*>/gi, '\n• ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|ul|ol|li|h\d)>/gi, '\n\n').replace(/<[^>]+>/g, '');
  const text = klartext(html).normalize('NFKC').replace(/\u00a0/g, ' ');
  const absaetze = text.split(/\n[ \t]*\n+/).map((a) => a.split('\n')
    // «✅ Eins✅ Zwei» ohne Umbruch dazwischen
    .flatMap((z) => (z.match(/\S(?=(?:\p{Extended_Pictographic}|•)\uFE0F?\s*\S)/gu) || []).length > 1 ? z.split(/(?<=[^\s\p{Extended_Pictographic}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}])(?=(?:\p{Extended_Pictographic}|•))/u) : [z])
    .map((z) => z.trim()).filter(Boolean)).filter((a) => a.length);
  // Geht es in der Folge um einen Partner, bleibt sein Name stehen.
  const fremd = (t) => { const m = t.match(PARTNER)?.[3]; return m && !norm(titel).includes(norm(m)); };
  const kapitel = [], teile = [];
  for (const a of absaetze) {
    const erste = ohneEmoji(a[0]);
    if (PARTNERKOPF.test(erste) || fremd(erste)) continue;
    for (const [i, z] of a.entries()) {
      const sauber = ohneEmoji(z), k = sauber.match(ZEIT);
      if (k) { if (teile.at(-1)?.art === 'titel') teile.pop(); kapitel.push({ zeit: k[1], ab: sekunden(k[1]), text: k[2] }); continue; }
      if (!/\p{L}{2}/u.test(sauber) || WERBUNG.some((w) => w.test(sauber)) || fremd(sauber)) continue;
      if (norm(sauber) === norm(titel)) continue;
      const lang = sauber.length, gross = sauber.replace(/[^\p{L}]/gu, '');
      const art = lang < 90 && (/:$/.test(sauber) || (!i && PUNKT.test(z) && a[1] && !PUNKT.test(a[1]) && !ZEIT.test(ohneEmoji(a[1]))) || (gross.length > 5 && gross === gross.toUpperCase())) ? 'titel' : PUNKT.test(z) && lang < 220 ? 'punkt' : 'p';
      teile.push({ art, text: sauber.replace(/https?:\/\/\S+/g, '').trim() });
    }
  }
  // Einzelne Punkte sind normale Sätze, Zwischentitel ohne Inhalt fallen weg.
  const out = [];
  teile.forEach((t, i) => {
    if (!t.text) return;
    if (t.art === 'titel') { if (teile[i + 1] && teile[i + 1].art !== 'titel') out.push({ art: 'titel', text: t.text.replace(/:$/, '') }); return; }
    if (t.art === 'punkt' && (teile[i - 1]?.art === 'punkt' || teile[i + 1]?.art === 'punkt')) {
      const l = out.at(-1); if (l?.art === 'liste') l.punkte.push(t.text); else out.push({ art: 'liste', punkte: [t.text] }); return;
    }
    out.push({ art: 'p', text: t.text });
  });
  const steigend = kapitel.length > 2 && kapitel.every((k, i) => !i || k.ab > kapitel[i - 1].ab);
  return { teile: out, kapitel: steigend ? kapitel : [] };
}

export const laenge = (t) => t.teile.reduce((s, x) => s + (x.text || x.punkte?.join(' ') || '').length, 0) + t.kapitel.reduce((s, k) => s + k.text.length, 0);

export function kurztext(t, max = 155) {
  let s = t.teile.filter((x) => x.art === 'p').map((x) => /[.!?…:»]$/.test(x.text) ? x.text : x.text + '.').join(' ') || t.teile.flatMap((x) => x.punkte || []).join(', ');
  if (s.length <= max) return s;
  s = s.slice(0, max); const satz = Math.max(s.lastIndexOf('. '), s.lastIndexOf('? '), s.lastIndexOf('! '));
  return satz > max * 0.6 ? s.slice(0, satz + 1) : s.slice(0, s.lastIndexOf(' ')).replace(/[\s,;:–-]+$/, '') + ' …';
}

export const kurzname = (t) => {
  const s = t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return s.length <= 70 ? s : s.slice(0, 71).replace(/-[^-]*$/, '');
};
