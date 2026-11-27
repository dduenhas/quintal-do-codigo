const INK = '#2a211a';

export const palette = {
  paper: '#f6ebd9',
  paper2: '#efe0c8',
  paper3: '#e8d6bc',
  cream: '#fff8ea',
  ink: INK,
  terracotta: '#c95d3f',
  terracottaDeep: '#a6462e',
  mustard: '#e3a93c',
  mustardDeep: '#b97f20',
  moss: '#5c7a4e',
  mossDeep: '#405a36',
  sky: '#8fb8c9',
  skyDeep: '#5f8fa5',
  plum: '#8e4a63',
  berry: '#a64b6b',
  leaf: '#7f9b5e',
  sun: '#f2c14e',
} as const;

const stroke = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export function binoSvg(className = ''): string {
  return `
<svg class="art art-bino ${className}" viewBox="0 0 128 104" role="img" aria-label="Bino, o besouro">
  <ellipse cx="62" cy="92" rx="34" ry="7" fill="${INK}" opacity=".16"/>
  <g class="bino-legs" ${stroke}>
    <path d="M44 62 L30 78" fill="none"/>
    <path d="M58 66 L52 86" fill="none"/>
    <path d="M74 64 L82 84" fill="none"/>
    <path d="M44 48 L26 42" fill="none"/>
    <path d="M58 44 L46 30" fill="none"/>
    <path d="M74 44 L88 32" fill="none"/>
  </g>
  <g class="bino-body">
    <path d="M28 58c0-20 17-33 38-33 19 0 33 12 33 29 0 18-15 30-36 30-21 0-35-9-35-26z"
      fill="${palette.terracotta}" ${stroke}/>
    <path d="M62 27c0 20 0 38 0 54" fill="none" stroke="${INK}" stroke-width="3" opacity=".55"/>
    <g fill="${palette.cream}" opacity=".92">
      <ellipse cx="47" cy="47" rx="5" ry="6" transform="rotate(-18 47 47)"/>
      <ellipse cx="50" cy="68" rx="4" ry="5" transform="rotate(12 50 68)"/>
      <ellipse cx="78" cy="50" rx="4" ry="5" transform="rotate(16 78 50)"/>
      <ellipse cx="76" cy="70" rx="3.4" ry="4.4" transform="rotate(-10 76 70)"/>
    </g>
    <path d="M36 38c5-7 14-11 23-11" fill="none" stroke="${palette.cream}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
  </g>
  <g class="bino-head">
    <circle cx="96" cy="45" r="17" fill="#3a2a22" ${stroke}/>
    <path d="M92 29c-2-9 3-14 8-16" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="101" cy="12" r="4" fill="${palette.mustard}" ${stroke} stroke-width="3"/>
    <path d="M107 33c5-6 11-7 15-4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="123" cy="28" r="3.4" fill="${palette.mustard}" ${stroke} stroke-width="3"/>
    <circle cx="102" cy="42" r="6.2" fill="${palette.cream}"/>
    <circle cx="104" cy="43" r="2.8" fill="${INK}"/>
    <circle cx="105.4" cy="41.6" r="1" fill="#fff"/>
    <path d="M96 53c4 3 9 3 12-1" fill="none" stroke="${palette.cream}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="90" cy="52" r="3" fill="${palette.terracottaDeep}" opacity=".6"/>
  </g>
</svg>`;
}

