// Checks an exhibition object; returns a list of problems (empty = OK).
export function validate(exhibition, fileExists) {
  const errors = [];
  const halls = exhibition.halls ?? [];
  const ids = new Set();
  const kinds = new Set();

  for (const h of halls) {
    if (ids.has(h.id)) errors.push(`duplicate hall id "${h.id}"`);
    ids.add(h.id);
    if (!h.name) errors.push(`hall "${h.id}" has no name`);
    if (Boolean(h.pano) === Boolean(h.video)) errors.push(`hall "${h.id}" needs exactly one of pano or video`);
    if (h.video && !h.thumb) errors.push(`hall "${h.id}": video halls need a thumb (shown before play)`);
    const file = h.pano || h.video;
    if (file) {
      kinds.add(h.pano ? 'pano' : 'video');
      if (!fileExists(file)) errors.push(`hall "${h.id}": file not found: ${file}`);
    }
  }
  if (kinds.size > 1) errors.push('cannot mix photo and video halls in one exhibition (use separate pages)');
  for (const f of [exhibition.cover, exhibition.hero360, exhibition.hero360Mobile, exhibition.coverMobile, ...halls.map((h) => h.thumb)]) {
    if (f && !fileExists(f)) errors.push(`file not found: ${f}`);
  }
  if (!ids.has(exhibition.start)) errors.push(`start hall "${exhibition.start}" does not exist`);

  for (const h of halls) {
    for (const l of h.links ?? []) {
      if (!ids.has(l.to)) errors.push(`hall "${h.id}": link to unknown hall "${l.to}"`);
    }
    (h.spots ?? []).forEach((s, i) => {
      if (!s.title) errors.push(`hall "${h.id}": spot #${i + 1} has no title`);
    });
  }
  return errors;
}
