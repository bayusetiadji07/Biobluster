/** Ikon garis 24x24 yang seragam di semua perangkat (pengganti emoji pada tombol & HUD). */
const PATHS = {
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  map: '<path d="M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7zM9 4v13M15 7v13"/>',
  cell: '<circle cx="12" cy="12" r="8.5"/><circle cx="13.5" cy="11" r="3.2"/><path d="M7.5 14.5h.01M9.5 17h.01M8 9.5h.01"/>',
  gear: '<path d="M12 3 4.5 6v5.5c0 4.7 3.1 7.7 7.5 9.5 4.4-1.8 7.5-4.8 7.5-9.5V6zM12 8v7M8.8 11.2 12 8l3.2 3.2"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.7c3.5-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500zM12 6.500v13.700"/>',
  trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500c0 3.200 1.300 4.800 3.800 5M16 5.500h3.500c0 3.200-1.300 4.800-3.800 5M12 14v3.500M8.500 20h7M10 17.500h4"/>',
  settings: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.300"/><circle cx="8.500" cy="17" r="2.300"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>',
  mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  pause: '<path d="M8.500 5v14M15.500 5v14" stroke-width="3"/>',
  camera: '<path d="M3 7.500h11.500v9H3zM14.500 11l6-3v8l-6-3z"/>',
  coin: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9.300a3.800 3.800 0 1 0 0 5.400"/>',
  gem: '<path d="M7 4.500h10l4 5L12 20 3 9.500zM3 9.500h18M9 9.500l3 10M15 9.500l-3 10"/>',
  heart: '<path d="M12 20C6 15.800 3.500 12.600 3.500 9.200A4.600 4.600 0 0 1 12 6.700a4.600 4.600 0 0 1 8.500 2.500c0 3.400-2.500 6.600-8.500 10.800z" fill="currentColor"/>',
  bolt: '<path d="M13 3 5 13.500h6L10 21l8.500-11H12.500z"/>',
  gauge: '<path d="M4 17a8.500 8.500 0 1 1 16 0M12 14l4-5"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  shield: '<path d="M12 3 4.500 6v5.500c0 4.700 3.100 7.700 7.500 9.500 4.400-1.800 7.500-4.800 7.500-9.500V6z"/>',
  hex: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 8l3.500 2v4L12 16l-3.500-2v-4z"/>',
  star: '<path d="m12 3.500 2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8z" fill="currentColor"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500" stroke-width="2.600"/>',
  dash: '<path d="M7 12h10"/>',
  lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  virus: '<circle cx="12" cy="12" r="5"/><path d="M12 7V3M12 21v-4M7 12H3M21 12h-4M8.500 8.500 5.700 5.700M18.300 18.300l-2.800-2.800M15.500 8.500l2.800-2.800M5.700 18.300l2.800-2.800"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12v6M17 3c0 6-10 6-10 12v6M8 6h8M8 18h8M10 12h4"/>',
  rotate: '<rect x="3" y="9.500" width="18" height="10.500" rx="2"/><path d="M8 5.500a6 6 0 0 1 8 0M16.300 2.800v2.900h-2.900"/>',
  swap: '<path d="M4 8h14l-3.500-3.500M20 16H6l3.500 3.500"/>'
};

export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;

/** Bintang 0-3 sebagai ikon, terbaca oleh pembaca layar. */
export const stars = (n) => `<span class="stars" role="img" aria-label="${n} dari 3 bintang">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}">${icon('star')}</span>`).join('')}</span>`;

export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
}