export function fiaSvg(className = ''): string {
  return `
<svg class="art art-fia ${className}" viewBox="0 0 152 116" role="img" aria-label="Fia, a pardal">
  <ellipse cx="76" cy="100" rx="34" ry="6" fill="${INK}" opacity=".14"/>
  <g class="fia-tail" ${stroke}>
    <path d="M48 62c-14 1-25 7-34 16 12 4 24 2 36-5z" fill="${palette.skyDeep}"/>
    <path d="M50 70c-12 4-20 10-25 19 10 0 20-4 30-11z" fill="${palette.mustard}"/>
  </g>
  <g class="fia-body">
    <path d="M42 64c0-20 17-33 37-33 21 0 35 14 35 31 0 18-16 29-37 29-20 0-35-10-35-27z"
      fill="${palette.terracotta}" ${stroke}/>
    <path d="M56 66c6 14 22 21 40 17 10-2 17-8 20-16-5 12-17 20-32 20-13 0-24-8-28-21z" fill="${palette.cream}" opacity=".95"/>
    <path d="M60 42c10-6 24-7 35-2" fill="none" stroke="${palette.cream}" stroke-width="4" stroke-linecap="round" opacity=".4"/>
  </g>
  <g class="fia-wing" style="transform-origin: 78px 52px">
    <path d="M70 44c12-10 28-9 36 2 5 7 1 17-9 21-13 6-28 0-31-10-2-6 0-10 4-13z"
      fill="${palette.sky}" ${stroke}/>
    <path d="M78 47c9-5 19-4 25 2" fill="none" stroke="${palette.cream}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  </g>
  <g class="fia-head">
    <circle cx="101" cy="40" r="19" fill="${palette.cream}" ${stroke}/>
    <path d="M84 31c4-9 13-14 23-12 6 1 11 5 13 10-8-5-24-6-36 2z" fill="${palette.mustard}" ${stroke} stroke-width="3"/>
    <path d="M117 43l19 6-19 8z" fill="${palette.mustardDeep}" ${stroke} stroke-width="3"/>
    <circle cx="106" cy="38" r="6" fill="${palette.cream}"/>
    <circle cx="108" cy="39" r="2.8" fill="${INK}"/>
    <circle cx="109.4" cy="37.6" r="1" fill="#fff"/>
    <circle cx="92" cy="47" r="3.6" fill="${palette.terracotta}" opacity=".45"/>
    <path d="M96 55c4 2 8 2 11-1" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <g class="fia-feet" ${stroke} stroke-width="3">
    <path d="M76 88l-2 8m0 0l-5 2m5-2l5 2" fill="none"/>
    <path d="M94 86l1 8m0 0l-5 2m5-2l5 2" fill="none"/>
  </g>
</svg>`;
}

export function nestSvg(className = ''): string {
  return `
<svg class="art art-nest ${className}" viewBox="0 0 110 86" role="img" aria-label="Ninho">
  <ellipse cx="55" cy="74" rx="42" ry="8" fill="${INK}" opacity=".16"/>
  <g ${stroke} stroke-width="3.4">
    <path d="M14 52c8 18 24 26 41 26s33-8 41-26c-8 6-22 10-41 10S22 58 14 52z" fill="${palette.mustardDeep}"/>
    <path d="M22 54c6 9 18 15 33 15s27-6 33-15" fill="none" stroke="${palette.cream}" stroke-width="2" opacity=".45"/>
    <path d="M24 58l-12 6m20-4l-9 10m15-8l-3 12m18-12l2 13m10-14l8 10m2-13l10 6" fill="none" stroke="${palette.mustardDeep}" stroke-width="3"/>
  </g>
  <g>
    <ellipse cx="41" cy="50" rx="13" ry="15" fill="${palette.cream}" ${stroke} stroke-width="3"/>
    <ellipse cx="63" cy="48" rx="13" ry="15" fill="${palette.cream}" ${stroke} stroke-width="3"/>
    <ellipse cx="53" cy="56" rx="12" ry="14" fill="${palette.paper2}" ${stroke} stroke-width="3"/>
    <circle cx="38" cy="47" r="2" fill="${palette.mustardDeep}"/>
    <circle cx="45" cy="55" r="1.6" fill="${palette.terracotta}"/>
    <circle cx="66" cy="43" r="1.8" fill="${palette.terracotta}"/>
    <circle cx="58" cy="60" r="1.5" fill="${palette.mustardDeep}"/>
  </g>
</svg>`;
}

