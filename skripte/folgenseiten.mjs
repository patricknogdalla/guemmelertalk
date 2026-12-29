// Eine eigene Seite pro Folge, die Übersicht aller Folgen und die Dateien für Google (Sitemap, robots.txt).
import { ADRESSE, PODCAST_ID, L, e, datum, film, fuss, knopf, kopf } from './seite.mjs';
import { kurztext, laenge } from './texte.mjs';

// Diese Seiten liegen in Unterordnern: Links wie «bilder/…» und «./#team» gelten ab der Startseite.
const abWurzel = (html) => html.replace(/ (href|src)="(?!https?:|mailto:|#|\/|data:)(?:\.\/)?/g, ' $1="/');
const name = (f) => f.zusatz ? `${f.titel} – ${f.zusatz}` : f.titel;
const pfad = (f) => `folgen/${f.slug}/`;
// Folgen fast ohne Text zeigen wir, melden sie Google aber nicht: dünne Seiten schaden der ganzen Webseite.
const duenn = (f) => laenge(f.inhalt) < 200;
const jsonDauer = (m) => `PT${m}M`;

const absatz = (t) => t.art === 'titel' ? `<h3>${e(t.text)}</h3>` : t.art === 'liste' ? `<ul>${t.punkte.map((p) => `<li>${e(p)}</li>`).join('')}</ul>` : `<p>${e(t.text)}</p>`;

export function folgenseite(f, davor, danach) {
  const titel = name(f), kurz = kurztext(f.inhalt) || `Folge ${f.nummer} des Gümmeler Talk vom ${datum(f.datum)}: ${titel}.`;
  const bild = f.video ? `https://i.ytimg.com/vi/${f.video}/maxresdefault.jpg` : undefined, adresse = ADRESSE + pfad(f);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'PodcastEpisode', name: titel, description: kurz, url: adresse, datePublished: f.datum, episodeNumber: f.nummer, duration: jsonDauer(f.minuten), timeRequired: jsonDauer(f.minuten), inLanguage: 'gsw', image: bild || `${ADRESSE}bilder/teilen.jpg`, sameAs: [f.link, ...(f.video ? [`https://www.youtube.com/watch?v=${f.video}`] : [])], partOfSeries: { '@type': 'PodcastSeries', '@id': PODCAST_ID, name: 'Gümmeler Talk', url: ADRESSE } },
    { '@type': 'BreadcrumbList', itemListElement: [['Gümmeler Talk', ADRESSE], ['Alle Folgen', `${ADRESSE}folgen/`], [titel, adresse]].map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) }] };
  const kapitel = f.inhalt.kapitel.map((k) => { const x = `<time>${e(k.zeit)}</time><span>${e(k.text)}</span>`; return `<li>${f.video ? `<a href="https://www.youtube.com/watch?v=${e(f.video)}&amp;t=${k.ab}s" target="_blank" rel="noopener">${x}</a>` : `<div>${x}</div>`}</li>`; }).join('');
  const karte = (x, text) => `<a class="karte" href="${pfad(x)}"><span class="oben"><span>${text}</span><span>${x.minuten} Min.</span></span><strong>${e(name(x))}</strong></a>`;
  return abWurzel(`${kopf({ titel: titel.length > 48 ? titel : `${titel} | Gümmeler Talk`, beschreibung: kurz, datei: pfad(f), ld, bild, art: 'article', verbergen: duenn(f) })}
<main><article><div class="text-seite folge"><a class="pfad" href="folgen/">Alle Folgen</a><p class="marke">Folge ${f.nummer}, <time datetime="${f.datum.slice(0, 10)}">${datum(f.datum)}</time>, ${f.minuten} Minuten</p><h1>${e(f.titel)}</h1>${f.zusatz ? `<p class="zusatz">${e(f.zusatz)}</p>` : ''}
<div class="knoepfe">${knopf('Folge hören', f.link, 'voll', 'sp')}${f.video ? knopf('YouTube', `https://www.youtube.com/watch?v=${f.video}`, '', 'yt') : ''}${knopf('Apple Podcasts', L.apple, '', 'ap')}</div></div>
${f.video ? `<div class="dunkel">${film(f)}</div>` : ''}
${f.inhalt.teile.length || kapitel ? `<div class="inhalt">${f.inhalt.teile.length ? `<div><h2>Worum es geht</h2>${f.inhalt.teile.map(absatz).join('\n')}</div>` : ''}${kapitel ? `<div><h2>Kapitel</h2><ol class="kapitel">${kapitel}</ol></div>` : ''}</div>` : ''}</article>
<aside class="folgt"${f.inhalt.teile.length || kapitel ? '' : ' style="margin-top:clamp(40px,5vw,72px)"'}><div><h2>Mehr davon zwischen den Folgen?</h2><p>Ausschnitte, Verlosungen und deine Fragen an uns.</p></div>${knopf('@guemmelertalk auf Instagram', L.instagram, 'voll', 'ig')}</aside>
<nav class="weiter" aria-label="Weitere Folgen">${davor ? karte(davor, 'Folge davor') : ''}${danach ? karte(danach, 'Folge danach') : ''}</nav></main>
${fuss()}
${f.video ? `<script>
(() => {
  // Das Video lädt erst auf Klick.
  const film = document.querySelector('.film'), bild = film.querySelector('img');
  bild.addEventListener('error', () => { bild.src = '/bilder/gruppe.webp'; }, { once: true });
  film.querySelector('button').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + film.dataset.video + '?autoplay=1&playsinline=1&rel=0';
    f.title = 'Folge auf YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true;
    film.replaceChildren(f);
  });
})();
</script>` : ''}
</body>
</html>
`);
}

export function uebersicht(folgen) {
  const jahre = [...new Set(folgen.map((f) => f.datum.slice(0, 4)))];
  return abWurzel(`${kopf({ titel: `Alle ${folgen.length} Folgen | Gümmeler Talk`, beschreibung: `Alle ${folgen.length} Folgen des Schweizer Radsport-Podcasts Gümmeler Talk mit Beschreibung: Gespräche mit Profis, Tour de Suisse, Tour de France, Technik und Gravel.`, datei: 'folgen/' })}
<main class="text-seite liste"><h1>Alle ${folgen.length} Folgen</h1><p class="einstieg">Von der neuesten bis zur ersten, mit Beschreibung und Links zum Hören. Nach Gast oder Thema suchen kannst du auf der <a href="./#folgen">Startseite</a>.</p>
${jahre.map((j) => `<section><h2>${j}</h2><ul>${folgen.filter((f) => f.datum.startsWith(j)).map((f) => `<li><a href="${pfad(f)}"><span>Nr. ${f.nummer}</span><strong>${e(name(f))}</strong><span>${datum(f.datum)}</span></a></li>`).join('\n')}</ul></section>`).join('\n')}</main>
${fuss()}
</body>
</html>
`);
}

export const nichtGefunden = () => abWurzel(`${kopf({ titel: 'Seite nicht gefunden | Gümmeler Talk', beschreibung: 'Diese Seite gibt es nicht.', verbergen: true })}
<main class="text-seite"><h1>Falsch abgebogen</h1><p class="einstieg">Diese Seite gibt es nicht (mehr).</p><p class="knoepfe" style="margin-top:32px">${knopf('Zur Startseite', './', 'voll')}${knopf('Alle Folgen', 'folgen/')}</p></main>
${fuss()}
</body>
</html>
`);

export const sitemap = (folgen) => {
  const stand = folgen.map((f) => f.stand).sort().at(-1);
  const urls = [['', stand], ['folgen/', stand], ['buchen.html'], ['geschichte.html'], ...folgen.filter((f) => !duenn(f)).map((f) => [pfad(f), f.stand])];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${ADRESSE}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
};
export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${ADRESSE}sitemap.xml\n`;
