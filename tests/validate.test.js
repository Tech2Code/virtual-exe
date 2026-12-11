import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validate } from '../js/validate.js';
import { exhibition as photos } from '../content/photos.js';
import { exhibition as video } from '../content/video.js';

const yes = () => true;
const no = () => false;
const hall = (id, extra = {}) => ({ id, name: id, pano: `media/panos/${id}.jpg`, links: [], spots: [], ...extra });
const ex = (halls, start = halls[0].id) => ({ title: 't', subtitle: 's', intro: 'i', start, halls });

test('valid content returns []', () => {
  assert.deepEqual(validate(ex([hall('a', { links: [{ to: 'b', yaw: 0, pitch: 0 }] }), hall('b')]), yes), []);
});
test('unknown start id is reported', () => {
  assert.match(validate(ex([hall('a')], 'zzz'), yes).join('\n'), /zzz/);
});
test('link to unknown hall id is reported with both ids', () => {
  const e = validate(ex([hall('a', { links: [{ to: 'nope', yaw: 0, pitch: 0 }] })]), yes).join('\n');
  assert.match(e, /a/); assert.match(e, /nope/);
});
test('missing pano file is reported with its path', () => {
  assert.match(validate(ex([hall('a')]), no).join('\n'), /media\/panos\/a\.jpg/);
});
test('duplicate hall ids are reported', () => {
  assert.match(validate(ex([hall('a'), hall('a')]), yes).join('\n'), /duplicate/i);
});
test('spot without title is reported', () => {
  assert.match(validate(ex([hall('a', { spots: [{ yaw: 0, pitch: 0, text: 'x' }] })]), yes).join('\n'), /title/);
});
test('hall with both pano and video is reported', () => {
  assert.match(validate(ex([hall('a', { video: 'media/videos/a.mp4' })]), yes).join('\n'), /exactly one/);
});
test('hall with neither pano nor video is reported', () => {
  assert.match(validate(ex([{ id: 'a', name: 'a' }]), yes).join('\n'), /exactly one/);
});
test('mixing photo and video halls in one exhibition is reported', () => {
  const v = { id: 'v', name: 'v', video: 'media/videos/v.mp4' };
  assert.match(validate(ex([hall('a'), v]), yes).join('\n'), /mix/i);
});
test('real photo content passes with real files', () => {
  assert.deepEqual(validate(photos, (p) => fs.existsSync(p)), []);
});
test('real video content is structurally valid (video files are user-supplied)', () => {
  assert.deepEqual(validate(video, yes), []);
});

test('missing thumb or cover file is reported with its path', () => {
  const e = { ...ex([hall('a', { thumb: 'media/images/a.jpg' })]), cover: 'media/images/cover.jpg' };
  const out = validate(e, (p) => p.startsWith('media/panos')).join('\n');
  assert.match(out, /media\/images\/a\.jpg/);
  assert.match(out, /media\/images\/cover\.jpg/);
});

test('a video hall without a thumb is flagged', () => {
  const v = { id: 'v', name: 'v', video: 'media/videos/v.mp4' };
  assert.match(validate(ex([v]), yes).join('\n'), /thumb/);
});