export function wormSvg(className = ''): string {
  return `
<svg class="art art-worm ${className}" viewBox="0 0 84 64" role="img" aria-label="Minhoca">
  <ellipse cx="44" cy="56" rx="24" ry="5" fill="${INK}" opacity=".14"/>
  <path d="M14 44c-4-10 4-18 14-16 8 2 8 10 16 10 8 0 9-8 17-6 8 2 9 12 2 17-10 7-21 8-32 6-8-2-14-5-17-11z"
    fill="${palette.berry}" ${stroke}/>
  <path d="M24 38c6-4 12-4 18 0m4 0c6-4 12-4 18 0" fill="none" stroke="${palette.cream}" stroke-width="2.4" opacity=".55"/>
  <circle cx="59" cy="34" r="2.6" fill="${INK}"/>
  <circle cx="59.8" cy="33.2" r=".9" fill="#fff"/>
  <path d="M56 42c3 2 6 1 7-1" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  <path d="M22 34l-6-7m10 4l-2-9" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;
}

export function dewSvg(className = ''): string {
  return `
<svg class="art art-dew ${className}" viewBox="0 0 44 54" role="img" aria-label="Gota de orvalho">
  <path d="M22 4c7 12 15 21 15 30a15 15 0 1 1-30 0C7 25 15 16 22 4z"
    fill="${palette.sky}" ${stroke} stroke-width="3.4"/>
  <path d="M16 28c0-6 4-12 8-18" fill="none" stroke="${palette.cream}" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>
  <circle cx="16" cy="38" r="3" fill="${palette.cream}" opacity=".65"/>
</svg>`;
}

export function featherSvg(className = ''): string {
  return `
<svg class="art art-feather ${className}" viewBox="0 0 44 48" role="img" aria-label="Pena">
  <path d="M35 6C19 8 8 18 7 34c0 4 2 7 5 8 3-13 13-23 25-28-9 8-16 18-19 30 12-2 20-12 21-26 0-5-1-9-4-12z"
    fill="${palette.mustard}" ${stroke} stroke-width="3"/>
  <path d="M9 41C16 29 24 20 34 13" fill="none" stroke="${palette.mustardDeep}" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;
}

export function mushroomHouseSvg(className = ''): string {
  return `
<svg class="art art-house ${className}" viewBox="0 0 96 96" role="img" aria-label="Casinha de cogumelo">
  <ellipse cx="48" cy="88" rx="30" ry="6" fill="${INK}" opacity=".16"/>
  <path d="M34 50h28v30a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4z" fill="${palette.cream}" ${stroke}/>
  <path d="M8 50c0-20 18-36 40-36s40 16 40 36c0 6-6 8-12 6-6-2-10 2-16 2s-10-4-16-4-10 4-16 4-12 2-16-2c-3-3-4-4-4-6z"
    fill="${palette.terracotta}" ${stroke}/>
  <g fill="${palette.cream}" opacity=".95">
    <circle cx="30" cy="32" r="5"/>
    <circle cx="52" cy="22" r="4"/>
    <circle cx="70" cy="36" r="5.5"/>
    <circle cx="44" cy="42" r="3.4"/>
  </g>
  <path d="M41 84V66a7 7 0 0 1 14 0v18" fill="${palette.mustardDeep}" ${stroke} stroke-width="3"/>
  <circle cx="51" cy="74" r="1.8" fill="${palette.cream}"/>
  <circle cx="62" cy="58" r="4.4" fill="${palette.sky}" ${stroke} stroke-width="3"/>
  <path d="M62 54v8m-4-4h8" stroke="${palette.cream}" stroke-width="1.6"/>
</svg>`;
}

export function hedgeTileSvg(className = ''): string {
  return `
<svg class="tile tile-hedge ${className}" viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" fill="${palette.mossDeep}"/>
  <path d="M-4 18c8-10 18-12 27-6 7-10 22-10 30 0 9-7 22-4 27 6 7 0 12 5 12 12v70H-4V30c0-5 3-9 8-12z" fill="${palette.moss}"/>
  <g fill="${palette.leaf}" opacity=".8">
    <circle cx="18" cy="34" r="7"/><circle cx="38" cy="24" r="6"/><circle cx="60" cy="32" r="7"/><circle cx="82" cy="24" r="6"/>
    <circle cx="28" cy="58" r="6"/><circle cx="52" cy="52" r="7"/><circle cx="74" cy="60" r="6"/>
    <circle cx="16" cy="82" r="6"/><circle cx="44" cy="80" r="6"/><circle cx="70" cy="84" r="6"/><circle cx="90" cy="76" r="5"/>
  </g>
  <g fill="${palette.mossDeep}" opacity=".7">
    <circle cx="28" cy="38" r="3"/><circle cx="66" cy="44" r="3"/><circle cx="48" cy="68" r="3"/><circle cx="86" cy="54" r="3"/>
  </g>
  <rect x="2" y="2" width="96" height="96" fill="none" stroke="${INK}" stroke-width="3" opacity=".22"/>
</svg>`;
}

