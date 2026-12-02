export const CALENDAR_YEAR = 2026;
export const LAST_DAY = 24;

export function unlockedDay(now = new Date()) {
  if (now.getFullYear() < CALENDAR_YEAR) return 0;
  if (now.getFullYear() > CALENDAR_YEAR) return LAST_DAY;
  if (now.getMonth() < 11) return 0;
  return Math.min(now.getDate(), LAST_DAY);
}

export function isDayUnlocked(day, now = new Date()) {
  return Number.isInteger(day) && day >= 1 && day <= unlockedDay(now);
}

export function dayFromFilename(filename) {
  const basename = filename.split(/[\\/]/).pop();
  const match = /^(?:(?:(\d{4})-12-)?(\d{1,2})|dec-(\d{1,2})-(\d{4}))\.(?:avif|gif|jpe?g|png|webp)$/i.exec(basename);
  if (!match) return null;
  const year = match[1] || match[4];
  if (year && Number(year) !== CALENDAR_YEAR) return null;
  const day = Number(match[2] || match[3]);
  return day >= 1 && day <= LAST_DAY ? day : null;
}

export function parseTitles(text) {
  const titles = new Map();
  for (const line of text.split(/\r?\n/)) {
    const separator = line.indexOf(':');
    if (separator < 0) continue;
    const date = line.slice(0, separator).trim();
    const day = dayFromFilename(`${date}.png`);
    const title = line.slice(separator + 1).trim();
    if (day !== null && title) titles.set(day, title);
  }
  return titles;
}