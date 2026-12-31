import React, { memo, useId } from 'react';

const shapes = {
  R: [
    '11111110',
    '11111111',
    '11100111',
    '11100111',
    '11111110',
    '11111100',
    '11101110',
    '11100111',
    '11100111',
  ],
  U: [
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11111111',
    '01111110',
  ],
  D: [
    '11111100',
    '11111110',
    '11101111',
    '11100111',
    '11100111',
    '11100111',
    '11101111',
    '11111110',
    '11111100',
  ],
  O: [
    '01111110',
    '11111111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11111111',
    '01111110',
  ],
};

// Batch coplanar faces into paths. Only exposed edges get a side wall and bevel.
function mesh(rows) {
  const paths = { front: '', right: '', base: '', shine: '', shade: '', light: '', dark: '', seam: '' };
  const solid = (x, y) => rows[y]?.[x] === '1';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!solid(x, y)) continue;
      const cell = 'M' + x * 10 + ' ' + y * 10;
      const face = cell + 'h10v10h-10Z';
      paths.front += face;
      const texture = (x * 13 + y * 17 + x * y * 5) % 11;
      if (texture < 3) paths.light += face;
      if (texture > 7) paths.dark += face;
      if (!solid(x, y - 1)) paths.shine += cell + 'h10l-1.4 1.4h-7.2Z';
      if (!solid(x - 1, y)) paths.shine += cell + 'v10l1.4-1.4v-7.2Z';
      if (!solid(x + 1, y)) {
        paths.right += cell + 'm10 0l8 13v10l-8-13Z';
        paths.shade += cell + 'm10 0v10l-1.4-1.4v-7.2Z';
      }
      if (!solid(x, y + 1)) {
        paths.base += cell + 'm0 10h10l8 13h-10Z';
        paths.shade += cell + 'm0 10h10l-1.4-1.4h-7.2Z';
      }
      paths.seam += cell + 'v10h10';
    }
  });
  return paths;
}

const meshes = Object.fromEntries(Object.entries(shapes).map(([letter, rows]) => [letter, mesh(rows)]));

export default memo(function VoxelLetter({ letter }) {
  const id = useId();
  const m = meshes[letter];
  return (
    <svg viewBox="-1 -1 90 105" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="var(--top)" />
          <stop offset=".54" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--low)" />
        </linearGradient>
      </defs>
      <path d={m.base} fill="var(--base)" stroke="var(--base)" strokeWidth=".45" />
      <path d={m.right} fill="var(--side)" stroke="var(--side)" strokeWidth=".45" />
      <path d={m.front} fill={'url(#' + id + ')'} />
      <path d={m.dark} fill="#000" opacity=".07" />
      <path d={m.light} fill="#fff" opacity=".14" />
      <path d={m.seam} fill="none" stroke="#092234" opacity=".12" strokeWidth=".42" />
      <path d={m.shine} fill="#fff" opacity=".6" />
      <path d={m.shade} fill="#000" opacity=".23" />
    </svg>
  );
});
