import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { seite } from '../skripte/seite.mjs';

const json = async (n) => JSON.parse(await readFile(new URL(`../daten/${n}.json`, import.meta.url), 'utf8'));

test('Teamwechsel eines Gastes erscheint erst ab dem Stichtag', async () => {
  const folgen = await json('folgen');
  const gast = { name: 'Test', rolle: 'Altes Team', danach: { ab: '2027-01-01', rolle: 'Neues Team' }, satz: 'Satz', folge: folgen[0].id };
  assert.match(seite(folgen, [], [], [], [gast], null, '2026-12-31'), /Altes Team/);
  assert.match(seite(folgen, [], [], [], [gast], null, '2027-01-01'), /Neues Team/);
});

test('Jeder Gast führt zu einer Folge, die es gibt', async () => {
  const ids = new Set((await json('folgen')).map((f) => f.id));
  for (const g of await json('gaeste')) assert.ok(ids.has(g.folge), g.name);
});
