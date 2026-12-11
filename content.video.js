// ============ EDIT THIS FILE to change the 360 VIDEO tour (video.html) ============
// - video: path to a 360 video (equirectangular MP4 (H.264), 2:1 ratio; 2880x1440 plays well on phones, incl. iPhone).
//   Put your files in media/videos/ (same names) or change the paths below.
//   Each entry is one video; visitors switch between them from the menu.
// - thumb: optional preview image shown in the menu (media/images/..).
// - Keep videos small (compress, 30-100 MB) so free hosting loads them fast.
export const exhibition = {
  title: '360° Video Exhibition',
  subtitle: 'Immersive video tours',
  intro: 'Press play, then drag to look around inside the video.',
  start: 'video1',
  halls: [
    { id: 'video1', name: 'Tour 1', video: 'media/videos/tour1.mp4', thumb: 'media/images/tour1.jpg' },
    { id: 'video2', name: 'Tour 2', video: 'media/videos/tour2.mp4', thumb: 'media/images/tour2.jpg' },
  ],
};
