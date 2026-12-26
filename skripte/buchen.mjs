// Die Seite «Buchen und werben». Alle Texte stehen in daten/buchen.json.
import { e, fuss, knopf, kopf } from './seite.mjs';

const anfrage = (b) => `mailto:hallo@guemmelertalk.ch?subject=${encodeURIComponent(b.betreff)}&body=${encodeURIComponent(b.mail.join('\r\n'))}`;
const angebote = (b) => `<div class="zwei"><div><h2>${e(b.titel)}</h2><p>${e(b.text)}</p>${b.zusatz ? `<p>${e(b.zusatz)}</p>` : ''}`;
const liste = (b) => `<ul class="angebote">${b.angebote.map(([t, x]) => `<li><h3>${e(t)}</h3><p>${e(x)}</p></li>`).join('')}</ul></div>`;

export function buchen(folgen, { titel, einstieg, events, referenz, werbung }) {
  const folge = folgen.find((f) => f.id === referenz.folge);
  return `${kopf({ titel: 'Moderation, Live-Podcast und Werbung buchen | Gümmeler Talk', beschreibung: 'Den Gümmeler Talk buchen: Moderation, Speaker, Gäste und Live-Podcast für Radsport-Events, dazu Werbung im Podcast, einzeln, als Kampagne oder als Jahrespartner.', datei: 'buchen.html' })}
<main>
<section class="start buchen"><h1>${e(titel)}</h1><div><p>${e(einstieg)}</p><div class="knoepfe">${knopf('Für Events', '#events', 'voll')}${knopf('Werbung', '#werbung')}</div></div></section>
<section class="angebot lime" id="events">${angebote(events)}${knopf(e(events.knopf), anfrage(events), 'voll', 'ml')}</div>${liste(events)}</section>
<section class="referenz" id="tortour"><img src="${e(referenz.bild)}" alt="${e(referenz.alt)}" loading="lazy" width="1200" height="1494"><div><p class="marke">${e(referenz.marke)}</p><h2>${e(referenz.titel)}</h2>${referenz.text.map((x) => `<p>${e(x)}</p>`).join('')}<blockquote>«${e(referenz.zitat)}»</blockquote><div class="links">${folge ? `<a href="folgen/${folge.slug}/">${e(referenz.link)}</a>` : ''}<a href="${e(referenz.mehr[1])}" target="_blank" rel="noopener">${e(referenz.mehr[0])}</a></div></div></section>
<section class="belege"><img src="${e(events.bild)}" alt="${e(events.alt)}" loading="lazy"><div><h2>${e(events.warDa)}</h2><ul>${events.belege.map(([t, x, logo]) => `<li>${logo ? `<img src="${e(logo)}" alt="">` : ''}<strong>${e(t)}</strong><span>${e(x)}</span></li>`).join('')}</ul></div></section>
<section class="angebot dunkel" id="werbung">${angebote(werbung)}${knopf(e(werbung.knopf), anfrage(werbung), 'lime', 'ml')}</div>${liste(werbung)}</section>
<img class="abschluss" src="${e(werbung.bild)}" alt="${e(werbung.alt)}" loading="lazy">
</main>
${fuss()}
</body>
</html>
`;
}
