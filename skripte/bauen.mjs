// Baut die ganze Webseite nach ./fertig. Aufruf: node skripte/bauen.mjs
import { readFile, writeFile, mkdir, rm, cp, appendFile } from 'node:fs/promises';
import { PODCAST, YOUTUBE, podcastLesen, youtubeLesen, verbinden, holen } from './folgen.mjs';
import { createHash } from 'node:crypto';
import { seite, geschichte, impressum } from './seite.mjs';
import { buchen } from './buchen.mjs';
import { textLesen, kurzname } from './texte.mjs';
import { folgenseite, uebersicht, nichtGefunden, sitemap, robots } from './folgenseiten.mjs';

const wurzel = new URL('../', import.meta.url);
const json = async (p, sonst) => { try { return JSON.parse(await readFile(new URL(p, wurzel), 'utf8')); } catch (e) { if (sonst !== undefined && e.code === 'ENOENT') return sonst; throw e; } };

const alt = await json('daten/folgen.json', []);
const folgen = podcastLesen(await holen(PODCAST));
// Schutz: Ein leerer oder halber Feed darf die Seite nie überschreiben.
if (!folgen.length || folgen.length < alt.length * 0.9) throw new Error(`Podcast-Feed unvollständig: ${folgen.length} statt ${alt.length} Folgen. Die bisherige Seite bleibt online.`);

let videos = [];
try { videos = youtubeLesen(await holen(YOUTUBE)); } catch (e) { console.warn(`YouTube nicht erreichbar, bekannte Videos bleiben: ${e.message}`); }
const neu = verbinden(folgen, videos, Object.fromEntries(alt.filter((f) => f.video).map((f) => [f.id, f.video])));

// Jede Folge behält ihre Adresse, auch wenn ihr Titel später ändert. «stand» ist der Tag der letzten Änderung am Text.
const frueher = new Map(alt.map((f) => [f.id, f])), vergeben = new Set(alt.map((f) => f.slug).filter(Boolean)), heute = new Date().toISOString().slice(0, 10);
for (const f of neu) {
  f.inhalt = textLesen(f.beschreibung, f.titel); delete f.beschreibung;
  const v = frueher.get(f.id);
  f.slug = v?.slug;
  if (!f.slug) { const s = kurzname(`${f.titel} ${f.zusatz}`) || `folge-${f.nummer}`; f.slug = s; for (let i = 2; vergeben.has(f.slug); i++) f.slug = `${s}-${i}`; vergeben.add(f.slug); }
  f.fassung = createHash('sha256').update(JSON.stringify([f.titel, f.zusatz, f.video, f.inhalt])).digest('hex').slice(0, 12);
  f.stand = v?.fassung === f.fassung ? v.stand : heute;
}

const text = JSON.stringify(neu.map(({ inhalt, ...f }) => f), null, 1) + '\n';
const geaendert = text !== JSON.stringify(alt, null, 1) + '\n';
await writeFile(new URL('daten/folgen.json', wurzel), text);

await rm(new URL('fertig/', wurzel), { recursive: true, force: true });
await mkdir(new URL('fertig/', wurzel), { recursive: true });
await cp(new URL('bilder/', wurzel), new URL('fertig/bilder/', wurzel), { recursive: true });
await writeFile(new URL('fertig/index.html', wurzel), seite(neu, await json('daten/partner.json'), await json('daten/projekte.json', []), await json('daten/team.json', []), await json('daten/gaeste.json', []), await json('daten/geschichte.json')));
await writeFile(new URL('fertig/geschichte.html', wurzel), geschichte(neu, await json('daten/geschichte.json')));
await writeFile(new URL('fertig/buchen.html', wurzel), buchen(neu, await json('daten/buchen.json')));
await writeFile(new URL('fertig/impressum.html', wurzel), impressum());
for (const [i, f] of neu.entries()) {
  await mkdir(new URL(`fertig/folgen/${f.slug}/`, wurzel), { recursive: true });
  await writeFile(new URL(`fertig/folgen/${f.slug}/index.html`, wurzel), folgenseite(f, neu[i + 1], neu[i - 1]));
}
await writeFile(new URL('fertig/folgen/index.html', wurzel), uebersicht(neu));
await writeFile(new URL('fertig/404.html', wurzel), nichtGefunden());
await writeFile(new URL('fertig/sitemap.xml', wurzel), sitemap(neu));
await writeFile(new URL('fertig/robots.txt', wurzel), robots());
// Bestätigung für die Google Search Console (Konto hallo@guemmelertalk.ch). Nicht löschen, sonst verliert das Konto den Zugriff.
await writeFile(new URL('fertig/google701783587879f0eb.html', wurzel), 'google-site-verification: google701783587879f0eb.html');

console.log(`${neu.length} Folgen. Neueste: ${neu[0].titel} (${neu[0].datum.slice(0, 10)}), Video: ${neu[0].video || 'noch keines, Foto wird gezeigt'}. ${geaendert ? 'Geändert.' : 'Keine Änderung.'}`);
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `geaendert=${geaendert}\n`);
