import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { VirtualTourPlugin } from '@photo-sphere-viewer/virtual-tour-plugin';

const $ = (id) => document.getElementById(id);
const deg = (n) => `${n}deg`;

function showNotice(msg) { const n = $('notice'); n.textContent = msg; n.hidden = false; }

function setupShell(ex, onPick) {
  document.title = ex.title;
  $('siteTitle').textContent = ex.title;
  $('introTitle').textContent = ex.title;
  $('introSub').textContent = ex.subtitle;
  $('introText').textContent = ex.intro;
  if (sessionStorage.getItem('intro-seen')) $('intro').hidden = true;
  $('startBtn').addEventListener('click', () => { $('intro').hidden = true; sessionStorage.setItem('intro-seen', '1'); });
  const menu = $('hallMenu');
  for (const h of ex.halls) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = h.id;
    const img = document.createElement('img');
    img.alt = ''; img.loading = 'lazy'; if (h.thumb || h.pano) img.src = h.thumb || h.pano;
    const t = document.createElement('span'); t.textContent = h.name;
    const here = document.createElement('small'); here.textContent = 'You are here';
    b.append(img, t, here);
    b.addEventListener('click', () => onPick(h.id));
    menu.append(b);
  }
  return (id) => menu.querySelectorAll('button').forEach((b) => b.toggleAttribute('aria-current', b.dataset.id === id));
}

function setupPanel(viewerEl) {
  const panel = $('infoPanel');
  const close = () => { if (panel.hidden) return; panel.hidden = true; viewerEl.focus(); };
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
      panel.hidden = false; $('panelClose').focus();
    },
  };
}

export function bootPhotos(ex) {
  const nodes = ex.halls.map((h) => ({
    id: h.id, name: h.name, panorama: h.pano, thumbnail: h.thumb || h.pano,
    links: (h.links ?? []).map((l) => ({ nodeId: l.to, name: l.label, position: { yaw: deg(l.yaw), pitch: deg(l.pitch) } })),
    markers: (h.spots ?? []).map((s, i) => ({
      id: `${h.id}-${i}`, position: { yaw: deg(s.yaw), pitch: deg(s.pitch) },
      html: '<span class="dot"></span>', size: { width: 32, height: 32 }, tooltip: s.title, data: s,
    })),
  }));
  const viewer = new Viewer({
    container: $('viewer'), navbar: ['zoom', 'move', 'fullscreen'], touchmoveTwoFingers: false,
    plugins: [MarkersPlugin, [VirtualTourPlugin, { nodes, startNodeId: ex.start, renderMode: '3d', preload: true }]],
  });
  window.__psv = viewer;
  const tour = viewer.getPlugin(VirtualTourPlugin);
  const panel = setupPanel($('viewer'));
  const mark = setupShell(ex, (id) => tour.setCurrentNode(id));
  mark(ex.start);
  viewer.getPlugin(MarkersPlugin).addEventListener('select-marker', (e) => panel.open(e.marker.data.data));
  tour.addEventListener('node-changed', (e) => { mark(e.node.id); panel.close(); });
  viewer.addEventListener('panorama-error', () => showNotice('Could not load this hall\'s image. Check the file path in content.photos.js.'));
}

export async function bootVideo(ex) {
  const [{ EquirectangularVideoAdapter }, { VideoPlugin }] = await Promise.all([
    import('@photo-sphere-viewer/equirectangular-video-adapter'),
    import('@photo-sphere-viewer/video-plugin'),
  ]);
  const byId = Object.fromEntries(ex.halls.map((h) => [h.id, h]));
  const viewer = new Viewer({
    container: $('viewer'), navbar: ['videoPlay', 'videoVolume', 'videoTime', 'zoom', 'move', 'fullscreen'],
    adapter: [EquirectangularVideoAdapter, { muted: false }],
    panorama: { source: byId[ex.start].video },
    plugins: [[VideoPlugin, { progressbar: true, bigbutton: true }]],
  });
  window.__psv = viewer;
  const mark = setupShell(ex, (id) => { mark(id); viewer.setPanorama({ source: byId[id].video }); });
  mark(ex.start);
  viewer.addEventListener('panorama-error', () => showNotice('Could not load this video. Put your 360 video in media/videos/ and check the path in content.video.js.'));
}