export function pathTileSvg(className = ''): string {
  return `
<svg class="tile tile-path ${className}" viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" fill="${palette.paper2}"/>
  <path d="M0 12c14 6 28 4 40 0s26-4 40 2 14 6 20 4" fill="none" stroke="${palette.paper3}" stroke-width="5"/>
  <path d="M0 84c16-6 26-2 40 2s24 4 36-2 16-4 24-2" fill="none" stroke="${palette.paper3}" stroke-width="4"/>
  <g fill="${palette.mustard}" opacity=".55">
    <circle cx="22" cy="30" r="2"/><circle cx="72" cy="22" r="1.6"/><circle cx="58" cy="72" r="2"/><circle cx="84" cy="62" r="1.5"/>
  </g>
  <g stroke="${palette.moss}" stroke-width="2.6" stroke-linecap="round" opacity=".7">
    <path d="M14 66v-8m0 4l-5-4m5 4l5-4"/>
    <path d="M78 42v-7m0 4l-4-4m4 4l4-4"/>
  </g>
  <rect x="1.5" y="1.5" width="97" height="97" fill="none" stroke="${INK}" stroke-width="3" opacity=".12"/>
</svg>`;
}

export function startTileSvg(className = ''): string {
  return `
<svg class="tile tile-start ${className}" viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" fill="${palette.paper2}"/>
  <circle cx="50" cy="50" r="31" fill="${palette.mustard}" opacity=".28"/>
  <circle cx="50" cy="50" r="31" fill="none" stroke="${palette.mustardDeep}" stroke-width="3" stroke-dasharray="7 7"/>
  <g fill="${palette.mossDeep}" opacity=".65">
    <ellipse cx="38" cy="58" rx="7" ry="10" transform="rotate(-20 38 58)"/>
    <ellipse cx="56" cy="50" rx="7" ry="10" transform="rotate(18 56 50)"/>
    <ellipse cx="48" cy="40" rx="6" ry="9" transform="rotate(-6 48 40)"/>
  </g>
</svg>`;
}

export function goalTileSvg(className = ''): string {
  return `
<svg class="tile tile-goal ${className}" viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" fill="${palette.paper2}"/>
  <circle cx="50" cy="54" r="36" fill="${palette.mustard}" opacity=".22"/>
  <g transform="translate(14 8) scale(.76)">${mushroomHouseSvg().replace(/<\/?svg[^>]*>/g, '')}</g>
</svg>`;
}

