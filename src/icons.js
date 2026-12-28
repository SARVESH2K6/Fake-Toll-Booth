const icons = {
  play: '<path d="M6 4 Q6 1 9 3 L22 11 Q24 12 22 14 L9 22 Q6 23 6 20Z" fill="currentColor" stroke="none"/>',
  group:
    '<circle cx="9" cy="7" r="4" fill="currentColor"/><path d="M2 20V18Q2 14 9 14T16 18V20Z M16 4Q22 7 16 10 M18 14Q23 15 22 20H20" fill="currentColor"/>',
  join: '<path d="M14 3H21V21H14M2 12H15M10 7L15 12L10 17"/>',
  sound:
    '<path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor"/><path d="M16 8Q20 12 16 16 M19 5Q25 12 19 19"/>',
  muted:
    '<path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor"/><path d="M16 9L22 15 M16 15L22 9"/>',
  shop: '<path d="M3 10L5 4H19L21 10 Q20 15 15 11 Q12 15 9 11 Q4 15 3 10 M5 13V21H19V13 M10 20V16H14V20"/>',
  cash: '<g transform="rotate(-12 12 12)" stroke-width="1.5"><rect x="1" y="7" width="22" height="14" rx="2" fill="#209454" stroke="#135c48"/><rect x="1" y="3" width="22" height="14" rx="2" fill="#79f26b" stroke="#116444"/><circle cx="12" cy="10" r="5" fill="#158950" stroke="none"/><path d="M5 10h.1M19 10h.1" stroke="#096937" stroke-width="2"/><path d="M13 8h-2v2h2v2h-2m1-5v6" stroke="#c3ff80" stroke-width="1"/></g>',
  crown:
    '<path d="M3 6L8 11L12 4L16 11L21 6L19 17H5ZM6 20H18" fill="#ffcc28" stroke="#ffcc28"/>',
  up: '<path d="M12 21V4M4 12L12 4L20 12"/>',
  road: '<path d="M8 3L3 21 M16 3L21 21 M12 5V8 M12 13V17"/>',
  bar: '<path d="M3 5H21V11H3ZM5 12V21M19 12V21M7 6L5 10M15 6L13 10"/>',
  sign: '<path d="M3 4H21V15H3ZM12 15V22M8 9H16"/>',
  bolt: '<path d="M14 2L4 14H11L10 22L20 10H13Z" fill="currentColor"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14 8H10V12H14V16H10M12 6V18"/>',
  chair: '<path d="M6 3V13H19V17H6V21 M18 17V21"/>',
  spikes: '<path d="M2 18L6 7L10 18L14 7L18 18L21 7M2 21H22"/>',
  radar:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12L20 4"/>',
  cup: '<path d="M4 8H17V18Q10 23 4 18ZM17 9Q25 10 17 15M8 3V4M13 3V4"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21Q4 14 12 14T20 21Z"/>',
  mail: '<path d="M3 5H21V19H3ZM4 6L12 13L20 6"/>',
  pause: '<path d="M8 5V19M16 5V19" stroke-width="5"/>',
};
export function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' +
    icons[k] +
    "</svg>"
  );
}
