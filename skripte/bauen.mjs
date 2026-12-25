// Baut die ganze Webseite nach ./fertig. Aufruf: node skripte/bauen.mjs
import { readFile, writeFile, mkdir, rm, cp, appendFile } from 'node:fs/promises';
import { PODCAST, YOUTUBE, podcastLesen, youtubeLesen, verbinden, holen } from './folgen.mjs';
import { seite, geschichte, impressum } from './seite.mjs';

const wurzel = new URL('../', import.meta.url);
const json = async (p, sonst) => { try { return JSON.parse(await readFile(new URL(p, wurzel), 'utf8')); } catch (e) { if (sonst !== undefined && e.code === 'ENOENT') return sonst; throw e; } };

const alt = await json('daten/folgen.json', []);
const folgen = podcastLesen(await holen(PODCAST));
// Schutz: Ein leerer oder halber Feed darf die Seite nie überschreiben.
if (!folgen.length || folgen.length < alt.length * 0.9) throw new Error(`Podcast-Feed unvollständig: ${folgen.length} statt ${alt.length} Folgen. Die bisherige Seite bleibt online.`);

let videos = [];
try { videos = youtubeLesen(await holen(YOUTUBE)); } catch (e) { console.warn(`YouTube nicht erreichbar, bekannte Videos bleiben: ${e.message}`); }
const neu = verbinden(folgen, videos, Object.fromEntries(alt.filter((f) => f.video).map((f) => [f.id, f.video])));

const text = JSON.stringify(neu, null, 1) + '\n';
const geaendert = text !== JSON.stringify(alt, null, 1) + '\n';
await writeFile(new URL('daten/folgen.json', wurzel), text);

await rm(new URL('fertig/', wurzel), { recursive: true, force: true });
await mkdir(new URL('fertig/', wurzel), { recursive: true });
await cp(new URL('bilder/', wurzel), new URL('fertig/bilder/', wurzel), { recursive: true });
await writeFile(new URL('fertig/index.html', wurzel), seite(neu, await json('daten/partner.json'), await json('daten/projekte.json', []), await json('daten/team.json', []), await json('daten/gaeste.json', []), await json('daten/geschichte.json')));
await writeFile(new URL('fertig/geschichte.html', wurzel), geschichte(neu, await json('daten/geschichte.json')));
await writeFile(new URL('fertig/impressum.html', wurzel), impressum());

console.log(`${neu.length} Folgen. Neueste: ${neu[0].titel} (${neu[0].datum.slice(0, 10)}), Video: ${neu[0].video || 'noch keines, Foto wird gezeigt'}. ${geaendert ? 'Geändert.' : 'Keine Änderung.'}`);
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `geaendert=${geaendert}\n`);
