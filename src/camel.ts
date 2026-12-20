/** The camel, as inline SVG so it can be animated with CSS. Wearing a Santa hat, naturally. */
export const camelSvg = /* html */ `
<svg class="camel" viewBox="0 0 400 400" role="img" aria-label="A cartoon camel in a Santa hat">
  <defs>
    <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e2b36d"/>
      <stop offset="1" stop-color="#c98f45"/>
    </linearGradient>
  </defs>

  <ellipse class="shadow" cx="185" cy="368" rx="150" ry="14"/>

  <!-- tail -->
  <path d="M68 220 C 45 235, 40 260, 48 285" stroke="#b07a35" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="48" cy="290" rx="7" ry="11" fill="#7a4f1d"/>

  <!-- back legs -->
  <g class="legs legs-back">
    <rect x="92" y="262" width="22" height="96" rx="10" fill="#c08640"/>
    <rect x="212" y="262" width="22" height="96" rx="10" fill="#c08640"/>
  </g>

  <!-- body and hump -->
  <path d="M60 235 C 60 180, 105 175, 120 172 C 135 95, 215 95, 228 172 C 270 178, 285 205, 282 240
           C 280 285, 230 290, 170 290 C 105 290, 60 280, 60 235 Z" fill="url(#fur)"/>
  <path d="M135 150 C 150 118, 200 118, 213 150" stroke="#f0c98a" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>

  <!-- front legs -->
  <g class="legs legs-front">
    <rect x="122" y="266" width="22" height="94" rx="10" fill="url(#fur)"/>
    <rect x="242" y="262" width="22" height="98" rx="10" fill="url(#fur)"/>
  </g>
  <g fill="#6b4318">
    <rect x="88" y="350" width="30" height="12" rx="6"/>
    <rect x="118" y="350" width="30" height="12" rx="6"/>
    <rect x="208" y="350" width="30" height="12" rx="6"/>
    <rect x="238" y="350" width="30" height="12" rx="6"/>
  </g>

  <!-- neck -->
  <path d="M238 205 C 262 170, 270 140, 282 110 L 318 120 C 305 160, 292 200, 276 235 Z" fill="url(#fur)"/>

  <!-- scarf in Christmas colours -->
  <g class="scarf">
    <path d="M250 190 C 270 200, 292 202, 306 192 L 300 212 C 285 220, 262 216, 244 206 Z" fill="#c62828"/>
    <path d="M262 206 L 252 250 L 270 252 L 276 210 Z" fill="#c62828"/>
    <path d="M253 238 L 271 240 M 255 226 L 273 228" stroke="#fff" stroke-width="4"/>
  </g>

  <!-- head -->
  <g class="head">
    <ellipse cx="300" cy="100" rx="44" ry="32" fill="url(#fur)"/>
    <ellipse cx="270" cy="76" rx="9" ry="16" fill="#b07a35" transform="rotate(-25 270 76)"/>

    <!-- lower jaw, animated while talking -->
    <g class="jaw">
      <path d="M322 118 C 340 136, 368 136, 378 122 L 372 116 C 360 124, 340 124, 326 112 Z" fill="#9c2a2a"/>
      <path d="M318 116 C 336 140, 372 142, 382 124 C 382 132, 372 148, 346 148 C 328 148, 318 136, 318 116 Z" fill="#d9a35d"/>
    </g>

    <!-- snout -->
    <ellipse cx="350" cy="108" rx="34" ry="21" fill="#e8c084"/>
    <ellipse cx="370" cy="100" rx="4" ry="6" fill="#5a3714"/>
    <path d="M330 118 C 345 124, 365 124, 380 116" stroke="#8a5a24" stroke-width="3" fill="none" stroke-linecap="round"/>

    <!-- eye with a smug, heavy lid -->
    <g class="eye">
      <ellipse cx="312" cy="88" rx="11" ry="12" fill="#fff"/>
      <circle cx="315" cy="90" r="6" fill="#2a1a0a"/>
      <circle cx="317" cy="88" r="2" fill="#fff"/>
      <path class="lid" d="M300 86 C 304 74, 322 74, 324 86 Z" fill="#c98f45"/>
      <path d="M300 86 C 306 82, 318 82, 324 86" stroke="#5a3714" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
    <path class="brow" d="M300 70 L 324 76" stroke="#5a3714" stroke-width="4" stroke-linecap="round"/>

    <!-- Santa hat -->
    <g class="hat">
      <path d="M262 78 C 270 40, 300 22, 330 30 C 318 40, 322 60, 330 72 Z" fill="#d32f2f"/>
      <path d="M330 30 C 345 28, 352 40, 348 52" stroke="#d32f2f" stroke-width="14" fill="none" stroke-linecap="round"/>
      <circle cx="348" cy="58" r="11" fill="#fff"/>
      <rect x="256" y="68" width="82" height="16" rx="8" fill="#fff" transform="rotate(-6 297 76)"/>
    </g>
  </g>
</svg>
`;