export function homeBackdrop(): string {
  return `
<svg class="backdrop backdrop-home" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="1440" height="900" fill="#d9e6e2"/>
  <g class="layer layer-sky">
    <circle cx="1180" cy="160" r="86" fill="${palette.sun}" opacity=".92"/>
    <circle cx="1180" cy="160" r="112" fill="${palette.sun}" opacity=".18"/>
    <g fill="${palette.cream}" opacity=".9">
      <path d="M180 190c14-26 48-30 66-10 10-22 44-24 56 0 22-8 44 8 42 28H152c-2-12 10-20 28-18z"/>
      <path d="M760 120c12-22 42-24 56-6 10-18 38-18 48 2 18-6 36 8 34 24H740c-2-10 8-20 20-20z" opacity=".7"/>
    </g>
  </g>
  <g class="layer layer-hills">
    <path d="M0 560c120-70 240-64 350-16 90 40 180 36 280-10 110-50 230-46 330 10 100 56 210 58 480-14v370H0z" fill="#a8bd93"/>
    <path d="M0 650c150-60 260-40 380 8 110 44 210 36 320-8 120-48 240-40 350 10 110 50 220 44 390-18v258H0z" fill="${palette.moss}"/>
    <path d="M0 740c180-40 300-20 430 18 120 36 220 22 330-14 120-40 250-32 360 8 100 36 210 34 320-4v152H0z" fill="${palette.mossDeep}"/>
  </g>
  <g class="layer layer-garden">
    <path d="M0 900c40-90 40-170 120-230 50-38 110-42 160-20 20-70 90-100 150-70 30-110 150-150 220-80 50-60 140-60 190 0 70-30 150 0 170 70 60-10 120 20 140 80 50 20 80 70 90 130 20 40 20 80 20 120z" fill="#6f8a55" opacity=".55"/>
    <g stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75">
      <path d="M170 830c-8-90 10-160 70-220"/>
      <path d="M240 830c0-70 20-130 70-180"/>
      <path d="M1180 840c-6-100 20-170 80-220"/>
      <path d="M1250 840c10-80 40-140 90-180"/>
    </g>
    <g fill="${palette.mossDeep}">
      <ellipse cx="200" cy="690" rx="64" ry="48"/><ellipse cx="272" cy="640" rx="44" ry="36"/>
      <ellipse cx="1210" cy="700" rx="70" ry="50"/><ellipse cx="1280" cy="650" rx="48" ry="38"/>
      <ellipse cx="1080" cy="760" rx="52" ry="38"/>
    </g>
    <g fill="${palette.terracotta}">
      <circle cx="320" cy="720" r="9"/><circle cx="338" cy="734" r="7"/><circle cx="306" cy="736" r="6"/>
      <circle cx="1150" cy="748" r="8"/><circle cx="1168" cy="760" r="6"/>
    </g>
    <g fill="${palette.cream}">
      <circle cx="320" cy="720" r="3.4"/><circle cx="1150" cy="748" r="3"/>
    </g>
    <g fill="${palette.mustard}">
      <circle cx="420" cy="800" r="7"/><circle cx="438" cy="812" r="5"/>
      <circle cx="1040" cy="812" r="7"/><circle cx="1058" cy="824" r="5"/>
    </g>
  </g>
  <g class="layer layer-path" opacity=".9">
    <path d="M690 900c-30-90 10-150 80-190 60-34 70-90 20-130-50-40-40-100 30-130" fill="none"
      stroke="${palette.paper3}" stroke-width="74" stroke-linecap="round"/>
    <path d="M690 900c-30-90 10-150 80-190 60-34 70-90 20-130-50-40-40-100 30-130" fill="none"
      stroke="${palette.paper2}" stroke-width="58" stroke-linecap="round"/>
  </g>
  <g class="layer layer-flutter" fill="${palette.cream}" opacity=".9">
    <path d="M470 260c8-10 22-10 26 2 6-10 20-8 22 2-2 10-14 14-24 10-10 6-22 2-24-14z"/>
    <path d="M980 300c6-8 18-8 21 2 5-8 16-6 18 2-2 8-11 11-19 8-8 5-18 1-20-12z"/>
  </g>
</svg>`;
}

export function birdBackdrop(): string {
  return `
<svg class="backdrop backdrop-bird" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="1000" height="800" fill="#dcebe8"/>
  <g class="layer layer-sky">
    <circle cx="820" cy="130" r="70" fill="${palette.sun}" opacity=".9"/>
    <circle cx="820" cy="130" r="94" fill="${palette.sun}" opacity=".16"/>
    <g fill="${palette.cream}" opacity=".92">
      <path d="M120 170c12-24 44-28 60-10 8-20 40-22 52 0 20-8 40 8 38 26H96c-2-12 8-18 24-16z"/>
      <path d="M600 90c10-20 38-22 50-6 8-16 34-16 44 2 16-6 32 6 30 20H582c-2-8 6-16 18-16z" opacity=".75"/>
    </g>
  </g>
  <g class="layer layer-hills">
    <path d="M0 520c110-70 210-60 300-20 80 36 160 30 250-10 100-46 200-40 290 8 80 42 160 44 260 0v302H0z" fill="#a9c09a"/>
    <path d="M0 610c130-50 230-30 330 10 90 36 180 30 280-10 100-40 200-30 290 10 70 30 130 26 200 0v180H0z" fill="${palette.moss}"/>
    <path d="M0 700c150-30 260-10 370 20 100 26 190 18 280-10 100-32 200-24 300 6 30 10 50 10 50 10v74H0z" fill="${palette.mossDeep}"/>
  </g>
  <g class="layer layer-branch">
    <path d="M-20 760c120-40 230-50 340-30 80 14 160 16 240 0 90-18 180-14 270 10 60 16 120 20 190 10v60H-20z" fill="${palette.mustardDeep}"/>
    <path d="M-20 760c120-40 230-50 340-30 80 14 160 16 240 0 90-18 180-14 270 10 60 16 120 20 190 10" fill="none" stroke="${INK}" stroke-width="4" opacity=".35"/>
    <g fill="${palette.mossDeep}">
      <ellipse cx="120" cy="700" rx="70" ry="40" transform="rotate(-18 120 700)"/>
      <ellipse cx="260" cy="676" rx="54" ry="30" transform="rotate(12 260 676)"/>
      <ellipse cx="880" cy="690" rx="66" ry="36" transform="rotate(-10 880 690)"/>
      <ellipse cx="760" cy="716" rx="48" ry="26" transform="rotate(16 760 716)"/>
    </g>
    <g fill="${palette.leaf}" opacity=".8">
      <circle cx="150" cy="690" r="5"/><circle cx="240" cy="700" r="4"/><circle cx="850" cy="700" r="5"/><circle cx="900" cy="680" r="4"/>
    </g>
  </g>
  <g class="layer layer-leaves" fill="${palette.mustard}" opacity=".85">
    <path d="M330 300c14 4 20 18 14 30-16 2-28-8-28-20 0-6 6-12 14-10z"/>
    <path d="M690 340c12 2 18 14 14 24-14 2-24-6-24-16 0-5 4-10 10-8z"/>
    <path d="M470 430c10 2 16 12 12 20-12 2-20-4-20-12 0-4 3-9 8-8z" opacity=".7"/>
  </g>
</svg>`;
}

