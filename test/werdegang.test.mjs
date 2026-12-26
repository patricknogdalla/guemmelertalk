import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { seite } from '../skripte/seite.mjs';

const lesen = async (d) => JSON.parse(await readFile(new URL(`../daten/${d}.json`, import.meta.url), 'utf8'));
const folgen = await lesen('folgen'), html = seite(folgen, [], [], [], [], await lesen('geschichte'));

test('«Wie alles anfing» steht ohne Skript fertig da: alle Stationen und die richtige Folgenzahl, nichts abgedunkelt', () => {
  const ohne = html.replace(/<script>[\s\S]*?<\/script>/g, '');
  assert.match(ohne, /<div class="werdegang" id="geschichte">/);
  assert.match(ohne, new RegExp(`<b class="zahl">${folgen.length}</b> Folgen später`));
  assert.doesNotMatch(ohne, /class="[^"]*\bfahrt\b/);
});

test('Der Bär für den Zeitstrahl bleibt klein, unter 120 KB', async () => {
  assert.ok((await stat(new URL('../bilder/baer-fahrt.webp', import.meta.url))).size < 120_000);
});
