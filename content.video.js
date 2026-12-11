// ============ EDIT THIS FILE to change the 360 VIDEO tour (video.html + the landing page) ============
// - video: path to a 360 video (equirectangular MP4 (H.264), 2:1 ratio; 2880x1440 plays well on phones, incl. iPhone).
//   Put your files in media/videos/ (same names) or change the paths below.
//   Each entry is one video; visitors switch between them from the menu.
// - thumb: card picture (~720x450 JPG in media/images/). Make one with:
//   ffmpeg -ss 3 -i media/videos/tour1.mp4 -frames:v 1 -vf scale=720:-1 media/images/tour1.jpg
// - blurb: one line shown on the landing-page card.
// - Keep videos small (compress, 30-100 MB) so free hosting loads them fast.
export const exhibition = {
  title: '360° Video Exhibition',
  subtitle: 'Immersive video tours',
  intro: 'Press play, then drag to look around inside the video.',
  hint: 'Press play · drag to look around',
  listTitle: 'Step inside the footage',
  listText: 'Each film is a full 360° scene. Press play, then look wherever you like.',
  start: 'video1',
  halls: [
    { id: 'video1', name: 'Tour 1', video: 'media/videos/tour1.mp4', thumb: 'media/images/tour1.jpg', blurb: 'A ride through the city, in every direction.' },
    { id: 'video2', name: 'Tour 2', video: 'media/videos/tour2.mp4', thumb: 'media/images/tour2.jpg', blurb: 'A timelapse over a lake, wherever you look.' },
  ],
};
