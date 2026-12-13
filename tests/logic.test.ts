import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calendarFor, easter, pascha, season } from '../lib/calendar.ts';
import { prayerLibrary, prayerOfTheDay, saintSpotlight, saintsFor, matches } from '../lib/queries.ts';
import { beadAfter, mysteryFor } from '../lib/rosary.ts';

const load = (name: string) => JSON.parse(readFileSync(new URL(`../assets/seed/${name}.json`, import.meta.url), 'utf8'));
const prayers = load('prayers');
const saints = load('saints');
const events = load('calendar');
const ymd = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const on = (y: number, m: number, d: number) => new Date(y, m - 1, d);

test('Easter and Pascha match published dates', () => {
  assert.deepEqual([2025, 2026, 2027].map((y) => ymd(easter(y))), ['2025-4-20', '2026-4-5', '2027-3-28']);
  assert.deepEqual([2025, 2026, 2027].map((y) => ymd(pascha(y))), ['2025-4-20', '2026-4-12', '2027-5-2']);
});

test('western seasons', () => {
  assert.equal(season('catholic', on(2026, 11, 28)), 'ordinary');
  assert.equal(season('catholic', on(2026, 11, 29)), 'advent'); // First Sunday of Advent 2026
  assert.equal(season('catholic', on(2026, 12, 25)), 'christmas');
  assert.equal(season('catholic', on(2027, 1, 10)), 'christmas'); // Baptism of the Lord
  assert.equal(season('catholic', on(2027, 1, 11)), 'ordinary');
  assert.equal(season('catholic', on(2027, 2, 10)), 'lent'); // Ash Wednesday
  assert.equal(season('catholic', on(2027, 3, 28)), 'easter');
});

test('orthodox seasons follow the Julian calendar', () => {
  assert.equal(season('orthodox', on(2026, 12, 13)), 'advent'); // Nativity fast
  assert.equal(season('orthodox', on(2027, 1, 7)), 'christmas');
  assert.equal(season('orthodox', on(2027, 3, 15)), 'lent'); // Clean Monday
});

test('calendar lists upcoming feasts in date order for every tradition', () => {
  for (const tradition of ['catholic', 'orthodox']) {
    const { upcoming } = calendarFor(tradition, 'en', events, (k) => k, on(2026, 12, 13));
    assert.equal(upcoming.length, 15);
    assert.ok(upcoming.every((e, i) => i === 0 || upcoming[i - 1].on <= e.on));
    assert.ok(upcoming[0].on >= on(2026, 12, 13));
  }
  const christmas = calendarFor('orthodox', 'en', events, (k) => k, on(2027, 1, 7)).today;
  assert.deepEqual(christmas.map((e) => e.title), ['orth_nativity']);
});

test('every language and tradition has a prayer of the day and a saint', () => {
  const languages = [...new Set<string>(prayers.map((p: any) => p.language))].concat('xx');
  for (const lang of languages) {
    for (const tradition of ['catholic', 'orthodox', 'protestant', 'anglican', 'general']) {
      assert.ok(prayerOfTheDay(prayers, lang, tradition, on(2026, 12, 13)), `prayer ${lang} ${tradition}`);
      assert.ok(prayerLibrary(prayers, lang, tradition).prayers.length, `library ${lang} ${tradition}`);
      assert.ok(saintSpotlight(saints, lang, tradition, on(2026, 12, 13)), `saint ${lang} ${tradition}`);
    }
  }
  assert.ok(saintsFor(saints, 'en', 'general', 'francis').length);
});

test('tradition filter', () => {
  assert.ok(matches('catholic,anglican', 'anglican'));
  assert.ok(!matches('catholic', 'orthodox'));
  assert.ok(matches('all', 'orthodox'));
  assert.ok(matches('catholic', 'general'));
});

test('a rosary is five decades of twelve beads', () => {
  let pos = { decade: 0, bead: 0, finished: false };
  let steps = 0;
  while (!pos.finished) { pos = beadAfter(pos); steps++; }
  assert.equal(steps, 60);
  assert.equal(mysteryFor(on(2026, 12, 13).getDay()), 'glorious'); // Sunday
});
