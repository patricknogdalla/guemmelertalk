import { WORT, ZEICHEN } from './zeichen.mjs';
import { auftaktKopf, auftaktKoerper } from './auftakt.mjs';

export const L = {
  spotify: 'https://open.spotify.com/show/5HGg3O9wFK6GkP3p5HsyuJ',
  youtube: 'https://www.youtube.com/@G%C3%9CMMELERTALK',
  apple: 'https://podcasts.apple.com/ch/podcast/id1738610812',
  instagram: 'https://www.instagram.com/guemmelertalk/',
  mail: 'mailto:hallo@guemmelertalk.ch',
};
export const ADRESSE = 'https://guemmelertalk.ch/';
export const PODCAST_ID = `${ADRESSE}#podcast`;
// Solange die Seite nur unter der Testadresse läuft: nicht bei Google anzeigen. Beim Wechsel auf guemmelertalk.ch auf false setzen.
const TESTPHASE = false;
export const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const datum = (d) => new Date(d).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' });
// Für die Suche: ohne Akzente, ü und ue gleich. Dieselbe Regel steht unten im Browser-Teil.
const falten = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([aou])e/g, '$1');
const z = (n) => `<svg class="z" aria-hidden="true" viewBox="0 0 24 24">${ZEICHEN[n]}</svg>`;
const wort = `<svg class="wort" viewBox="12 121 110 26" role="img" aria-label="Gümmeler Talk">${WORT}</svg>`;
export const knopf = (text, href, art = '', zeichen = '') => `<a class="knopf ${art}" href="${e(href)}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${zeichen ? z(zeichen) : ''}<span>${text}</span></a>`;

const pfeil = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7"/></svg>';
// Klick oder Antippen wechselt zwischen Linolschnitt und Foto, erst der Knopf «Über mich» führt zur Beschreibung. Mit der Tastatur zeigt der Fokus das Foto und Enter führt weiter.
const fahrer = (name, pos) => `<a class="fahrer" href="#${name.toLowerCase()}"><img src="bilder/druck-${name.toLowerCase()}.webp" alt="${name} auf dem Rennvelo, als Linolschnitt" loading="lazy" style="object-position:${pos}"><img class="foto" data-src="bilder/${name.toLowerCase()}.webp" alt=""><span class="name">${name}</span><span class="ueber">Über mich ${pfeil}</span></a>`;

