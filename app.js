import { createIcons, ArrowLeft, ArrowRight, CalendarDays, Folder, Image, LockKeyhole, Maximize2, RefreshCw, Snowflake, Sparkles, Star, X } from 'lucide';
import { CALENDAR_YEAR, LAST_DAY, dayFromFilename, isDayUnlocked, parseTitles, unlockedDay } from './calendar.js';
import titlesText from './titles.txt?raw';

const icons = { ArrowLeft, ArrowRight, CalendarDays, Folder, Image, LockKeyhole, Maximize2, RefreshCw, Snowflake, Sparkles, Star, X };
const element = (id) => document.getElementById(id);
const dayFormatter = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
const titles = parseTitles(titlesText);
const projectImageUrls = import.meta.glob('./images/*.{avif,gif,jpg,jpeg,png,webp,AVIF,GIF,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
});
let album = null;
let projectError = '';
try {
  const files = Object.entries(projectImageUrls).map(([path, url]) => ({ name: path.split('/').pop(), url }));
  album = { name: 'images', images: collectImages(files) };
} catch (error) {
  album = { name: 'images', images: [] };
  projectError = error.message;
}
let selectedDay = Math.max(1, unlockedDay());
let lastUnlocked = unlockedDay();
let photoUrl = null;
let displayedFile = null;

function showStatus(message = '') {
  element('status-message').textContent = message;
}

function refreshIcons() {
  createIcons({ icons });
}

function renderCalendar(now) {
  const available = unlockedDay(now);
  const grid = element('days-grid');
  if (!grid.children.length) {
    for (let day = 1; day <= LAST_DAY; day += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'day-button';
      button.dataset.day = day;
      button.addEventListener('click', () => selectDay(day));
      grid.append(button);
    }
  }

  for (const button of grid.children) {
    const day = Number(button.dataset.day);
    const unlocked = isDayUnlocked(day, now);
    button.disabled = !unlocked;
    button.setAttribute('aria-pressed', String(day === selectedDay && unlocked));
    const isToday = now.getFullYear() === CALENDAR_YEAR && now.getMonth() === 11 && now.getDate() === day;
    if (isToday) button.setAttribute('aria-current', 'date');
    else button.removeAttribute('aria-current');
    button.setAttribute('aria-label', `December ${day}${unlocked ? '' : `, locked until December ${day}, ${CALENDAR_YEAR}`}`);
    button.title = unlocked ? `December ${day}` : `Opens December ${day}, ${CALENDAR_YEAR}`;
    button.replaceChildren(document.createTextNode(String(day).padStart(2, '0')));
    if (!unlocked) {
      const lock = document.createElement('i');
      lock.dataset.lucide = 'lock-keyhole';
      button.append(lock);
    } else if (album?.images.some((image) => image.day === day)) {
      const dot = document.createElement('span');
      dot.className = 'photo-dot';
      dot.setAttribute('aria-hidden', 'true');
      button.append(dot);
    }
  }

  element('progress-count').textContent = `${available} / ${LAST_DAY}`;
  element('progress-label').textContent = available === 24 ? 'Every moment, unwrapped' : available === 0 ? 'A little anticipation' : '';
  element('progress-fill').style.width = `${available / LAST_DAY * 100}%`;
  element('progress-track').setAttribute('aria-valuenow', available);
  const remaining = LAST_DAY - available;
  element('countdown-label').textContent = available === 0 ? `The first moment opens December 1, ${CALENDAR_YEAR}` : remaining === 0 ? 'The whole album is yours to revisit' : `${remaining} ${remaining === 1 ? 'day' : 'days'} until Christmas Eve`;
  element('go-today').disabled = available === 0;
}

function clearPhoto() {
  element('photo-dialog').close();
  element('full-photo').removeAttribute('src');
  element('daily-photo').removeAttribute('src');
  photoUrl = null;
  displayedFile = null;
}

