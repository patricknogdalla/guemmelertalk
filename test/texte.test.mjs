import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textLesen, kurztext, kurzname } from '../skripte/texte.mjs';
import { folgenseite, sitemap } from '../skripte/folgenseiten.mjs';

const roh = '<![CDATA[<p>Er kommt mit dem Velo ins Studio. 🥈</p><p>🔥 Das erwartet dich:<br>00:00 Ciao<br>04:24 Entweder-oder 🥔<br>1:02:16 Schluss</p><p>🎙️ GÜMMELER TALK Partner</p><p>👓 Optic 2000 Murten<br>Nenne den Code gümmeler15 an der Kasse.</p><p>Schreib uns an hallo@guemmelertalk.ch</p><p>#rennvelo #guemmelertalk</p>]]>';

test('nur Inhalt und Kapitel, keine Codes, Partner und Hashtags', () => {
  const t = textLesen(roh, 'Silber');
  assert.deepEqual(t.teile, [{ art: 'p', text: 'Er kommt mit dem Velo ins Studio.' }]);
  assert.deepEqual(t.kapitel.map((k) => [k.ab, k.text]), [[0, 'Ciao'], [264, 'Entweder-oder'], [3736, 'Schluss']]);
});
test('leere oder fehlende Beschreibung geht auch', () => { assert.deepEqual(textLesen(), { teile: [], kapitel: [] }); assert.equal(kurztext(textLesen()), ''); });
test('Kurztext für Google bleibt kurz', () => assert.ok(kurztext({ teile: [{ art: 'p', text: 'Wort '.repeat(100) }], kapitel: [] }).length <= 157));
test('Adresse ohne Umlaute und Sonderzeichen', () => assert.equal(kurzname('60 km hinter Pogačar – Jahresrückblick!'), '60-km-hinter-pogacar-jahresrueckblick'));
test('Text aus dem Feed kann kein HTML einschleusen, dünne Folgen bleiben aus der Sitemap', () => {
  const f = { id: 'x', titel: 'A <script>alert(1)</script>', zusatz: '', datum: '2026-12-24T05:00:00.000Z', minuten: 5, nummer: 1, link: 'https://x.ch', video: null, slug: 'a', stand: '2026-12-26', inhalt: textLesen('Hallo &lt;img src=x onerror=1&gt; Welt', 'A') };
  const h = folgenseite(f);
  assert.ok(!h.includes('<script>alert') && !h.includes('<img src=x') && h.includes('content="noindex"'));
  assert.ok(!sitemap([f]).includes('folgen/a/'));
});
test('Spotify-Link führt zu unserem Podcast', async () => { const { L } = await import('../skripte/seite.mjs'); assert.equal(L.spotify, 'https://open.spotify.com/show/5HGg3O9wFK6GkP3p5HsyuJ'); });
