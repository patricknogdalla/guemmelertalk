import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { seite, impressum } from '../skripte/seite.mjs';

const html = seite(JSON.parse(await readFile(new URL('../daten/folgen.json', import.meta.url), 'utf8')), []);

test('Der Bär druckt nur die Startseite', () => {
  assert.match(html, /auftakt-platte/);
  assert.doesNotMatch(impressum(), /auftakt/);
});

test('Skripte gültig, Dateien klein: Bär unter 400 KB, alle drei Schlaufen zusammen unter 1,2 MB', async () => {
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(code);
  const gross = async (d) => (await stat(new URL(`../bilder/${d}`, import.meta.url))).size;
  assert.ok(await gross('auftakt-baer-gerade.webp') < 400_000);
  const drei = await Promise.all(['aldo', 'micha', 'patrick'].map((n) => gross(`lauf-${n}.mp4`)));
  assert.ok(drei.reduce((a, b) => a + b) < 1_200_000, String(drei));
});

test('Die Schlaufen stehen nicht im HTML, sie werden erst nach dem Laden der Seite geholt', () => {
  assert.doesNotMatch(html.replace(/<script>[\s\S]*?<\/script>/g, ''), /lauf-|<video/);
});

test('Der Bär lädt vor der Schrift, die Bilder darunter warten: sonst fällt der Auftakt im Handynetz aus', () => {
  assert.ok(html.indexOf("baer.src = 'bilder/auftakt-baer-gerade.webp'") < html.indexOf('rel="stylesheet"'));
  for (const n of ['aldo', 'micha', 'patrick']) {
    assert.match(html, new RegExp(`src="bilder/druck-${n}\\.webp"[^>]*loading="lazy"`));
    assert.match(html, new RegExp(`class="foto" data-src="bilder/${n}\\.webp"`));
  }
});
