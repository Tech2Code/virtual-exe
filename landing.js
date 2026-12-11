import { exhibition as photos } from './content.photos.js';
import { exhibition as video } from './content.video.js';
import { icon, hydrateIcons } from './icons.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

function card(page, hall, isVideo) {
  const a = el('a', 'card'); a.href = `${page}?hall=${encodeURIComponent(hall.id)}`;
  const media = el('div', 'media');
  const img = el('img'); img.alt = ''; img.loading = 'lazy'; if (hall.thumb) img.src = hall.thumb; media.append(img);
  if (isVideo) { const b = el('span', 'badge'); b.innerHTML = icon('video'); b.append('360° video'); media.append(b); }
  const body = el('div', 'body');
  const enter = el('span', 'enter', isVideo ? 'Watch' : 'Enter'); enter.insertAdjacentHTML('beforeend', icon('arrowRight'));
  body.append(el('h3', '', hall.name), el('p', '', hall.blurb ?? ''), enter);
  a.append(media, body);
  return a;
}

function wing(id, ex, page, isVideo) {
  const s = el('section', 'wing'); s.id = id;
  const head = el('header'); head.append(el('h2', '', ex.listTitle ?? ex.title), el('p', '', ex.listText ?? ''));
  const grid = el('div', 'grid'); grid.append(...ex.halls.map((h) => card(page, h, isVideo)));
  s.append(head, grid);
  return s;
}

document.title = photos.title;
$('brandName').textContent = photos.title;
$('footName').textContent = photos.title;
$('heroTitle').textContent = photos.title;
$('heroText').textContent = photos.intro;
if (photos.cover) $('heroImg').src = photos.cover;
const enter = el('a', 'btn btnPrimary', 'Enter the exhibition'); enter.href = `tour.html?hall=${photos.start}`; enter.insertAdjacentHTML('beforeend', icon('arrowRight'));
const vids = el('a', 'btn', '360° videos'); vids.href = '#videos'; vids.insertAdjacentHTML('afterbegin', icon('video'));
$('heroActions').append(enter, vids);
$('main').append(wing('halls', photos, 'tour.html', false), wing('videos', video, 'video.html', true));
hydrateIcons();