// Vier gleiche Punkte in der Kopfzeile. Der Bereich, in dem man gerade ist, bekommt einen Strich darunter.
const PUNKTE = [['Folgen', './#folgen', /^folgen\//], ['Über uns', './#team', /^geschichte\.html$/], ['Partner', './#unsere-partner'], ['Buchen und werben', 'buchen.html', /^buchen\.html$/]];
const menue = (datei) => PUNKTE.map(([text, ziel, hier]) => `<a href="${ziel}"${hier?.test(datei) ? ` aria-current="${ziel === datei ? 'page' : 'true'}"` : ''}>${text}</a>`).join('');

const partner = (p) => `<li><a class="logo" href="${e(p.url)}" target="_blank" rel="sponsored noopener" aria-label="Webseite von ${e(p.name)}">${p.logo ? `<img class="${p.art || ''}" src="bilder/${e(p.logo)}" alt="${e(p.name)}" style="height:${p.hoehe}px">` : `<b>${e(p.name)}</b>`}</a><p>${e(p.text)}</p><div>${p.links.map(([t, u]) => `<a href="${e(u)}" target="_blank" rel="sponsored noopener">${e(t)}</a>`).join('')}</div></li>`;

export const film = (f) => f.video
  ? `<div class="film" data-video="${e(f.video)}"><button type="button"><img src="https://i.ytimg.com/vi/${e(f.video)}/maxresdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span><svg aria-hidden="true" viewBox="0 0 12 14"><path d="M0 0l12 7-12 7z"/></svg>Video abspielen</span></button></div>`
  : `<div class="film"><img src="bilder/gruppe.webp" alt="Micha, Patrick und Aldo im Podcast-Studio" loading="lazy"></div>`;

// Die Karten führen auf die eigene Seite der Folge, dort stehen Beschreibung, Kapitel und alle Wege zum Hören.
const karte = (f, i) => `<a class="karte" href="folgen/${e(f.slug)}/" data-text="${e(falten(`${f.roh} ${datum(f.datum)} folge ${f.nummer}`))}"${i > 3 || i === 0 ? ' hidden' : ''}><span class="oben"><span>Folge ${f.nummer}</span><span>${f.minuten} Min.</span></span><span><strong>${e(f.titel)}${f.zusatz ? ` – ${e(f.zusatz)}` : ''}</strong><span class="tag">${datum(f.datum)}</span></span></a>`;

// Folgen werden über ihre feste Kennung verlinkt. Verschwindet eine aus dem Feed, fällt nur der Link weg.
const projekt = (p, folgen) => {
  const links = p.folgen.map(([t, id]) => [t, folgen.find((f) => f.id === id)?.link]).filter(([, l]) => l);
  const bild = p.bild && `<img src="${e(p.bild)}" alt="${e(p.alt)}" loading="lazy" referrerpolicy="no-referrer">`;
  // Das Bild steht immer da. Der Player kommt erst darüber, wenn Spotify sich bereit meldet (siehe Skript unten).
  const video = p.spotify && `<div class="player"><a href="https://open.spotify.com/episode/${e(p.spotify.folge)}" target="_blank" rel="noopener">${bild || ''}</a><iframe src="https://open.spotify.com/embed/episode/${e(p.spotify.folge)}/video?t=${Number(p.spotify.start) || 0}" title="${e(p.spotify.titel)}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
  return `<article class="${p.art || ''}">${video || bild || `<div class="tafel" aria-hidden="true"><b>${e(p.marke)}</b></div>`}<div>${p.logo ? `<img class="projektlogo" src="${e(p.logo)}" alt="Logo ${e(p.marke)}">` : ''}<h3>${e(p.titel)}</h3><p>${e(p.text)}</p><div class="links">${links.map(([t, l]) => `<a href="${e(l)}" target="_blank" rel="noopener">${e(t)}</a>`).join('')}</div></div></article>`;
};

const portraet = (m) => `<article id="${e(m.name.toLowerCase())}"><img src="bilder/${e(m.name.toLowerCase())}.webp" alt="${e(m.name)}" loading="lazy"><h3>${e(m.name)}</h3><p class="rolle">${e(m.rolle).replace(/\S+-\S+/g, '<span style="white-space:nowrap">$&</span>')}</p><p>${e(m.text)}</p></article>`;

export const kopf = ({ titel, beschreibung, datei = '', ld, bild = `${ADRESSE}bilder/teilen.jpg`, art = 'website', verbergen = false, auftakt = false }) => `<!doctype html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(titel)}</title>
<meta name="description" content="${e(beschreibung)}">
${TESTPHASE || verbergen ? '<meta name="robots" content="noindex">\n' : '<meta name="robots" content="max-image-preview:large">\n'}<link rel="canonical" href="${ADRESSE}${datei}">
<meta property="og:site_name" content="Gümmeler Talk"><meta property="og:locale" content="de_CH"><meta property="og:type" content="${art}"><meta property="og:title" content="${e(titel)}"><meta property="og:description" content="${e(beschreibung)}"><meta property="og:url" content="${ADRESSE}${datei}"><meta property="og:image" content="${e(bild)}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#efeadd">
<link rel="icon" href="bilder/symbol.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="bilder/symbol.png">
<link rel="alternate" type="application/rss+xml" title="Gümmeler Talk" href="https://anchor.fm/s/e9ae1778/podcast/rss">
${auftakt ? auftaktKopf : ''}<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
<style>
:root{--k:#11120c;--l:#c8f31d;--c:#efeadd;--d:#0c0d09;--rand:max(5vw,20px)}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--c);color:var(--k);font:17px/1.5 Archivo,Arial,sans-serif;overflow-x:hidden}
img{display:block;max-width:100%}a{color:inherit}a:hover{opacity:.78}p{margin:0}[hidden]{display:none!important}
:focus-visible{outline:3px solid #7a9a00;outline-offset:3px}
h1,h2,h3,.karte strong,.fahrer .name,.logo b,.tafel b{font-family:Archivo,'Arial Black',sans-serif;font-stretch:125%;font-weight:800;letter-spacing:-.01em;text-wrap:balance}
h1,h2{margin:0;line-height:1.03}h2{font-size:clamp(28px,3.6vw,52px)}
.wort{display:block;height:44px;width:auto;fill:currentColor}.z{flex:none;width:22px;height:22px;fill:currentColor}
.knopf{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 24px;border:2px solid currentColor;font-weight:700;text-decoration:none}
.knopf.voll{background:var(--k);color:var(--c);border-color:var(--k)}.knopf.lime{background:var(--l);color:var(--k);border-color:var(--l)}
header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 28px;padding:20px var(--rand)}
.marke-oben{display:flex;align-items:center;gap:14px}.marke-oben:hover{opacity:1}.marke-oben img{height:76px;width:auto}
header nav{display:flex;flex-wrap:wrap;align-items:center;gap:0 28px;margin-left:auto}header nav a{padding:12px 0;font-weight:600;text-decoration:none;white-space:nowrap}
header nav a[aria-current]{background:linear-gradient(currentColor,currentColor) 0 calc(100% - 8px)/100% 3px no-repeat}
header .ig{display:flex;padding:11px;margin:0 -11px}header .ig .z{width:26px;height:26px}
/* Tablet und Handy: Instagram neben dem Logo, die vier Punkte zusammen auf einer eigenen Zeile. */
@media (max-width:920px){header{gap:8px}header nav{order:1;flex-basis:100%;margin:0}header .ig{margin-left:0}}
@media (max-width:520px){header nav{justify-content:space-between;gap:0 8px;font-size:clamp(14px,4vw,17px)}}
@media (max-width:400px){header nav{font-stretch:90%}}
@media (max-width:350px){header .marke-oben{gap:8px}header .marke-oben img{height:54px}header .wort{height:36px}}
.start{padding:28px var(--rand) 40px;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px 48px}
h1{flex:1 1 560px;font-size:clamp(34px,5.4vw,80px)}.rein{flex:0 1 500px}.hoeren{display:flex;gap:10px;margin-top:22px}.hoeren .knopf{padding:0 18px;white-space:nowrap}.hoeren i{font-style:normal}
/* Handy: die drei Wege zum Hören gleich breit in einer Zeile, damit die Fahrer weiterhin im ersten Bild sind. */
@media (max-width:640px){.rein{flex-basis:100%}.hoeren{gap:8px}.hoeren .knopf{flex:1 1 0;justify-content:center;gap:7px;min-height:48px;padding:0 4px;font-size:15px}.hoeren .z{width:18px;height:18px}.hoeren i{display:none}}@media (max-width:350px){.hoeren{gap:6px}.hoeren .knopf{gap:5px;padding:0 2px;font-size:14px}}
.fahrerfeld{display:flex}.fahrer{position:relative;flex:1 1 0;min-width:0;height:clamp(300px,44vw,640px);overflow:hidden}.fahrer:hover{opacity:1}
.fahrer img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.fahrer .foto{object-position:50% 12%;opacity:0;transition:opacity .35s}.fahrer.offen .foto,.fahrer:focus-visible .foto{opacity:1}
.lauf{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .25s;pointer-events:none}.lauf.da{opacity:1}
.fahrer .name{position:absolute;left:0;bottom:0;background:var(--k);color:var(--c);font-size:clamp(15px,2.2vw,30px);line-height:1;padding:12px 16px}
.fahrer .ueber{position:absolute;left:0;right:0;bottom:0;height:48px;display:none;align-items:center;justify-content:center;gap:6px;background:var(--l);color:var(--k);font-size:15px;font-weight:700;white-space:nowrap}.fahrer.offen .ueber{display:flex}.fahrer.offen .name{bottom:48px}
.fahrer{-webkit-tap-highlight-color:transparent}.fahrer .name::after{content:'+';margin-left:.4em;color:var(--l)}.fahrer.offen .name::after{content:'–'}@media (hover:hover){.fahrer:hover .name{background:var(--l);color:var(--k)}.fahrer:hover .name::after{color:inherit}}
@media (max-width:374px){.fahrer .name{padding:12px 8px;font-size:14px}}
.dunkel{background:var(--d);color:#fff}
.neu{padding:clamp(40px,5vw,72px) var(--rand) 28px;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:28px 48px}
.neu>div:first-child{flex:1 1 560px;min-width:0}.neu h2{font-size:clamp(34px,5.4vw,80px);margin-top:14px}.neu .marke{color:var(--l);font-weight:600}.neu .zusatz{margin-top:14px;font-weight:600;font-size:clamp(18px,1.6vw,23px)}
.knoepfe{display:flex;flex-wrap:wrap;gap:12px}@media (max-width:640px){.neu .knoepfe{flex:1 1 100%;flex-wrap:nowrap}.neu .knopf{flex:1 1 0;justify-content:center;gap:8px;padding:0 4px;white-space:nowrap}}
.film{position:relative;margin:0 auto;width:min(100%,calc(86vh*16/9));aspect-ratio:16/9;background:#000;overflow:hidden}
.film>img,.film button img,.film iframe{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border:0}
/* Handy: Player grösser laden und auf 70 % verkleinern, sonst deckt der Werbehinweis von YouTube das halbe Bild zu. Der Hinweis bleibt sichtbar (Pflicht). */
@media(max-width:700px){.film iframe{inset:0 auto auto 0;width:142.858%;height:142.858%;transform:scale(.7);transform-origin:0 0}}
.film button{position:absolute;inset:0;width:100%;padding:0;border:0;background:none;cursor:pointer;font:inherit}
.film button span{position:absolute;left:var(--rand);bottom:28px;display:flex;align-items:center;gap:12px;min-height:52px;padding:0 24px;background:var(--l);color:var(--k);font-weight:700}.film button svg{width:12px;height:14px}
.partner{padding:64px var(--rand) 56px}.partner h2{font-size:clamp(24px,2.4vw,34px);margin-bottom:28px}
.partner ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:32px clamp(20px,3vw,44px)}
.partner li{grid-column:span 2;min-width:0;border-top:2px solid #8d9182;padding-top:8px}.logo{display:flex;align-items:center;height:84px;text-decoration:none}.logo b{font-size:26px}
.logo img{width:auto;object-fit:contain;object-position:0 50%;filter:brightness(0) invert(1)}.logo img.farbig{filter:grayscale(1) invert(1) contrast(1.4);mix-blend-mode:screen}
.partner div{display:flex;flex-wrap:wrap;gap:0 16px}.partner div a{display:inline-flex;align-items:center;min-height:44px;font-weight:700}
.folgen{padding:clamp(48px,6vw,88px) var(--rand)}.kopf{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:32px}
.suche{display:flex;flex-direction:column;gap:6px;flex:0 1 360px;font-weight:600}.suche input{width:100%;min-height:52px;padding:0 16px;font:inherit;font-weight:400;background:transparent;color:inherit;border:2px solid;border-radius:0}
.karten{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.karte{display:flex;flex-direction:column;justify-content:space-between;gap:36px;min-height:240px;padding:22px;text-decoration:none;background:#fff;color:var(--k)}
.karte.f0{background:var(--k);color:var(--c)}.karte.f1{background:var(--l)}.karte strong{display:block;font-size:22px;line-height:1.15}.karte .oben{display:flex;justify-content:space-between;font-weight:600}.karte .tag{display:block;margin-top:12px}
@media (max-width:1000px){.karten{grid-template-columns:minmax(0,1fr);gap:12px}.karte{min-height:0;gap:14px;padding:18px 20px 20px}.karte .tag{margin-top:8px}}
.mehr{margin-top:32px;display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px}.mehr .alle,.worum{display:inline-flex;align-items:center;min-height:44px;font-weight:700}.worum{margin-top:6px}.mehr button{background:none;color:inherit;font:inherit;font-weight:700;cursor:pointer}
.team>img{width:100%;height:clamp(280px,56vw,860px);object-fit:cover;object-position:50% 30%}.team>div{padding:40px var(--rand) 64px;display:flex;flex-wrap:wrap;gap:20px 64px}.team h2{flex:1 1 480px;font-size:clamp(30px,4.2vw,62px)}.team .text{flex:1 1 380px;max-width:58ch;font-size:18px}.team p+p{margin-top:16px}
.team>.koepfe{display:grid;grid-template-columns:repeat(3,1fr);gap:40px 20px;padding-top:0;padding-bottom:80px}.koepfe img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 20%;background:#1b1d15}.koepfe h3{margin:18px 0 0;font-size:clamp(24px,2.4vw,36px);line-height:1.1}.team .rolle{color:var(--l);font-weight:700;margin:4px 0 0}.team .koepfe .rolle+p{margin-top:10px;max-width:44ch}.koepfe article{scroll-margin-top:24px}
@media (min-width:761px){.team>.koepfe{gap:0 20px}.koepfe article{display:grid;grid-row:span 4;grid-template-rows:subgrid;align-content:start}}
@media (min-width:761px) and (max-width:1199px){.team .rolle{font-size:max(14px,1.42vw)}}
@media (max-width:760px){.team>.koepfe{grid-template-columns:minmax(0,1fr)}.koepfe img{aspect-ratio:1/1}}
.projekte{padding:clamp(48px,6vw,88px) var(--rand)}.projekte>h2{margin-bottom:32px}.projekte>div{display:grid;grid-template-columns:repeat(2,1fr);gap:clamp(40px,4vw,56px) 20px}
.player{position:relative;aspect-ratio:16/9;background:var(--k)}.player a,.player img,.player iframe{position:absolute;inset:0;width:100%;height:100%}.player img{object-fit:cover}.player iframe{border:0;visibility:hidden}.player.bereit iframe{visibility:visible}.player.bereit a{visibility:hidden}
.projekte article>img,.tafel{display:block;width:100%;aspect-ratio:16/9;border:0;object-fit:cover;object-position:50% 74%}.projekte article>div:last-child{padding-top:20px}.projekte h3{margin:0 0 10px;font-size:clamp(22px,2vw,30px);line-height:1.1}.projekte p{max-width:52ch}.projektlogo{display:block;height:clamp(44px,4.4vw,64px);width:auto;margin-bottom:18px}
.projekte .gross{grid-column:1/-1;display:grid;grid-template-columns:2fr 1fr;gap:clamp(20px,3vw,44px);align-items:end}.gross>img{aspect-ratio:16/9!important;object-position:50% 50%!important}.projekte .gross>div:last-child{padding:0}.projekte .gross h3{font-size:clamp(24px,2.6vw,38px)}
.tafel{background:var(--l) url(bilder/baer.svg) 92% 18%/auto 70% no-repeat;display:flex;align-items:flex-end;padding:18px 22px;overflow:hidden}.tafel b{font-size:clamp(40px,5.6vw,84px);line-height:.85}
.links{display:flex;flex-wrap:wrap;gap:0 20px;margin-top:8px}.links a{display:inline-flex;align-items:center;min-height:44px;font-weight:700}
@media (max-width:1100px){.projekte .gross{align-items:start}}
@media (max-width:760px){.projekte>div,.projekte .gross{grid-template-columns:minmax(0,1fr)}}
.halb{display:flex;flex-wrap:wrap}.halb>*{flex:1 1 440px;min-width:0}.halb>img{width:100%;aspect-ratio:3/2;object-fit:cover}.halb>div{padding:64px var(--rand);display:flex;flex-direction:column;justify-content:center;align-items:flex-start}.halb p{max-width:46ch;margin:18px 0 28px}.lime{background:var(--l);color:var(--k)}.rueck{flex-wrap:wrap-reverse}
footer{padding:48px var(--rand);display:flex;flex-wrap:wrap;gap:32px;align-items:center;justify-content:space-between}footer .klein{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;gap:0 28px;font-size:15px}footer>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px 28px}footer img{width:120px}footer a{display:inline-flex;align-items:center;gap:10px;min-height:48px;font-weight:600;text-decoration:none}
.boygroup{display:block!important;border-top:2px solid #3a3d31;margin:0 var(--rand);padding:56px 0 88px!important}.boygroup blockquote{margin:0;font-stretch:125%;font-weight:800;letter-spacing:-.01em;font-size:clamp(34px,6.4vw,96px);line-height:1;text-wrap:balance;color:var(--l)}.team .boygroup p{margin:22px 0 0;font-size:clamp(18px,1.7vw,26px)}
.text-seite{padding:clamp(28px,4vw,56px) var(--rand) clamp(64px,8vw,120px)}.text-seite h1{font-size:clamp(34px,6vw,88px);max-width:14ch}.text-seite .einstieg{font-size:clamp(19px,1.7vw,24px);max-width:46ch;margin:28px 0 0}
.etappen{list-style:none;margin:clamp(48px,6vw,88px) 0 0;padding:0}.etappen li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:12px 44px;padding:32px 0;border-top:2px solid var(--k)}.etappen time{font-weight:700}.etappen h2{font-size:clamp(24px,2.8vw,42px)}.etappen p{max-width:58ch;margin-top:12px;font-size:18px}.etappen a{display:inline-flex;align-items:center;min-height:44px;margin-top:6px;font-weight:700}
.schluss{padding:clamp(56px,7vw,104px) var(--rand)}.schluss blockquote{margin:0 0 32px;font-stretch:125%;font-weight:800;font-size:clamp(34px,6.4vw,96px);line-height:1;color:var(--l);text-wrap:balance}
.recht h2{font-size:24px;margin:44px 0 0}.recht p,.recht ul{max-width:68ch;margin:12px 0 0}.recht h1{font-size:clamp(34px,5vw,72px)}
.partner li:nth-child(4):nth-last-child(2),.partner li:nth-child(5):last-child{grid-column:span 3}
@media (max-width:640px){.partner li:nth-child(n){grid-column:span 3}.partner li:nth-child(3){grid-column:1/-1}}
.team>.werdegang{display:block;border-top:2px solid #3a3d31;margin:0 var(--rand);padding:56px 0 88px}.werdegang ol{list-style:none;margin:36px 0 40px;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:repeat(3,auto);gap:10px 20px}
.werdegang li{display:grid;grid-row:span 3;grid-template-rows:subgrid;position:relative;padding-top:26px;border-top:2px solid var(--l)}.werdegang li::before{content:'';position:absolute;top:-9px;left:0;width:16px;height:16px;border-radius:50%;background:var(--l)}.werdegang time{color:var(--l);font-weight:700}.werdegang strong{font-stretch:125%;font-weight:800;letter-spacing:-.01em;font-size:clamp(18px,1.55vw,25px);line-height:1.15;text-wrap:balance}.werdegang li>span{max-width:30ch;text-wrap:pretty}
.werdegang .zahl{font-weight:inherit;font-variant-numeric:tabular-nums}@media (min-width:1001px){.werdegang ol{margin-top:112px;background:linear-gradient(var(--spur,var(--l)),var(--spur,var(--l))) top/100% 2px no-repeat}.werdegang li{border-color:transparent}}
.werdegang .baer{position:absolute;right:0;bottom:calc(100% + 2px);width:86px;height:92px;background:url(bilder/baer-fahrt.webp) 0 0/1300% 100%;visibility:hidden}
.fahrt{--spur:#3a3d31}.fahrt li::after{content:'';position:absolute;top:-2px;left:0;width:100%;height:2px;background:var(--l);transform:scaleX(var(--f,0));transform-origin:0 0}.fahrt li:not(:last-child)::after{width:calc(100% + 20px)}.fahrt li::before{z-index:1;background:#3a3d31}
.fahrt li>:not(.baer){opacity:.25;transform:translateY(8px);transition:opacity .9s,transform 1s cubic-bezier(.2,.8,.2,1)}.fahrt .da>:not(.baer){opacity:1;transform:none}.fahrt .da>strong{transition-delay:.1s}.fahrt .da>span{transition-delay:.2s}
.fahrt .da::before{background:var(--l);animation:station 1.1s cubic-bezier(.2,.8,.2,1)}@keyframes station{0%{transform:scale(.4);box-shadow:0 0 0 0 #c8f31dcc}35%{transform:scale(1.35)}100%{transform:none;box-shadow:0 0 0 18px #c8f31d00}}
@media (max-width:1000px){.werdegang ol{display:block;margin:28px 0 36px}.werdegang li{display:flex;flex-direction:column;gap:4px;border-top:0;border-left:2px solid var(--spur,var(--l));margin-left:7px;padding:0 0 30px 26px}.werdegang li:last-child{padding-bottom:0}.werdegang li::before{top:4px;left:-9px}.werdegang strong{font-size:22px}.werdegang .baer{display:none}
.fahrt li::after,.fahrt li:not(:last-child)::after{top:0;left:-2px;width:2px;height:100%;transform:scaleY(var(--f,0));transition:transform .25s linear}
.fahrt li::before{transition:background .4s}.fahrt li>:not(.baer),.fahrt .da>:not(.baer){opacity:calc(.2 + .8*var(--h,0));transform:translateY(calc(10px - 10px*var(--h,0)));transition:opacity .25s linear,transform .25s linear;transition-delay:0s}}
.team>.gaeste{display:block;border-top:2px solid #3a3d31;margin:0 var(--rand);padding:56px 0 88px}.gaeste ul{list-style:none;margin:36px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.gaeste a{display:flex;flex-direction:column;gap:10px;height:100%;padding:18px 20px 24px;border:2px solid #3a3d31;text-decoration:none;transition:background .2s,color .2s,border-color .2s}.gaeste a:hover,.gaeste a:focus-visible{opacity:1;background:var(--l);color:var(--k);border-color:var(--l)}
.gaeste a span{text-wrap:balance}.gaeste a .rolle{margin:0;font-size:15px}.gaeste a:hover .rolle,.gaeste a:focus-visible .rolle{color:inherit}.gaeste strong{font-family:Archivo,'Arial Black',sans-serif;font-stretch:125%;font-weight:800;letter-spacing:-.01em;font-size:min(1.95vw,28px);line-height:1.1}
@media (max-width:1120px){.gaeste strong{font-size:22px}.gaeste ul{grid-template-columns:minmax(0,1fr);gap:0;margin-top:24px}.gaeste a{padding:18px 0;border:0;border-top:2px solid #3a3d31;gap:4px}.gaeste a:hover{background:none;color:inherit}.gaeste a:hover .rolle{color:var(--l)}}
@media (max-width:760px){.etappen li{grid-template-columns:minmax(0,1fr)}}
.folge{padding-bottom:clamp(40px,5vw,72px)}.folge h1,.liste h1{max-width:24ch;font-size:clamp(30px,4.8vw,72px);hyphens:auto;overflow-wrap:break-word}.folge .pfad{display:inline-flex;align-items:center;min-height:44px;font-weight:700}.folge .marke{margin:14px 0 12px;font-weight:600}.folge .zusatz{margin-top:14px;font-weight:600;font-size:clamp(19px,1.7vw,25px)}.folge .knoepfe{margin-top:28px}
.inhalt{display:flex;flex-wrap:wrap;gap:48px clamp(32px,6vw,96px);padding:clamp(48px,6vw,88px) var(--rand)}.inhalt>div{flex:1 1 440px;min-width:0;max-width:68ch;font-size:18px}.inhalt h2{font-size:clamp(24px,2.4vw,36px);margin-bottom:20px}.inhalt h3{margin:28px 0 0;font-size:20px;line-height:1.25}.inhalt p{margin-top:14px}.inhalt h2+p{margin-top:0}.inhalt ul{margin:14px 0 0;padding-left:1.1em}.inhalt li{margin-top:6px}
.inhalt .kapitel{list-style:none;margin:0;padding:0}.kapitel li{margin:0;border-top:2px solid var(--k)}.kapitel a,.kapitel div{display:grid;grid-template-columns:5.2em minmax(0,1fr);padding:12px 0;text-decoration:none}.kapitel time{font-weight:700;font-variant-numeric:tabular-nums}
.weiter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;padding:0 var(--rand) clamp(56px,7vw,104px)}.weiter .karte{min-height:0}
.liste h2{margin:clamp(40px,5vw,72px) 0 12px}.liste ul{list-style:none;margin:0;padding:0}.liste li{border-top:2px solid var(--k)}.liste li a{display:grid;grid-template-columns:4.5em minmax(0,1fr) auto;gap:4px 20px;align-items:baseline;padding:14px 0;text-decoration:none}.liste strong{font-size:19px;line-height:1.3}
@media (max-width:760px){.weiter{grid-template-columns:minmax(0,1fr)}.liste li a{grid-template-columns:minmax(0,1fr)}}
.folgt{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 48px;margin:0 var(--rand) clamp(40px,5vw,72px);padding:28px clamp(20px,2.6vw,40px);background:var(--l)}.folgt h2{font-size:clamp(22px,2.2vw,32px)}.folgt p{margin-top:8px}@media (max-width:400px){.folgt .knopf{width:100%;justify-content:center;padding:0 8px}}
.platz{margin-top:36px}.platz a{display:inline-flex;align-items:center;min-height:44px;font-weight:700}
.wege>div{justify-content:flex-start;padding-top:clamp(56px,7vw,104px);padding-bottom:clamp(56px,7vw,104px)}
.buchen{padding-bottom:clamp(44px,5vw,72px)}.buchen>div{flex:0 1 440px}.buchen p{font-size:18px}.buchen .knoepfe{margin-top:24px}
.angebot{padding:clamp(56px,7vw,104px) var(--rand)}.zwei{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:40px clamp(32px,6vw,104px);align-items:start}.zwei>div>p{max-width:42ch;margin:20px 0 0;font-size:18px}.zwei>div>p+p{margin-top:14px}.zwei .knopf{margin-top:28px}
.angebote{list-style:none;margin:0;padding:0}.angebote li{border-top:2px solid var(--k);padding:18px 0 28px}.angebote li:last-child{padding-bottom:0}.angebote h3{margin:0;font-size:clamp(23px,2.3vw,36px);line-height:1.1}.angebote p{max-width:54ch;margin-top:8px}.dunkel .angebote li{border-color:#3a3d31}
.referenz{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:40px clamp(32px,6vw,104px);align-items:center;padding:clamp(56px,7vw,104px) var(--rand)}.referenz>img{width:100%;height:auto}.referenz h2{margin-top:12px;font-size:clamp(32px,4.8vw,76px)}.referenz .marke{font-weight:600}.referenz h2+p{max-width:52ch;margin-top:24px;font-size:19px}.referenz blockquote{margin:28px 0 14px;font-stretch:125%;font-weight:800;letter-spacing:-.01em;font-size:clamp(21px,2vw,30px);line-height:1.15}
.belege{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);align-items:center}.belege>img{align-self:end;width:100%;aspect-ratio:16/9;object-fit:cover}.belege>div{padding:28px var(--rand) 28px clamp(24px,4vw,64px)}.belege h2{font-size:clamp(26px,2.6vw,40px)}.belege ul{list-style:none;margin:24px 0 0;padding:0}.belege li{border-top:2px solid var(--k);padding:12px 0 16px}.belege li img{height:clamp(48px,4.4vw,64px);width:auto;margin:8px 0 14px}.belege strong,.belege span{display:block}.belege strong{font-size:19px;line-height:1.3}
.abschluss{width:100%;height:clamp(280px,48vw,760px);object-fit:cover;object-position:50% 30%}
@media (max-width:900px){.zwei,.belege,.referenz{grid-template-columns:minmax(0,1fr)}.belege>div{padding:44px var(--rand) 56px}}
@media (min-width:901px){.zwei>div{position:sticky;top:40px}}
@media (max-width:640px){.marke-oben img{height:64px}.film button span{left:20px;bottom:16px;min-height:48px;padding:0 18px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.fahrer .foto{transition:none}}
</style>
</head>
<body>${auftakt ? auftaktKoerper : ''}
<header><a class="marke-oben" href="./" aria-label="Gümmeler Talk, zur Startseite"><img src="bilder/baer.svg" alt="">${wort}</a><nav aria-label="Hauptnavigation">${menue(datei)}</nav><a class="ig" href="${L.instagram}" target="_blank" rel="noopener" aria-label="Gümmeler Talk auf Instagram">${z('ig')}</a></header>`;

export const fuss = () => `<footer class="dunkel"><div><img src="bilder/baer-hell.svg" alt="">${wort}</div><div>${[['sp', 'Spotify', L.spotify], ['yt', 'YouTube', L.youtube], ['ap', 'Apple Podcasts', L.apple], ['ig', 'Instagram', L.instagram], ['ml', 'hallo@guemmelertalk.ch', L.mail]].map(([i, t, h]) => `<a href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${z(i)}<span>${t}</span></a>`).join('')}</div><p class="klein"><a href="folgen/">Alle Folgen</a><a href="buchen.html">Buchen und werben</a><a href="geschichte.html">Unsere Geschichte</a><a href="impressum.html">Impressum und Datenschutz</a></p></footer>`;

export function seite(folgen, partnerListe, projekte = [], team = [], gaeste = [], werdegang = null, heute = new Date().toISOString().slice(0, 10)) {
  const gast = (g) => { const f = folgen.find((x) => x.id === g.folge); return `<li><a href="${e(f ? f.link : L.spotify)}" target="_blank" rel="noopener"><span class="rolle">${e(g.danach && heute >= g.danach.ab ? g.danach.rolle : g.rolle)}</span><strong>${e(g.name)}</strong><span>${e(g.satz)}</span></a></li>`; };
  const n = folgen[0], anzahl = folgen.length, stunden = Math.round(folgen.reduce((s, f) => s + f.minuten, 0) / 60);
  const beschreibung = 'Der Schweizer Radsport-Podcast auf Mundart: Profis, Rennen, Rennvelo-Technik und Gravel. Jeden Donnerstag neu mit Aldo, Micha und Patrick.';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${ADRESSE}#webseite`, name: 'Gümmeler Talk', alternateName: ['Guemmeler Talk', 'guemmelertalk.ch'], url: ADRESSE, inLanguage: 'de-CH', publisher: { '@id': `${ADRESSE}#team` } },
    { '@type': 'Organization', '@id': `${ADRESSE}#team`, name: 'Gümmeler Talk', url: ADRESSE, logo: `${ADRESSE}bilder/symbol.png`, email: 'hallo@guemmelertalk.ch', sameAs: [L.spotify, L.youtube, L.apple, L.instagram] },
    { '@type': 'PodcastSeries', '@id': PODCAST_ID, name: 'Gümmeler Talk', description: beschreibung, url: ADRESSE, image: `${ADRESSE}bilder/teilen.jpg`, inLanguage: 'gsw', genre: 'Radsport', webFeed: 'https://anchor.fm/s/e9ae1778/podcast/rss', author: { '@id': `${ADRESSE}#team` }, sameAs: [L.spotify, L.youtube, L.apple] }] };
  return `${kopf({ titel: 'Gümmeler Talk – Schweizer Radsport-Podcast auf Mundart', beschreibung, ld, auftakt: true })}
<main>
<section><div class="start"><h1>Der Mundart-Podcast rund ums Rennvelo</h1><div class="rein"><p>Jeden Donnerstag reden Aldo, Micha und Patrick über Rennen, Profis und Material, über Gravel und Jedermann-Rennen. Mit Fachwissen, Humor und der einen oder anderen Anekdote.</p><div class="hoeren">${knopf('Spotify', L.spotify, 'voll', 'sp')}${knopf('YouTube', L.youtube, '', 'yt')}${knopf('Apple<i> Podcasts</i>', L.apple, '', 'ap')}</div></div></div>
<div class="fahrerfeld">${fahrer('Aldo', '50% 45%')}${fahrer('Micha', '50% 20%')}${fahrer('Patrick', '60% 20%')}</div></section>
<section class="dunkel" id="neu"><div class="neu"><div><p class="marke">Neueste Folge, ${datum(n.datum)}, ${n.minuten} Minuten</p><h2>${e(n.titel)}</h2>${n.zusatz ? `<p class="zusatz">${e(n.zusatz)}</p>` : ''}${n.slug ? `<a class="worum" href="folgen/${n.slug}/">Worum es in der Folge geht</a>` : ''}</div><div class="knoepfe">${knopf('Folge hören', n.link, 'lime', 'sp')}${knopf('YouTube', n.video ? `https://www.youtube.com/watch?v=${n.video}` : L.youtube, '', 'yt')}</div></div>
${film(n)}</section>
<section class="dunkel partner" id="unsere-partner"><h2>Unsere Partner</h2><ul>${partnerListe.map(partner).join('')}</ul><p class="platz">Deine Marke fehlt hier? <a href="buchen.html#werbung">So wirbst du bei uns</a></p></section>
<section class="folgen" id="folgen"><div class="kopf"><h2>${anzahl} Folgen zum Nachhören</h2><label class="suche">Folge suchen<input id="suche" type="search" placeholder="Gast, Rennen oder Thema" autocomplete="off"></label></div>
<div class="karten">${folgen.map(karte).join('\n')}</div>
<div class="mehr"><button class="knopf" type="button" id="mehr">Mehr Folgen zeigen</button><a class="alle" href="folgen/">Alle Folgen mit Beschreibung</a><p id="stand" role="status"></p></div></section>
<section class="dunkel team" id="team"><img src="bilder/gruppe.webp" srcset="bilder/gruppe-klein.webp 1000w,bilder/gruppe.webp 2200w" sizes="100vw" alt="Micha, Patrick und Aldo im Podcast-Studio" loading="lazy"><div><h2>Drei Mann in der Fluchtgruppe</h2><div class="text"><p>Seit Dezember 2023 dreht sich im Gümmeler Talk alles ums Rennvelo und was sonst noch einen Dropbar hat. Was ist im Rennen wirklich passiert? Welches Material taugt etwas? Und wie lebt es sich als Profi?</p><p>Darüber reden wir zu dritt und mit Gästen, die es wissen, und zwar querbeet: mit Profis, mit Stimmen vom Schweizer Fernsehen und mit Leuten aus der Community.</p><p>Vor allem aber sind wir selbst grosse Velofans. Darum geht es auch um Gravel, Jedermann-Rennen und ganz normale Ausfahrten.</p></div></div><div class="koepfe">${team.map(portraet).join('\n')}</div><div class="boygroup"><blockquote>«Und zusammen sind wir eine Boygroup.»</blockquote><p>Das sagt Aldo bei jeder Gelegenheit.</p></div>${werdegang ? `<div class="werdegang" id="geschichte"><h2>Wie alles anfing</h2><ol>${werdegang.etappen.map((x) => `<li><time>${e(x.zeit)}</time><strong>${e(x.titel).replace('{anzahl}', `<b class="zahl">${folgen.length}</b>`)}</strong><span>${e(x.kurz)}</span></li>`).join('')}</ol>${knopf('Die ganze Geschichte', 'geschichte.html', 'lime')}</div>` : ''}${gaeste.length ? `<div class="gaeste"><h2>Bei uns am Mikrofon</h2><ul>${gaeste.map(gast).join('')}</ul></div>` : ''}</section>
<section class="projekte" id="projekte"><h2>Vor Ort, wo Radsport entsteht</h2><div>${projekte.map((p) => projekt(p, folgen)).join('\n')}</div></section>
<section class="halb wege" id="partner"><div class="lime"><h2>Hol uns an deinen Event</h2><p>Wir moderieren, kommentieren deinen Radsport-Event, reden als Gäste mit oder nehmen den Podcast live vor deinem Publikum auf.</p>${knopf('Uns buchen', 'buchen.html#events', 'voll')}</div><div class="dunkel"><h2>Fahr mit uns als Partner</h2><p>Einzelne Werbung, Kampagne oder ein ganzes Jahr: Zeig deine Marke dort, wo die Schweizer Velo-Community zuhört, in bisher ${anzahl} Folgen und rund ${stunden} Stunden Gespräch.</p>${knopf('Im Podcast werben', 'buchen.html#werbung', 'lime')}</div></section>
<section class="halb rueck"><img src="bilder/jubel.webp" alt="Micha, Patrick und Aldo jubeln an den Mikrofonen" loading="lazy"><div><h2>Häng dich an unser Hinterrad</h2><p>Stell uns deine Frage für die nächste Folge, mach bei Verlosungen mit und schau hinter die Kulissen.</p>${knopf('@guemmelertalk auf Instagram', L.instagram, 'voll', 'ig')}</div></section>
</main>
${fuss()}
<script>
(() => {
  // Video: startet stumm, sobald es im Bild ist. Ein Klick auf das Vorschaubild startet es mit Ton.
  const film = document.querySelector('.film[data-video]');
  if (film) {
    const laden = (stumm) => {
      if (film.querySelector('iframe')) return;
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + film.dataset.video + '?autoplay=1&playsinline=1&rel=0&mute=' + (stumm ? 1 : 0);
      f.title = 'Neueste Folge auf YouTube';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      film.replaceChildren(f);
    };
    film.querySelector('button').addEventListener('click', () => laden(false));
    const bild = film.querySelector('img');
    bild.addEventListener('error', () => { bild.src = 'bilder/gruppe.webp'; }, { once: true });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
      const io = new IntersectionObserver((x) => { if (x.some((y) => y.isIntersecting)) { io.disconnect(); laden(true); } }, { threshold: 0.4 });
      io.observe(film);
    }
  }
  // Drei Köpfe: Klick oder Antippen wechselt das Bild, ohne wegzuspringen. Erst «Über mich» führt zur Beschreibung.
  const feldFahrer = [...document.querySelectorAll('.fahrer')];
  // Reihenfolge fürs Handynetz: zuerst die Seite, dann die drei stehenden Linolschnitte, erst danach Fotos (sieht man nur auf Klick) und Schlaufen.
  const seiteDa = new Promise((r) => { if (document.readyState === 'complete') r(); else addEventListener('load', r, { once: true }); });
  const druckeDa = feldFahrer.map((f) => f.querySelector('img')).map((i) => (i.complete && i.naturalWidth ? 0 : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })));
  const nachLaden = (tun) => Promise.all([seiteDa, ...druckeDa]).then(tun);
  const fotos = () => { for (const f of document.querySelectorAll('.foto[data-src]')) { f.src = f.dataset.src; f.removeAttribute('data-src'); } };
  nachLaden(fotos);
  let zeiger = false, sichtbar = false;
  // Die Linolschnitte fahren als kurze Schlaufe. Sie kommen erst, wenn die Seite fertig geladen ist, und ruhen, sobald man wegscrollt oder ein Foto offen ist.
  const fahren = () => feldFahrer.forEach((f) => {
    const v = f.querySelector('video');
    if (!v) return;
    if (sichtbar && !f.classList.contains('offen')) v.play().catch(() => {}); else v.pause();
  });
  // Der Film ist ausgeblendet (hidden), gezeigt werden seine 25 Bilder pro Sekunde auf einer Zeichenfläche. So lassen: Ein sichtbarer Film mit so wenig
  // Bildern bringt Chrome dazu, die ganze Seite auf sein Tempo zu bremsen, und einer mit 60 Bildern braucht dauernd viel Strom.
  const TAKT = 1 / 25;
  // Alle drei werden im gleichen Augenblick gemalt, das braucht weniger Strom als drei eigene Takte. Fährt keiner mehr, steht auch die Uhr.
  const maler = [];
  let uhr = 0;
  const malen = () => { if (!maler.map((m) => m()).some(Boolean)) { clearInterval(uhr); uhr = 0; } };
  const holen = () => {
    for (const f of feldFahrer) {
      const druck = f.querySelector('img'), v = document.createElement('video'), c = document.createElement('canvas'), g = c.getContext('2d');
      v.className = 'lauf-film'; v.hidden = true; v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.disableRemotePlayback = true;
      c.className = 'lauf'; c.width = 432; c.height = 738; c.style.objectPosition = druck.style.objectPosition;
      for (const x of [v, c]) x.setAttribute('aria-hidden', 'true');
      let zuletzt = -1;
      maler.push(() => {
        if (!v.isConnected || v.paused) return false;
        const bild = Math.floor(v.currentTime / TAKT);
        if (v.readyState >= 2 && bild !== zuletzt) { zuletzt = bild; g.drawImage(v, 0, 0, 432, 738); c.classList.add('da'); }
        return true;
      });
      v.addEventListener('playing', () => { uhr ||= setInterval(malen, TAKT * 1000); });
      v.addEventListener('error', () => { v.remove(); c.remove(); });
      v.src = druck.getAttribute('src').replace('druck-', 'lauf-').replace('.webp', '.mp4');
      druck.after(c, v);
    }
    new IntersectionObserver(([x]) => { sichtbar = x.isIntersecting; fahren(); }, { threshold: .2 }).observe(document.querySelector('.fahrerfeld'));
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) nachLaden(holen);
  for (const f of feldFahrer) {
    f.addEventListener('pointerdown', () => { zeiger = true; fotos(); });
    f.addEventListener('click', (x) => {
      if (!zeiger || x.target.closest('.ueber')) return;
      x.preventDefault();
      const auf = !f.classList.contains('offen');
      feldFahrer.forEach((y) => y.classList.toggle('offen', y === f && auf));
      fahren();
    });
    f.addEventListener('focus', fotos);
    f.addEventListener('keydown', () => { zeiger = false; });
  }
  // «Wie alles anfing»: Der Bär fährt der Linie entlang, jede Station leuchtet auf, wenn er vorbeikommt, und die Folgenzahl zählt mit wie ein Kilometerzähler.
  // Ist der Abschnitt ganz aus dem Bild, geht alles auf Anfang, beim nächsten Hinscrollen fährt er wieder los.
  // Am Handy fährt kein Bär (Wunsch Patrick): Linie und Stationen folgen dem Scrollen, hinunter werden sie hell, hinauf wieder dunkel. Mit «Bewegung reduzieren» steht alles fertig da.
  const weg = document.querySelector('.werdegang');
  if (weg && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const liste = weg.querySelector('ol'), etappen = [...liste.children], letzte = etappen.at(-1), zahl = weg.querySelector('.zahl'), anzahl = zahl ? +zahl.textContent : 0;
    const breit = matchMedia('(min-width:1001px)'), baer = document.createElement('i'), klemme = (x) => Math.min(1, Math.max(0, x)), nichts = () => {};
    let unterwegs = false, gezaehlt = false, haltBaer = nichts, haltZahl = nichts, hoehe = innerHeight, breite = innerWidth;
    baer.className = 'baer'; baer.setAttribute('aria-hidden', 'true');
    weg.classList.add('fahrt');
    const fuellen = (li, f, da = f > 0) => { if (f !== li.f) { li.f = f; li.style.setProperty('--f', f); } li.classList.toggle('da', da); };
    const zaehlen = (k) => { if (zahl) zahl.textContent = String(Math.round(anzahl * k)).padStart(String(anzahl).length, '0'); };
    const ablauf = (dauer, tun) => { let ab, aus = false; const s = (t) => { if (aus) return; ab ??= t; const k = klemme((t - ab) / dauer); tun(k); if (k < 1) requestAnimationFrame(s); }; requestAnimationFrame(s); return () => { aus = true; }; };
    const stellen = (rest, bild) => { baer.style.transform = 'translateX(' + -rest + 'px)'; baer.style.backgroundPositionX = Math.floor(bild) % 13 / 12 * 100 + '%'; };
    const weglegen = () => { haltBaer(); haltBaer = nichts; unterwegs = false; baer.style.visibility = ''; };
    const anfang = () => { weglegen(); haltZahl(); gezaehlt = false; zaehlen(1); etappen.forEach((li) => fuellen(li, 0)); };
    // Gleichmässig: von Station zu Station immer gleich lang (1,1 Sekunden), nach der letzten rollt der Bär sanft aus. Massgebend ist das Vorderrad.
    const quer = () => {
      const W = liste.clientWidth, links = liste.getBoundingClientRect().left, vorn = baer.offsetWidth * .19, orte = etappen.map((li) => li.offsetLeft - liste.offsetLeft), ziel = orte.at(-1);
      const feld = orte[1] - orte[0], tempo = feld / 1100, bremst = ziel + links + vorn, rest = W + links - bremst, dauer = (bremst + 2 * rest) / tempo;
      baer.style.visibility = 'visible';
      haltBaer = ablauf(dauer, (k) => {
        const s = k * dauer * tempo, x = s - bremst, p = x < 0 ? s : bremst + x - x * x / (4 * rest), rad = p - links - vorn + vorn * klemme((p - bremst) / rest);
        stellen(W + links - p, p / feld * 18);
        etappen.forEach((li, i) => fuellen(li, klemme((rad - orte[i]) / (li !== letzte ? feld : W - ziel))));
        zaehlen(klemme(rad / ziel));
      });
    };
    // Die Bildschirmhöhe bleibt fest, sonst springt die Linie, wenn am Handy die Adressleiste ein- und ausfährt. Eine Station erlischt etwas später, als sie aufleuchtet, damit nichts flackert.
    const hoch = () => {
      if (breit.matches) return;
      for (const li of etappen) {
        // Das erste Feld leuchtet schon, sobald es unten ins Bild kommt, die anderen der Reihe nach etwas weiter oben.
        const r = li.getBoundingClientRect(), d = hoehe * (li === etappen[0] ? 1 : .86) - r.top;
        fuellen(li, klemme((hoehe * .86 - r.top) / r.height), d > (li.classList.contains('da') ? -20 : 0));
        li.style.setProperty('--h', klemme(d / (hoehe * (li === etappen[0] ? .16 : .22))).toFixed(3));
      }
      const da = letzte.classList.contains('da');
      if (da && !gezaehlt) { gezaehlt = true; haltZahl = ablauf(1400, (k) => zaehlen(1 - (1 - k) ** 2)); }
      if (!da && gezaehlt) { gezaehlt = false; haltZahl(); zaehlen(1); }
    };
    // Die Bilder des Bären kommen erst, wenn man in die Nähe scrollt. Er fährt los, sobald sie bereit sind, spätestens nach 1,5 Sekunden.
    const bereit = () => { const b = new Image(); b.src = getComputedStyle(baer).backgroundImage.slice(5, -2); return Promise.race([b.decode().catch(nichts), new Promise((ja) => setTimeout(ja, 1500))]); };
    const los = () => { if (!baer.isConnected) letzte.append(baer); unterwegs = true; const halt = haltBaer = () => { if (haltBaer === halt) haltBaer = nichts; }; bereit().then(() => { if (haltBaer === halt) quer(); }); };
    new IntersectionObserver((e) => { const nah = e.at(-1).isIntersecting; if (nah && breit.matches && !baer.isConnected) letzte.append(baer); (nah ? addEventListener : removeEventListener)('scroll', hoch, { passive: true }); hoch(); }, { rootMargin: '600px' }).observe(weg);
    new IntersectionObserver((e) => { for (const x of e) if (breit.matches && !x.isIntersecting) anfang(); }).observe(weg);
    new IntersectionObserver((e) => { if (e.at(-1).intersectionRatio >= .6 && breit.matches && !unterwegs) los(); }, { threshold: .6 }).observe(liste);
    addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; hoehe = innerHeight; hoch(); } });
    // Wird das Fenster schmal oder breit gezogen, steht der Abschnitt fertig da.
    breit.addEventListener('change', () => { anfang(); etappen.forEach((li) => fuellen(li, 1)); unterwegs = gezaehlt = true; if (breit.matches) { letzte.append(baer); baer.style.visibility = 'visible'; stellen(0, 0); } hoch(); });
  }
  // Spotify-Player erst zeigen, wenn er sich bereit meldet. Bis dahin und bei einer Störung bleibt das Bild stehen.
  addEventListener('message', (m) => {
    if (m.origin !== 'https://open.spotify.com' || m.data?.type !== 'ready') return;
    for (const p of document.querySelectorAll('.player')) if (p.querySelector('iframe').contentWindow === m.source) p.classList.add('bereit');
  });
  // Folgen: Suche und «Mehr zeigen»
  const karten = [...document.querySelectorAll('.karte')], feld = document.getElementById('suche'), mehr = document.getElementById('mehr'), stand = document.getElementById('stand');
  let zeigen = 3;
  const zeichnen = () => {
    const worte = feld.value.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/([aou])e/g, '$1').split(/\\s+/).filter(Boolean);
    const treffer = karten.filter((k, i) => worte.length ? worte.every((w) => k.dataset.text.includes(w)) : i > 0);
    const sicht = new Set(treffer.slice(0, zeigen));
    karten.forEach((k) => { k.hidden = !sicht.has(k); });
    [...sicht].forEach((k, i) => { const f = (i + Math.floor(i / 3)) % 3; k.classList.toggle('f0', f === 0); k.classList.toggle('f1', f === 1); });
    mehr.hidden = treffer.length <= zeigen;
    stand.textContent = !worte.length ? '' : treffer.length ? treffer.length + (treffer.length === 1 ? ' Folge gefunden' : ' Folgen gefunden') : 'Keine Folge gefunden. Probier einen Gast oder ein Rennen.';
  };
  feld.addEventListener('input', () => { zeigen = feld.value.trim() ? 9 : 3; zeichnen(); });
  mehr.addEventListener('click', () => { zeigen += zeigen === 3 ? 6 : 9; zeichnen(); });
  zeichnen();
})();
</script>
</body>
</html>
`;
}

export function geschichte(folgen, g) {
  const link = (id) => folgen.find((f) => f.id === id)?.link;
  const fuellen = (t) => e(t).replace('{anzahl}', folgen.length);
  return `${kopf({ titel: 'Wie der Gümmeler Talk entstand', beschreibung: g.einstieg, datei: 'geschichte.html' })}
<main><article class="text-seite"><h1>${e(g.titel)}</h1><p class="einstieg">${fuellen(g.einstieg)}</p>
<ol class="etappen">${g.etappen.map((x) => `<li><time>${e(x.zeit)}</time><div><h2>${fuellen(x.titel)}</h2><p>${fuellen(x.text)}</p>${x.folge && link(x.folge) ? `<a href="${e(link(x.folge))}" target="_blank" rel="noopener">${e(x.link)}</a>` : ''}</div></li>`).join('\n')}</ol></article>
<section class="dunkel schluss"><blockquote>${e(g.schluss)}</blockquote>${knopf('Zur neuesten Folge', './#neu', 'lime')}</section></main>
${fuss()}
</body>
</html>
`;
}

export function impressum() {
  return `${kopf({ titel: 'Impressum und Datenschutz – Gümmeler Talk', beschreibung: 'Impressum und Datenschutz der Webseite des Gümmeler Talk.', datei: 'impressum.html' })}
<main class="text-seite recht"><h1>Impressum</h1>
<h2>Verantwortlich</h2><p>Nogdalla Mediaproduction (in Gründung)<br>Patrick Nogdalla<br>Bahnstrasse 97<br>3008 Bern<br>Schweiz<br><a href="${L.mail}">hallo@guemmelertalk.ch</a></p>
<h2>Fotos</h2><p>Shawn White, <a href="https://soulstatik-media.com" target="_blank" rel="noopener">soulstatik-media.com</a></p><p>Aldo und Patrick am Kommentatorentisch: Tortour</p><p>Bilder von Partnern, Gästen und Veranstaltungen gehören den jeweiligen Rechteinhabern.</p>
<h2>Links zu anderen Seiten</h2><p>Wir verlinken Partner und Plattformen. Für deren Inhalte sind die jeweiligen Betreiber verantwortlich. Links im Bereich «Unsere Partner» führen zu Firmen, mit denen wir zusammenarbeiten.</p>
<h1 style="margin-top:88px">Datenschutz</h1>
<p>Wir erheben auf dieser Seite selbst keine Personendaten: kein Konto, kein Formular, keine eigene Besucherstatistik und keine eigenen Cookies.</p>
<h2>Hosting</h2><p>Die Seite liegt bei GitHub Pages (GitHub Inc., USA). GitHub speichert beim Aufruf technische Daten wie die IP-Adresse, um den Dienst sicher zu betreiben.</p>
<h2>YouTube und Spotify</h2><p>Die neueste Folge läuft über den YouTube-Player im erweiterten Datenschutzmodus (Google). Er wird geladen, sobald das Video ins Bild kommt. Auf den Seiten der einzelnen Folgen lädt er erst, wenn du auf das Video klickst. Beim Bereich BMC ist ein Player von Spotify eingebunden, auch einzelne Bilder kommen von YouTube und Spotify. Dabei erhalten diese Anbieter deine IP-Adresse und können Cookies setzen.</p>
<h2>Schrift</h2><p>Die Schrift Archivo wird von Google Fonts geladen. Google erhält dabei deine IP-Adresse.</p>
<h2>E-Mail</h2><p>Wenn du uns schreibst, verwenden wir deine Angaben nur, um dir zu antworten.</p>
<h2>Deine Rechte</h2><p>Du kannst jederzeit Auskunft, Berichtigung oder Löschung deiner Daten verlangen. Schreib uns dafür an <a href="${L.mail}">hallo@guemmelertalk.ch</a>.</p></main>
${fuss()}
</body>
</html>
`;
}