export function faviconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#f6ebd9"/>
  <path d="M14 44c0-13 9-22 22-22 11 0 19 7 19 17 0 11-9 17-21 17-12 0-20-5-20-12z" fill="#c95d3f" stroke="#2a211a" stroke-width="3"/>
  <circle cx="48" cy="27" r="9" fill="#3a2a22" stroke="#2a211a" stroke-width="3"/>
  <circle cx="51" cy="25" r="2.6" fill="#fff8ea"/>
  <path d="M26 33c5-4 12-4 17 0" stroke="#fff8ea" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>`;
}

export const icons = {
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5" width="4" height="14" rx="1.4" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.4" fill="currentColor"/></svg>`,
  step: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.5v13l8-6.5z" fill="currentColor"/><rect x="16" y="5" width="3" height="14" rx="1.2" fill="currentColor"/></svg>`,
  rewind: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12l-7-6z" fill="currentColor"/><path d="M20 6v12l-7-6z" fill="currentColor"/></svg>`,
  home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9c1.4 1.6 1.4 4.4 0 6M19 6.5c2.8 3 2.8 8 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6m0-6l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  musicOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l9-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="7" cy="18" r="2.6" fill="currentColor"/><circle cx="16" cy="16" r="2.6" fill="currentColor"/></svg>`,
  musicOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l9-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" opacity=".5"/><circle cx="7" cy="18" r="2.6" fill="currentColor" opacity=".5"/><circle cx="16" cy="16" r="2.6" fill="currentColor" opacity=".5"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  hint: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17h6m-5 3h4M8.5 14c-1.6-1.2-2.5-3-2.5-5a6 6 0 1 1 12 0c0 2-.9 3.8-2.5 5-.7.6-1 1.2-1 2h-5c0-.8-.3-1.4-1-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4.4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4.4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  cap: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9 12 4.5 21.5 9 12 13.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 11.2V16c0 1.4 2.4 3.2 5.5 3.2s5.5-1.8 5.5-3.2v-4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M21.5 9v6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  access: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="8" r="1.5" fill="currentColor"/><path d="M7 11.5h10M12 11.5V17M9.2 17.2 12 14.2l2.8 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.7l5.8-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  starEmpty: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.7l5.8-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" opacity=".55"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V8a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="15" r="1.5" fill="currentColor"/></svg>`,
  turtle: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15c0-5 3.6-8 8-8s8 3 8 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 15h16M8 15l-2 4m6-4v4m4-4l2 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="18.5" cy="12.5" r="1.2" fill="currentColor"/></svg>`,
  hare: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9c-2-4-1-6 1-6s2 3 1 6m3 0c0-4 1-6 3-5s0 4-2 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5 18c0-4 3-7 7-7s7 3 7 7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="15" r="1.1" fill="currentColor"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 4C9 4 4 9 4 16c0 2 1 4 3 4 7 0 12-5 12-16z" fill="currentColor"/><path d="M5 19C9 13 13 9 18 6" fill="none" stroke="#fff8ea" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
} as const;

export type IconName = keyof typeof icons;

export function icon(name: IconName, cls = ''): string {
  return `<span class="icon ${cls}" aria-hidden="true">${icons[name]}</span>`;
}

export function svgInner(markup: string): string {
  return markup.replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}
