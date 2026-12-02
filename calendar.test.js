import test from 'node:test';
import assert from 'node:assert/strict';
import { dayFromFilename, isDayUnlocked, parseTitles, unlockedDay } from './calendar.js';

test('only dates through today unlock, using the local calendar', () => {
  const today = new Date(2026, 11, 7, 0, 0, 0);
  assert.equal(unlockedDay(today), 7);
  assert.equal(isDayUnlocked(1, today), true);
  assert.equal(isDayUnlocked(7, today), true);
  assert.equal(isDayUnlocked(8, today), false);
  assert.equal(isDayUnlocked(0, today), false);
  assert.equal(isDayUnlocked(1.5, today), false);
  assert.equal(isDayUnlocked(25, today), false);
});

test('the first door opens at December 1 local midnight', () => {
  assert.equal(unlockedDay(new Date(2026, 10, 30, 23, 59, 59)), 0);
  assert.equal(unlockedDay(new Date(2026, 11, 1, 0, 0, 0)), 1);
});

test('all 24 dates stay available after Christmas and in later years', () => {
  assert.equal(unlockedDay(new Date(2026, 11, 24)), 24);
  assert.equal(unlockedDay(new Date(2026, 11, 31)), 24);
  assert.equal(unlockedDay(new Date(2027, 0, 1)), 24);
  assert.equal(unlockedDay(new Date(2025, 11, 24)), 0);
});

test('recognizes numbered and ISO-dated image filenames', () => {
  for (const filename of ['1.jpg', '01.jpeg', '01.PNG', '2026-12-01.webp', 'photos/01.avif', '01.gif', 'dec-01-2026.png', 'images/DEC-1-2026.JPG']) {
    assert.equal(dayFromFilename(filename), 1, filename);
  }
  assert.equal(dayFromFilename('24.jpg'), 24);
  assert.equal(dayFromFilename('dec-24-2026.png'), 24);
});

test('ignores invalid dates, other years, unrelated files, and unsupported formats', () => {
  for (const filename of ['00.jpg', '25.jpg', '2025-12-01.jpg', '2026-11-01.jpg', 'holiday.jpg', '01.txt', '01.svg', '01.jpg.exe', 'dec-01-2025.png', 'dec-25-2026.png']) {
    assert.equal(dayFromFilename(filename), null, filename);
  }
});

test('reads image titles by date, preserving colons within a title', () => {
  const titles = parseTitles('Dec-01-2026: coffee time\r\n dec-02-2026: Morning: a fresh start \r\n');
  assert.equal(titles.get(1), 'coffee time');
  assert.equal(titles.get(2), 'Morning: a fresh start');
  assert.equal(titles.get(3), undefined);
});

test('ignores invalid title dates, empty titles, and malformed lines', () => {
  const titles = parseTitles('\nNo date\nDec-01-2025: wrong year\nDec-25-2026: outside calendar\nDec-00-2026: invalid\nDec-02-2026: \n');
  assert.equal(titles.size, 0);
});