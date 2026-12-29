import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { seite, L } from '../skripte/seite.mjs';
import { folgenseite } from '../skripte/folgenseiten.mjs';

const folgen = JSON.parse(await readFile(new URL('../daten/folgen.json', import.meta.url), 'utf8'));
const html = seite(folgen, []);

test('Jede Folgenkarte führt auf die eigene Seite der Folge, im gleichen Fenster', () => {
  const karten = [...html.matchAll(/<a class="karte" ([^>]*)>/g)].map((m) => m[1]);
  assert.equal(karten.length, folgen.length);
  karten.forEach((k, i) => { assert.ok(k.includes(`href="folgen/${folgen[i].slug}/"`), k); assert.doesNotMatch(k, /target=/); });
});

test('Ganz oben stehen Spotify, YouTube und Apple Podcasts, vor den drei Fahrern', () => {
  const oben = html.slice(html.indexOf('class="start"'), html.indexOf('class="fahrerfeld"'));
  for (const ziel of [L.spotify, L.youtube, L.apple]) assert.ok(oben.includes(`href="${ziel}"`), ziel);
});

test('Bei der neuesten Folge stehen nur Wege zu dieser Folge, Apple Podcasts nur ganz oben', () => {
  const neu = html.slice(html.indexOf('id="neu"'), html.indexOf('id="unsere-partner"'));
  assert.ok(neu.includes('Folge hören'));
  assert.ok(!neu.includes(L.apple) && !neu.includes(L.instagram));
});

test('Jede Folgenseite lädt nach dem Text auf Instagram ein', () => {
  for (const inhalt of [{ teile: [], kapitel: [] }, { teile: [{ art: 'text', text: 'Hallo' }], kapitel: [] }]) {
    const h = folgenseite({ ...folgen[1], inhalt }, folgen[2], folgen[0]);
    assert.match(h, /<\/article>\s*<aside class="folgt"[\s\S]*instagram\.com\/guemmelertalk[\s\S]*<\/aside>\s*<nav class="weiter"/);
  }
});