function renderPhoto(now) {
  const unlocked = isDayUnlocked(selectedDay, now);
  const image = unlocked ? album?.images.find((item) => item.day === selectedDay) : null;
  const stage = element('photo-stage');
  const photo = element('daily-photo');
  const hasPhoto = Boolean(image);
  const title = image ? titles.get(selectedDay) || '' : '';
  element('photo-title').textContent = title;
  element('photo-title').hidden = !title;
  element('empty-state').hidden = hasPhoto;
  photo.hidden = !hasPhoto;
  element('expand-photo').hidden = !hasPhoto;
  stage.classList.toggle('has-photo', hasPhoto);

  if (image) {
    if (displayedFile !== image.file) {
      clearPhoto();
      displayedFile = image.file;
      photoUrl = image.file.url;
      photo.src = photoUrl;
    }
    photo.alt = `Photo for December ${selectedDay}, ${CALENDAR_YEAR}`;
  } else {
    if (photoUrl) clearPhoto();
    element('empty-title').textContent = !unlocked ? 'A little anticipation' : 'A moment still to come';
    element('empty-detail').textContent = !unlocked ? `Opens December 1, ${CALENDAR_YEAR}` : `No photo for December ${selectedDay}`;
  }
}

function render() {
  const now = new Date();
  const available = unlockedDay(now);
  if (!isDayUnlocked(selectedDay, now)) selectedDay = Math.max(1, available);
  element('photo-date').textContent = `December ${selectedDay}`;
  element('weekday').textContent = dayFormatter.format(new Date(CALENDAR_YEAR, 11, selectedDay));
  element('photo-number').textContent = String(selectedDay).padStart(2, '0');
  element('previous-day').disabled = !isDayUnlocked(selectedDay - 1, now);
  element('next-day').disabled = !isDayUnlocked(selectedDay + 1, now);
  element('folder-name').textContent = album.name;
  element('folder-detail').textContent = `${album.images.length} ${album.images.length === 1 ? 'photo' : 'photos'} in the project folder`;
  renderCalendar(now);
  renderPhoto(now);
  refreshIcons();
}

function selectDay(day) {
  if (!isDayUnlocked(day)) return;
  selectedDay = day;
  render();
}

function collectImages(files) {
  const images = [];
  const seenDays = new Set();
  for (const file of files) {
    const day = dayFromFilename(file.name);
    if (day === null) continue;
    if (seenDays.has(day)) throw new Error(`More than one image is named for December ${day}. Keep one image per date in the images folder.`);
    seenDays.add(day);
    images.push({ day, file });
  }
  if (!images.length) throw new Error('No dated images found. Use names such as dec-01-2026.png, 01.jpg, or 2026-12-01.jpg. PNG, JPEG, WebP, GIF, and AVIF are supported.');
  return images.sort((first, second) => first.day - second.day);
}

element('refresh-folder').addEventListener('click', () => window.location.reload());
element('previous-day').addEventListener('click', () => selectDay(selectedDay - 1));
element('next-day').addEventListener('click', () => selectDay(selectedDay + 1));
element('go-today').addEventListener('click', () => selectDay(unlockedDay()));
element('expand-photo').addEventListener('click', () => {
  if (!photoUrl || !isDayUnlocked(selectedDay)) return;
  element('full-photo').src = photoUrl;
  element('full-photo').alt = element('daily-photo').alt;
  element('photo-dialog').showModal();
});
element('close-photo').addEventListener('click', () => element('photo-dialog').close());
element('photo-dialog').addEventListener('click', (event) => {
  if (event.target === element('photo-dialog')) element('photo-dialog').close();
});
element('daily-photo').addEventListener('error', () => {
  element('daily-photo').hidden = true;
  element('empty-state').hidden = false;
  element('expand-photo').hidden = true;
  element('empty-title').textContent = 'This photo could not be opened';
  element('empty-detail').textContent = 'The image may be damaged or unsupported by this browser.';
});
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('button, input, dialog')) return;
  if (event.key === 'ArrowLeft') selectDay(selectedDay - 1);
  if (event.key === 'ArrowRight') selectDay(selectedDay + 1);
});

function checkDate() {
  const available = unlockedDay();
  if (available !== lastUnlocked) {
    const wasLatest = selectedDay === Math.max(1, lastUnlocked);
    lastUnlocked = available;
    if (wasLatest) selectedDay = Math.max(1, available);
    render();
  }
}

render();
if (projectError) showStatus(projectError);
window.setInterval(checkDate, 1000);
window.addEventListener('focus', checkDate);
document.addEventListener('visibilitychange', checkDate);