// ============ EDIT THIS FILE to change the PHOTO tour (index.html) ============
// - pano: path to a 360 photo (equirectangular JPG, 2:1 ratio, max ~4096x2048).
//   Replace files in media/panos/ (same name) or change the path.
// - links: arrows that walk to another hall. yaw = left/right angle (-180..180),
//   pitch = up/down angle (-90..90). Tip: drag the view, press F12 and run
//   `window.__psv.getPosition()` in the console to read yaw/pitch (radians) —
//   multiply by 57.3 for degrees.
// - spots: info buttons. Optional image (media/images/..) and video (mp4).
// - Colors/fonts: top of style.css.
export const exhibition = {
  title: 'Virtual Exhibition',
  subtitle: 'A 360° walk-through',
  intro: 'Drag to look around, click the arrows to move between halls, and tap the glowing dots to read more.',
  start: 'hall1',
  halls: [
    {
      id: 'hall1', name: 'Entrance Hall', pano: 'media/panos/hall1.jpg',
      links: [{ to: 'hall2', yaw: 90, pitch: -10, label: 'Gallery' }],
      spots: [
        { yaw: 0, pitch: 0, title: 'Welcome', text: 'Replace this text with your own description.' },
        { yaw: 180, pitch: 5, title: 'About this hall', text: 'Add a photo with the image field, or a video with the video field.' },
      ],
    },
    {
      id: 'hall2', name: 'Gallery', pano: 'media/panos/hall2.jpg',
      links: [
        { to: 'hall1', yaw: -90, pitch: -10, label: 'Entrance' },
        { to: 'hall3', yaw: 90, pitch: -10, label: 'Archive' },
      ],
      spots: [
        { yaw: 20, pitch: 0, title: 'Featured item', text: 'Describe the item shown here.' },
        { yaw: 200, pitch: 0, title: 'Did you know?', text: 'Any short fact or story.' },
      ],
    },
    {
      id: 'hall3', name: 'Archive', pano: 'media/panos/hall3.jpg',
      links: [{ to: 'hall2', yaw: -90, pitch: -10, label: 'Gallery' }],
      spots: [
        { yaw: 0, pitch: 0, title: 'The archive', text: 'Describe this room.' },
        { yaw: 150, pitch: 0, title: 'Collection', text: 'Another description.' },
      ],
    },
  ],
};
