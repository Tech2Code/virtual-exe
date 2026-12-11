import { exhibition as photos } from '../content/photos.js';
import { exhibition as video } from '../content/video.js';
import { icon, hydrateIcons } from './icons.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

function card(page, hall, isVideo) {
  const a = el('a', 'card'); a.href = `${page}?hall=${encodeURIComponent(hall.id)}`;
  const img = el('img'); img.alt = ''; img.loading = 'lazy'; if (hall.thumb) img.src = hall.thumb;
  const info = el('div', 'info'); info.append(el('h3', '', hall.name), el('p', '', hall.blurb ?? ''));
  const go = el('span', 'go'); go.innerHTML = icon('arrowRight');
  a.append(img, info, go);
  if (isVideo) { const b = el('span', 'badge'); b.innerHTML = icon('video'); b.append('360° video'); a.append(b); }
  return a;
}

function wing(id, ex, page, isVideo) {
  const s = el('section', 'wing'); s.id = id;
  const head = el('header'); head.append(el('h2', '', ex.listTitle ?? ex.title), el('p', '', ex.listText ?? ''));
  const grid = el('div', 'grid'); grid.dataset.count = ex.halls.length;
  grid.append(...ex.halls.map((h) => card(page, h, isVideo)));
  s.append(head, grid);
  return s;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

document.title = photos.title;
$('brandName').textContent = photos.title;
$('footName').textContent = photos.title;
$('year').textContent = new Date().getFullYear();
if (photos.credits) $('credits').textContent = photos.credits;
$('heroTitle').textContent = photos.title;
$('heroText').textContent = photos.intro;
const small = matchMedia('(max-width: 800px), (pointer: coarse)').matches; // phones get lighter images
const pick = (full, light) => (small && light) || full;
const cover = pick(photos.cover, photos.coverMobile);
if (cover) $('hero').style.backgroundImage = `url("${cover}")`;
$('navCta').href = `tour.html?hall=${photos.start}`;

const enter = el('a', 'btn btnPrimary', 'Enter the exhibition'); enter.href = `tour.html?hall=${photos.start}`; enter.insertAdjacentHTML('beforeend', icon('arrowRight'));
const vids = el('a', 'btn', 'Watch 360° videos'); vids.href = '#videos'; vids.insertAdjacentHTML('afterbegin', icon('video'));
$('heroActions').append(enter, vids);

for (const [ic, text] of [['pin', plural(photos.halls.length, 'hall')], ['video', plural(video.halls.length, 'video')]]) {
  const li = el('li'); li.innerHTML = icon(ic); li.append(text); $('heroFacts').append(li);
}

$('main').append(wing('halls', photos, 'tour.html', false), wing('videos', video, 'video.html', true));
hydrateIcons();

const bar = $('siteBar');
const onScroll = () => bar.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Live 360 hero: loads after first paint; the cover image is the fallback until (or unless) it is ready.
if (photos.hero360) {
  const start = async () => {
    try {
      const [{ Viewer }, { AutorotatePlugin }] = await Promise.all([
        import('@photo-sphere-viewer/core'),
        import('@photo-sphere-viewer/autorotate-plugin'),
      ]);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const viewer = new Viewer({
        container: $('heroViewer'), panorama: pick(photos.hero360, photos.hero360Mobile), navbar: false, mousewheel: false,
        defaultYaw: '40deg', defaultPitch: '-4deg', defaultZoomLvl: 20, loadingImg: null, loadingTxt: '',
        plugins: reduce ? [] : [[AutorotatePlugin, { autorotateSpeed: '0.7rpm', autostartDelay: 0, autostartOnIdle: false }]],
      });
      viewer.addEventListener('ready', () => $('heroViewer').classList.add('live'), { once: true });
    } catch { /* cover image stays as the hero */ }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1500 });
  else setTimeout(start, 200);
}
