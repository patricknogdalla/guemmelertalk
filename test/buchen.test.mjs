import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { seite, geschichte } from '../skripte/seite.mjs';
import { buchen } from '../skripte/buchen.mjs';
import { sitemap, uebersicht } from '../skripte/folgenseiten.mjs';

const json = async (n) => JSON.parse(await readFile(new URL(`../daten/${n}.json`, import.meta.url), 'utf8'));
const texte = await json('buchen'), folgen = await json('folgen'), html = buchen(folgen, texte);
const start = seite(folgen, await json('partner'));

test('Startseite führt zu beiden Angeboten, und die Sprungziele gibt es', () => {
  for (const ziel of ['events', 'werbung']) {
    assert.ok(start.includes(`href="buchen.html#${ziel}"`), ziel);
    assert.ok(html.includes(`id="${ziel}"`), ziel);
  }
});

const oben = (h) => h.match(/<header>[\s\S]*?<\/header>/)[0];

test('«Buchen und werben» steht auf jeder Seite oben als gleicher Punkt wie die anderen, auch in Unterordnern', async () => {
  const seiten = [start, html, geschichte(folgen, await json('geschichte')), uebersicht(folgen)];
  for (const h of seiten) {
    const punkte = [...oben(h).match(/<nav[\s\S]*<\/nav>/)[0].matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
    assert.deepEqual(punkte.map((p) => p[2]), ['Folgen', 'Über uns', 'Partner', 'Buchen und werben']);
    assert.doesNotMatch(oben(h), /class="knopf/);
  }
  assert.match(oben(start), /<a href="buchen\.html">/);
  assert.match(oben(uebersicht(folgen)), /<a href="\/buchen\.html">/);
  assert.match(sitemap(folgen.map((f) => ({ ...f, inhalt: { teile: [], kapitel: [] } }))), /guemmelertalk\.ch\/buchen\.html/);
});

test('Der Strich steht nur unter dem Bereich, in dem man gerade ist', async () => {
  const aktiv = (h) => [...oben(h).matchAll(/aria-current="(\w+)">([^<]*)</g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(aktiv(start), []);
  assert.deepEqual(aktiv(html), [['page', 'Buchen und werben']]);
  assert.deepEqual(aktiv(geschichte(folgen, await json('geschichte'))), [['true', 'Über uns']]);
  assert.deepEqual(aktiv(uebersicht(folgen)), [['true', 'Folgen']]);
});

test('Beide Anfragen öffnen eine Mail an hallo@ mit Betreff und Fragen', () => {
  const mails = [...html.matchAll(/href="(mailto:[^"]+\?[^"]+)"/g)].map((m) => new URL(m[1].replaceAll('&amp;', '&')));
  assert.equal(mails.length, 2);
  for (const [i, b] of [texte.events, texte.werbung].entries()) {
    assert.equal(mails[i].pathname, 'hallo@guemmelertalk.ch');
    assert.equal(mails[i].searchParams.get('subject'), b.betreff);
    assert.equal(mails[i].searchParams.get('body'), b.mail.join('\r\n'));
  }
});

test('Keine Preise auf der Seite, solange sie nicht freigegeben sind', () => assert.doesNotMatch(html, /CHF|Fr\.\s?\d/));

test('Die Referenz zur Tortour führt zur richtigen Folge', () => {
  const f = folgen.find((x) => x.id === texte.referenz.folge);
  assert.match(f.titel, /TORTOUR 2026/);
  assert.ok(html.includes(`href="folgen/${f.slug}/"`));
});
