// Holt die Folgen aus dem Podcast-Feed und die Videos aus dem YouTube-Feed und führt sie zusammen.
export const PODCAST = process.env.PODCAST_FEED || 'https://anchor.fm/s/e9ae1778/podcast/rss';
// UULF… = alle normalen Videos des Kanals, ohne Shorts
export const YOUTUBE = process.env.YOUTUBE_FEED || 'https://www.youtube.com/feeds/videos.xml?playlist_id=UULFNc7AbZaQHxCMYad83RpUqw';
const TAG = 864e5;

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const klartext = (s = '') => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : entities[e] ?? m).trim();
const feld = (x, tag) => klartext(x.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1]);
const minuten = (d) => { const t = d.split(':').map(Number); return Math.round((t.length > 1 ? t.reduce((a, b) => a * 60 + b, 0) : t[0]) / 60); };

export function titelTeilen(roh) {
  const teile = roh.replace(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, '')
    .split('|').map((t) => t.replace(/\s+/g, ' ').trim()).filter((t) => t && !/^(gümmeler talk|gümmeler testet)$/i.test(t));
  return { titel: teile[0] || roh.trim(), zusatz: teile.slice(1).join(' – ') };
}

export function podcastLesen(xml) {
  const alle = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => {
    const roh = feld(x, 'title');
    return { id: feld(x, 'guid'), roh, ...titelTeilen(roh), datum: new Date(feld(x, 'pubDate')).toISOString(), minuten: minuten(feld(x, 'itunes:duration')), link: feld(x, 'link'), beschreibung: x.match(/<description>([\s\S]*?)<\/description>/)?.[1] || '' };
  }).filter((f) => !/trailer/i.test(f.roh)).sort((a, b) => a.datum < b.datum ? 1 : -1);
  return alle.map((f, i) => ({ ...f, nummer: alle.length - i }));
}

export const youtubeLesen = (xml) => [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
  .map(([, x]) => ({ video: feld(x, 'yt:videoId'), titel: feld(x, 'title'), datum: feld(x, 'published'), link: x.match(/<link[^>]*href="([^"]+)/)?.[1] || '' }))
  .filter((v) => !v.link.includes('/shorts/'));

const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');

// Reihenfolge: gleicher Titel, dann Zuordnung aus früheren Läufen, sonst das Video,
// das rund um den Erscheinungstag der Folge kam. Gleicher Titel gewinnt immer.
export function verbinden(folgen, videos, bekannt = {}) {
  const vergeben = new Set(), out = folgen.map((f) => ({ ...f, video: null }));
  const nimm = (f, id) => { if (id && !vergeben.has(id)) { f.video = id; vergeben.add(id); } };
  for (const f of out) nimm(f, videos.find((v) => norm(v.titel) === norm(f.roh))?.video);
  for (const f of out) if (!f.video) nimm(f, bekannt[f.id]);
  for (const f of out) if (!f.video) {
    const nah = videos.filter((v) => !vergeben.has(v.video)).map((v) => ({ ...v, d: (new Date(v.datum) - new Date(f.datum)) / TAG }))
      .filter((v) => v.d > -1 && v.d < 3).sort((x, y) => Math.abs(x.d) - Math.abs(y.d));
    nimm(f, nah[0]?.video);
  }
  return out;
}

export async function holen(url, versuche = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'cache-control': 'no-cache' } });
      if (!r.ok) throw new Error(`Antwort ${r.status}`);
      return await r.text();
    } catch (e) {
      if (i >= versuche) throw new Error(`${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, i * 2000));
    }
  }
}
