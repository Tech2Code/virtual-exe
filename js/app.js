import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { VirtualTourPlugin } from '@photo-sphere-viewer/virtual-tour-plugin';
import { icon, hydrateIcons } from './icons.js';

const $ = (id) => document.getElementById(id);
const deg = (n) => `${n}deg`;

// Portrait phones: PSV's default fov is for landscape, so they open zoomed in. Start fully zoomed out with a wider fov.
const phoneView = () => (matchMedia('(max-width: 700px), (pointer: coarse)').matches ? { defaultZoomLvl: 0, maxFov: 110 } : {});
const isPhone = () => matchMedia('(max-width: 700px), (pointer: coarse)').matches;

function showNotice(msg) { const n = $('notice'); n.textContent = msg; n.hidden = false; }

// ?hall=<id> deep-links straight into a hall; unknown ids fall back to ex.start.
function startId(ex) {
  const q = new URLSearchParams(location.search).get('hall');
  return ex.halls.some((h) => h.id === q) ? q : ex.start;
}

// Builds hall menu + top bar. Returns setCurrent(id) to keep them in sync.
function setupShell(ex, first, onPick) {
  hydrateIcons();
  $('siteTitle').textContent = ex.title;
  $('hintText').textContent = ex.hint ?? '';
  $('hint').hidden = !ex.hint;
  const menu = $('hallMenu');
  const list = $('hallList');
  for (const h of ex.halls) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = h.id;
    const img = document.createElement('img');
    img.alt = ''; img.loading = 'lazy'; img.src = h.thumb ?? '';
    const t = document.createElement('span'); t.textContent = h.name;
    const here = document.createElement('small'); here.textContent = 'You are here';
    const txt = document.createElement('div'); txt.append(t, here);
    b.append(img, txt);
    b.addEventListener('click', () => { menu.hidePopover?.(); onPick(h.id); });
    li.append(b); list.append(li);
  }
  const byId = Object.fromEntries(ex.halls.map((h) => [h.id, h]));
  function setCurrent(id) {
    $('hallName').textContent = byId[id].name;
    document.title = `${byId[id].name} · ${ex.title}`;
    list.querySelectorAll('button').forEach((b) => b.toggleAttribute('aria-current', b.dataset.id === id));
    history.replaceState(null, '', `?hall=${encodeURIComponent(id)}`);
  }
  setCurrent(first);
  return setCurrent;
}

function setupPanel(viewerEl) {
  const panel = $('infoPanel');
  let timer;
  const close = () => { clearTimeout(timer); if (panel.hidden) return; panel.hidden = true; viewerEl.focus(); };
  // Auto-hide after a while, but never while the user is reading/touching it or a video is inside.
  const arm = () => { clearTimeout(timer); if (!panel.querySelector('video')) timer = setTimeout(close, 9000); };
  panel.addEventListener('pointerenter', () => clearTimeout(timer));
  panel.addEventListener('pointerleave', arm);
  panel.addEventListener('focusin', () => clearTimeout(timer));
  panel.addEventListener('pointerdown', () => clearTimeout(timer));
  $('panelClose').addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  return {
    close,
    open(spot) {
      $('panelTitle').textContent = spot.title;
      const body = $('panelBody'); body.replaceChildren();
      if (spot.image) { const i = document.createElement('img'); i.src = spot.image; i.alt = spot.title; body.append(i); }
      if (spot.video) { const v = document.createElement('video'); v.src = spot.video; v.controls = true; v.preload = 'metadata'; body.append(v); }
      const p = document.createElement('p'); p.textContent = spot.text ?? ''; body.append(p);
      panel.hidden = false; arm();
    },
  };
}

export function bootPhotos(ex) {
  const first = startId(ex);
  const nodes = ex.halls.map((h) => ({
    id: h.id, name: h.name, panorama: h.pano, thumbnail: h.thumb,
    links: (h.links ?? []).map((l) => ({ nodeId: l.to, name: l.label, position: { yaw: deg(l.yaw), pitch: deg(l.pitch) } })),
    markers: (h.spots ?? []).map((s, i) => ({
      id: `${h.id}-${i}`, position: { yaw: deg(s.yaw), pitch: deg(s.pitch) },
      html: `<span class="dot">${icon('info')}</span>`, size: { width: 36, height: 36 }, tooltip: s.title, data: s,
    })),
  }));
  const viewer = new Viewer({
    container: $('viewer'), navbar: ['zoom', 'move', 'fullscreen'], touchmoveTwoFingers: false, loadingTxt: '', ...phoneView(),
    // preload + fade, no loader overlay: hall changes cross-fade instead of showing a "loading" popup.
    plugins: [MarkersPlugin, [VirtualTourPlugin, { nodes, startNodeId: first, renderMode: '3d', preload: true, ...(isPhone() ? { arrowStyle: { scale: [0.35, 1] } } : {}), transitionOptions: { effect: 'fade', showLoader: false, speed: 1200 } }]],
  });
  window.__psv = viewer;
  const tour = viewer.getPlugin(VirtualTourPlugin);
  const panel = setupPanel($('viewer'));
  const setCurrent = setupShell(ex, first, (id) => tour.setCurrentNode(id));
  viewer.getPlugin(MarkersPlugin).addEventListener('select-marker', (e) => panel.open(e.marker.data));
  tour.addEventListener('node-changed', (e) => { setCurrent(e.node.id); panel.close(); });
  viewer.addEventListener('panorama-error', () => showNotice('Could not load this hall\'s image. Check the file path in content/photos.js.'));
}

export async function bootVideo(ex) {
  const [{ EquirectangularVideoAdapter }, { VideoPlugin }] = await Promise.all([
    import('@photo-sphere-viewer/equirectangular-video-adapter'),
    import('@photo-sphere-viewer/video-plugin'),
  ]);
  const first = startId(ex);
  const byId = Object.fromEntries(ex.halls.map((h) => [h.id, h]));
  const viewer = new Viewer({
    container: $('viewer'), navbar: ['videoPlay', 'videoVolume', 'videoTime', 'zoom', 'move', 'fullscreen'],
    adapter: [EquirectangularVideoAdapter, { muted: false }], loadingTxt: '', ...phoneView(),
    panorama: { source: byId[first].video },
    plugins: [[VideoPlugin, { progressbar: true, bigbutton: true }]],
  });
  window.__psv = viewer;
  // Before play the 360 canvas is empty: show the card thumbnail until the video plays (skipped if a hall has no thumb).
  const stage = $('viewer');
  const video = viewer.getPlugin(VideoPlugin);
  const showPoster = (id) => {
    const thumb = byId[id].thumb;
    stage.style.backgroundImage = thumb ? `url("${thumb}")` : '';
    stage.classList.toggle('waiting', Boolean(thumb));
  };
  showPoster(first);
  video.addEventListener('play-pause', (e) => { if (e.playing) stage.classList.remove('waiting'); });
  // Picking a video from the menu is a clear "play this": start it, which also clears the poster.
  const setCurrent = setupShell(ex, first, async (id) => {
    setCurrent(id); showPoster(id);
    try { await viewer.setPanorama({ source: byId[id].video }, { showLoader: false }); video.play(); } catch { /* panorama-error shows the notice */ }
  });
  viewer.addEventListener('panorama-error', () => showNotice('Could not load this video. Put your 360 video in media/videos/ and check the path in content/video.js.'));
}
