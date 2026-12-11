// ============ EDIT THIS FILE to change the PHOTO tour (tour.html + the landing page) ============
// The sample below uses real museum panoramas (Estonian Mining Museum, CC BY-SA 4.0, via Wikimedia
// Commons). Replace them with your own and update `credits`.
// - cover / coverMobile: still hero picture of the landing page (media/images/).
// - hero360 / hero360Mobile: live 360 hero background (4096x2048 / 2048x1024 JPG). Remove both for a still hero.
// - pano: path to a 360 photo (equirectangular JPG, 2:1 ratio, max ~4096x2048) in media/panos/.
// - thumb: card picture (~720x450 JPG, media/images/). Keeps the menu fast.
// - blurb: one line on the landing-page card.
// - links: arrows that walk to another hall. yaw = left/right angle (-180..180),
//   pitch = up/down angle (-90..90). Tip: drag the view, press F12 and run
//   `window.__psv.getPosition()` in the console to read yaw/pitch (radians); x 57.3 = degrees.
// - spots: info buttons. Optional image (media/images/..) and video (mp4).
// - Colors/fonts: top of css/base.css.
export const exhibition = {
  title: 'Estonian Mining Museum',
  subtitle: 'A 360° virtual visit',
  intro: 'Walk through the visitor centre, descend into the underground galleries and step inside a miner’s home. Look in every direction and tap the markers to learn more.',
  hint: 'Drag to look around · tap arrows to move',
  cover: 'media/images/cover.jpg',
  coverMobile: 'media/images/cover-sm.jpg',
  hero360: 'media/images/hero360.jpg',
  hero360Mobile: 'media/images/hero360-sm.jpg',
  credits: 'Sample panoramas: Estonian Mining Museum, CC BY-SA 4.0, via Wikimedia Commons. Replace with your own media.',
  listTitle: 'Explore the museum',
  listText: 'Pick any space to enter it directly, or start at the lobby and wander.',
  start: 'lobby',
  halls: [
    {
      id: 'lobby', name: 'Visitor Centre Lobby', pano: 'media/panos/lobby.jpg', thumb: 'media/images/lobby.jpg',
      blurb: 'Reception, display cases and the way down to the mine.',
      links: [
        { to: 'underground', yaw: -130, pitch: -18, label: 'Underground galleries' },
        { to: 'apartment', yaw: 105, pitch: -18, label: 'Miner’s apartment' },
      ],
      spots: [
        { yaw: -2, pitch: -8, title: 'Reception', text: 'Visitors check in at the reception desk, where lockers and information are close at hand.' },
        { yaw: 36, pitch: -4, title: 'Display cases', text: 'Cases along the wall show objects and tools from the museum’s collection.' },
        { yaw: -17, pitch: 22, title: 'Mezzanine', text: 'A glass-sided walkway runs above the lobby and gives a view down into the hall.' },
      ],
    },
    {
      id: 'underground', name: 'Underground Galleries', pano: 'media/panos/underground.jpg', thumb: 'media/images/underground.jpg',
      blurb: 'Walk the tunnels and meet the machines that worked them.',
      links: [{ to: 'lobby', yaw: 110, pitch: -8, label: 'Back to the lobby' }],
      spots: [
        { yaw: -137, pitch: -8, title: 'Guided group', text: 'Visitors tour the tunnels in helmets and work jackets, led by a guide.' },
        { yaw: 70, pitch: -15, title: 'Loading machine', text: 'A heavy loader of the kind used to move broken rock underground.' },
        { yaw: -4, pitch: -6, title: 'Rock face', text: 'The tunnel walls show the layers of rock the miners cut through.' },
      ],
    },
    {
      id: 'apartment', name: 'Miner’s Apartment', pano: 'media/panos/apartment.jpg', thumb: 'media/images/apartment.jpg',
      blurb: 'A mining family’s home, furnished as it was.',
      links: [{ to: 'lobby', yaw: 111, pitch: -6, label: 'Back to the lobby' }],
      spots: [
        { yaw: -90, pitch: -5, title: 'Living room', text: 'A cosy living room with a period TV, sideboard and armchair.' },
        { yaw: 15, pitch: -18, title: 'Kitchen', text: 'A laid table in the kitchen, with a small stove and fridge beside it.' },
        { yaw: -45, pitch: 3, title: 'Information panel', text: 'Wall panels explain who lived in homes like this and how.' },
      ],
    },
  ],
};
