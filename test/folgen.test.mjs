import { test } from 'node:test';
import assert from 'node:assert/strict';
import { podcastLesen, youtubeLesen, verbinden, titelTeilen } from '../skripte/folgen.mjs';

const item = (id, titel, tag) => `<item><title><![CDATA[${titel}]]></title><guid isPermaLink="false">${id}</guid><link>https://x.ch/${id}</link><pubDate>${new Date(tag).toUTCString()}</pubDate><itunes:duration>01:10:00</itunes:duration></item>`;
const video = (id, titel, tag, art = 'watch?v=') => `<entry><yt:videoId>${id}</yt:videoId><title>${titel}</title><link rel="alternate" href="https://www.youtube.com/${art}${id}"/><published>${tag}</published></entry>`;
const feed = [item('b', 'Neu 🎄 | Gast &amp; Co | Gümmeler Talk', '2026-12-24T05:00Z'), item('a', 'Alt | Gümmeler Talk', '2026-12-17T05:00Z')].join('');

test('neueste Folge steht zuoberst und ist nummeriert', () => {
  const f = podcastLesen(feed);
  assert.deepEqual(f.map((x) => [x.id, x.nummer, x.titel, x.minuten]), [['b', 2, 'Neu', 70], ['a', 1, 'Alt', 70]]);
});
test('Titel wird ohne Emojis und Podcastname geteilt', () => assert.deepEqual(titelTeilen('Silber 🥈 | Mathias | Gümmeler Talk'), { titel: 'Silber', zusatz: 'Mathias' }));
test('Shorts werden ignoriert', () => assert.equal(youtubeLesen(video('s', 'x', '2026-12-24T05:00:00Z', 'shorts/')).length, 0));
test('gleicher Titel gewinnt, auch gegen eine frühere Zuordnung', () => {
  const v = youtubeLesen(video('v2', 'Neu | Gast &amp;amp; Co | Gümmeler Talk'.replace('&amp;amp;', '&amp;'), '2026-12-25T20:00:00Z') + video('v1', 'Etwas anderes', '2026-12-24T05:00:00Z'));
  assert.equal(verbinden(podcastLesen(feed), v, { b: 'v1' })[0].video, 'v2');
});
test('YouTube noch nicht da: kein falsches Video', () => {
  const v = youtubeLesen(video('va', 'Alt | Gümmeler Talk', '2026-12-17T05:00:00Z'));
  assert.deepEqual(verbinden(podcastLesen(feed), v).map((x) => x.video), [null, 'va']);
});
test('anderer Titel, aber gleicher Tag', () => assert.equal(verbinden(podcastLesen(feed), youtubeLesen(video('v', 'Ganz anders', '2026-12-24T17:00:00Z')))[0].video, 'v'));
