// Original block lettering, drawn on a 70 by 100 grid.
const glyphs = {
  F: "M0 2H72V26H30V43H64V66H30V100H0Z",
  A: "M15 2H57L74 100H44L42 82H29L26 100H-2ZM32 61H40L36 25Z",
  K: "M0 2H29V39L46 2H78L54 47L77 100H45L29 60V100H0Z",
  E: "M0 2H69V26H29V40H63V62H29V77H71V100H0Z",
  T: "M-2 2H73V28H51V100H21V28H-2Z",
  O: "M0 15L13 2H59L72 15V87L59 100H13L0 87ZM29 27V76H43V27Z",
  L: "M0 2H30V76H65V100H0Z",
  B: "M0 2H58L70 14V41L61 49L72 57V87L59 100H0ZM29 24V41H42V24ZM29 60V78H43V60Z",
  H: "M0 2H29V38H44V2H73V100H44V63H29V100H0Z",
};
function word(s) {
  let x = 0,
    out = "";
  for (const c of s) {
    if (c === " ") {
      x += 22;
      continue;
    }
    out += '<path transform="translate(' + x + ' 0)" d="' + glyphs[c] + '"/>';
    x += c === "L" ? 69 : c === "K" ? 82 : 77;
  }
  return out;
}
function line(s, fill, x, y, sx, sy) {
  const letters = word(s);
  return `<g transform="translate(${x} ${y}) skewX(-8) scale(${sx} ${sy})" fill-rule="evenodd" stroke-linejoin="round">
 <g transform="translate(0 8)" fill="#14213c" stroke="#14213c" stroke-width="15">${letters}</g>
 <g fill="#14213c" stroke="#14213c" stroke-width="15">${letters}</g>
 <g fill="${fill === "gold" ? "#ed6916" : "#70baf5"}" transform="translate(0 4)">${letters}</g>
 <g fill="url(#${fill})">${letters}</g></g>`;
}
export function logo() {
  return `<svg viewBox="0 0 800 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
 <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff6a3"/><stop offset=".12" stop-color="#ffe94a"/><stop offset=".55" stop-color="#ffcf1e"/><stop offset=".56" stop-color="#ffc418"/><stop offset="1" stop-color="#ffa415"/></linearGradient>
 <linearGradient id="ice" x2="0" y2="1"><stop stop-color="white"/><stop offset=".62" stop-color="white"/><stop offset=".63" stop-color="#e9f8ff"/><stop offset="1" stop-color="#c5e8ff"/></linearGradient>
 <path id="shine" d="M0 -28 Q4 -4 23 0 Q5 4 0 28 Q-5 4 -23 0 Q-4 -4 0 -28" fill="#fff"/>
 </defs>
 <g transform="rotate(-4 400 160)">
 <g fill="#ffcc20" stroke="#17213b" stroke-width="7" stroke-linejoin="round"><path d="M135 98L45 56L55 91L129 116ZM123 126L71 118L80 144L126 143ZM668 95L755 50L745 87L665 114ZM663 126L726 109L716 139L662 142Z"/></g>
 ${line("FAKE", "gold", 181, 22, 1.51, 1.474)}
 ${line("TOLL BOOTH", "ice", 48, 169, 1.04, 1.11)}
 <use href="#shine" x="161" y="36"/><use href="#shine" transform="translate(670 54) scale(.74)"/><use href="#shine" transform="translate(745 275) scale(.72)"/><use href="#shine" transform="translate(65 183) scale(.69)"/>
 </g></svg>`;
}
