const BORTLE_SCALE = [
  { class: 'B1', minMag: 7.6, description: 'Excellent dark-sky site' },
  { class: 'B2', minMag: 7.1, description: 'Truly dark rural sky' },
  { class: 'B3', minMag: 6.6, description: 'Rural sky; Milky Way clearly visible' },
  { class: 'B4', minMag: 6.1, description: 'Rural/suburban transition sky' },
  { class: 'B5', minMag: 5.1, description: 'Suburban sky; Milky Way weak' },
  { class: 'B6', minMag: 4.6, description: 'Bright suburban sky' },
  { class: 'B7', minMag: 4.1, description: 'Suburban/urban transition sky' },
  { class: 'B8', minMag: 3.6, description: 'Urban sky; few stars visible' },
  { class: 'B9', minMag: 3.0, description: 'Inner-city sky; only brightest stars visible' },
];

export function getBortle(limitingMag) {
  for (const b of BORTLE_SCALE) {
    if (limitingMag >= b.minMag) return { class: b.class, description: b.description };
  }
  return { class: 'B9', description: 'Inner-city sky; only brightest stars visible' };
}
