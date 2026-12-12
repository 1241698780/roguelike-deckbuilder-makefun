// EMBERFALL — original inline-SVG art. No external assets, no network.
// Every illustration is built from paths, gradients and light.

const C = {
  ink: '#02090b',
  abyss: '#041013',
  deep: '#082328',
  mid: '#0c353b',
  teal: '#46e1cf',
  tealDim: '#1d776f',
  mint: '#c9fff6',
  ember: '#ff7b3a',
  emberHot: '#ffc06a',
  emberDim: '#8c341c',
  bone: '#d8c6a4',
  rust: '#8d4b2b',
  violet: '#6e6b9b',
  glass: '#9ae7e2',
};

function enemyShell(key, label, inner) {
  return `<svg viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">
    <defs>
      <radialGradient id="${key}-halo" cx="50%" cy="44%" r="58%">
        <stop offset="0" stop-color="${C.mid}" stop-opacity=".92"/>
        <stop offset=".56" stop-color="${C.deep}" stop-opacity=".52"/>
        <stop offset="1" stop-color="${C.abyss}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${key}-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#143e43"/>
        <stop offset=".55" stop-color="#0a252a"/>
        <stop offset="1" stop-color="${C.abyss}"/>
      </linearGradient>
      <linearGradient id="${key}-ember" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${C.emberHot}"/>
        <stop offset=".55" stop-color="${C.ember}"/>
        <stop offset="1" stop-color="${C.emberDim}"/>
      </linearGradient>
      <linearGradient id="${key}-teal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${C.mint}"/>
        <stop offset=".5" stop-color="${C.teal}"/>
        <stop offset="1" stop-color="${C.tealDim}"/>
      </linearGradient>
      <filter id="${key}-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="4" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="${key}-soft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="8"/>
      </filter>
    </defs>
    <rect width="240" height="220" fill="url(#${key}-halo)"/>
    <g opacity=".18" stroke="${C.teal}" stroke-width=".7">
      <path d="M12 64 4 94M48 28 40 58M203 42l8 30M225 96l-7 28M66 200l-5 20M184 196l4 24"/>
    </g>
    <ellipse cx="120" cy="194" rx="86" ry="12" fill="${C.ink}" opacity=".72"/>
    <g opacity=".38" fill="${C.teal}">
      <circle cx="36" cy="118" r="1.4"/><circle cx="55" cy="171" r="1"/><circle cx="202" cy="125" r="1.2"/>
      <circle cx="212" cy="73" r=".9"/><circle cx="74" cy="91" r=".9"/><circle cx="170" cy="188" r="1.1"/>
    </g>
    ${inner}
    <g opacity=".2" stroke="${C.mint}" stroke-width=".55" fill="none">
      <path d="M20 148c16-7 25-4 36 2M205 158c-13-8-24-5-33 1"/>
    </g>
  </svg>`;
}

// ——— THE BRINE-HOUND ————————————————————————————————————————————————
function brineHound() {
  const k = 'brine-hound';
  return enemyShell(k, 'Brine-Hound', `
    <g filter="url(#${k}-glow)" opacity=".75" fill="none" stroke="${C.teal}" stroke-width="1.2">
      <path d="M46 122c-14-12-18-28-11-43M194 118c14-10 20-24 15-38"/>
    </g>
    <path d="M55 145c2-31 17-54 38-65 16-9 39-7 52 8 10 11 12 25 22 33l17 13-7 19-22-9-8 32-13 1-1-31-34-1-4 31-13-1-3-33-21 11-4-9z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.3"/>
    <path d="M103 91c4-17 11-27 21-39 2 15 8 26 18 35 10-8 16-20 20-34 9 15 11 27 8 41" fill="none" stroke="${C.bone}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
    <path d="M87 103 72 91l3 22 12 4M168 104l14-12-1 23-13 4" fill="${C.deep}" stroke="${C.tealDim}" stroke-width="1"/>
    <path d="M66 127c-11 2-18 8-22 17 9-2 17-1 24 3M177 130c11 1 18 6 23 15-9-2-17-1-24 3" fill="none" stroke="${C.tealDim}" stroke-width="2"/>
    <path d="M103 132c9 12 25 17 42 4" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
    <path d="M106 138l4 9 4-9 5 8 5-8 5 7 5-8 5 6 4-8" fill="${C.bone}" opacity=".82"/>
    <path d="M113 115l10 4M141 118l10-3" stroke="${C.ink}" stroke-width="2"/>
    <g filter="url(#${k}-glow)">
      <path d="M107 113c4-4 10-4 13 0-4 4-9 4-13 0z" fill="${C.emberHot}"/>
      <path d="M135 112c4-4 10-4 13 0-4 4-9 4-13 0z" fill="${C.emberHot}"/>
      <circle cx="125" cy="83" r="3.5" fill="${C.ember}"/>
    </g>
    <path d="M72 155c-8 5-13 13-13 23M170 158c8 5 13 12 14 21M95 177l-3 13M151 178l3 12" stroke="${C.tealDim}" stroke-width="3" stroke-linecap="round"/>
    <path d="M83 62c7-9 17-13 29-13M160 59c-7-7-15-10-25-10" fill="none" stroke="${C.teal}" stroke-width=".8" opacity=".55"/>
    <g fill="${C.teal}" opacity=".55">
      <path d="M53 164l3 10-4-2-3 4z"/><path d="M189 166l-4 10 5-2 3 5z"/>
    </g>`);
}

// ——— THE LANTERN-MOTH ———————————————————————————————————————————————
function lanternMoth() {
  const k = 'lantern-moth';
  return enemyShell(k, 'Lantern-Moth', `
    <g opacity=".35" fill="${C.ember}" filter="url(#${k}-soft)">
      <circle cx="120" cy="118" r="35"/>
    </g>
    <path d="M116 105C93 63 52 51 30 74c-17 18-6 49 24 65 14 8 36 10 59 3z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.4"/>
    <path d="M124 104c23-42 64-54 86-31 17 18 6 49-24 65-14 8-36 10-59 3z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.4"/>
    <path d="M111 96C90 68 63 64 49 78c-11 11-5 30 13 40 11 6 27 8 46 4" fill="none" stroke="${C.teal}" stroke-width=".9" opacity=".6"/>
    <path d="M129 96c21-28 48-32 62-18 11 11 5 30-13 40-11 6-27 8-46 4" fill="none" stroke="${C.teal}" stroke-width=".9" opacity=".6"/>
    <g filter="url(#${k}-glow)">
      <ellipse cx="72" cy="101" rx="12" ry="17" fill="none" stroke="${C.ember}" stroke-width="2"/>
      <path d="M72 88c7 9 8 18 0 26-8-8-7-17 0-26z" fill="${C.emberHot}"/>
      <ellipse cx="168" cy="101" rx="12" ry="17" fill="none" stroke="${C.ember}" stroke-width="2"/>
      <path d="M168 88c7 9 8 18 0 26-8-8-7-17 0-26z" fill="${C.emberHot}"/>
    </g>
    <path d="M111 118c-12-15-12-37 0-51 9-11 19-19 20-34M129 117c12-15 12-37 0-51-9-11-19-19-20-34" fill="none" stroke="${C.tealDim}" stroke-width="3"/>
    <ellipse cx="120" cy="130" rx="14" ry="24" fill="${C.deep}" stroke="${C.teal}" stroke-width="1.2"/>
    <g filter="url(#${k}-glow)">
      <ellipse cx="120" cy="136" rx="7" ry="13" fill="${C.emberHot}" opacity=".9"/>
      <ellipse cx="120" cy="142" rx="3" ry="6" fill="${C.mint}"/>
    </g>
    <path d="M108 112c-10-5-18-12-24-22M132 112c10-5 18-12 24-22M108 85c-9-1-17-5-23-11M132 85c9-1 17-5 23-11" fill="none" stroke="${C.teal}" stroke-width="1.2" opacity=".7"/>
    <g fill="url(#${k}-ember)" opacity=".82">
      <circle cx="55" cy="139" r="2"/><circle cx="83" cy="154" r="1.2"/><circle cx="178" cy="147" r="1.8"/>
      <circle cx="151" cy="161" r="1"/><circle cx="120" cy="73" r="1.4"/>
    </g>
    <path d="M117 163c-2 8-7 15-15 20M123 163c2 8 7 15 15 20" fill="none" stroke="${C.tealDim}" stroke-width="2" stroke-linecap="round"/>`);
}

// ——— THE SALT-WRAITH ————————————————————————————————————————————————
function saltWraith() {
  const k = 'salt-wraith';
  return enemyShell(k, 'Salt-Wraith', `
    <g opacity=".4" fill="${C.teal}" filter="url(#${k}-soft)">
      <ellipse cx="121" cy="112" rx="55" ry="70"/>
    </g>
    <path d="M121 38c-27 0-47 21-48 50-1 18 8 33 8 49 0 18-11 28-15 45l22-8 8 15 18-13 15 16 15-16 18 13 8-15 22 8c-4-17-15-27-15-45 0-16 9-31 8-49-1-29-21-50-48-50z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.2"/>
    <path d="M88 92c7-19 18-31 33-35 16 4 26 16 33 35-10-9-21-13-33-13s-23 4-33 13z" fill="${C.ink}" opacity=".82"/>
    <path d="M92 127c-3 27-11 42-22 57M149 127c3 27 11 42 22 57M103 139c-2 18-6 30-12 41M139 139c2 18 6 30 12 41" fill="none" stroke="${C.teal}" stroke-width=".9" opacity=".35"/>
    <g filter="url(#${k}-glow)">
      <path d="M103 89c4-3 9-3 12 0-3 4-8 4-12 0z" fill="${C.mint}"/>
      <path d="M126 89c4-3 9-3 12 0-3 4-8 4-12 0z" fill="${C.mint}"/>
      <circle cx="121" cy="102" r="2" fill="${C.ember}"/>
    </g>
    <path d="M108 70l5-23 7 16 6-27 7 26 7-18 4 26" fill="none" stroke="${C.bone}" stroke-width="1.1" opacity=".55"/>
    <g fill="${C.bone}" opacity=".7">
      <path d="M73 122l-8-8 4 15-10-4 12 11zM169 122l8-8-4 15 11-4-13 11z"/>
    </g>
    <path d="M94 121c-13 9-22 21-25 36M148 121c13 9 22 21 25 36" fill="none" stroke="${C.teal}" stroke-width="1.6" opacity=".45"/>
    <g fill="${C.teal}" opacity=".62">
      <circle cx="78" cy="174" r="1.5"/><circle cx="165" cy="176" r="1.2"/><circle cx="121" cy="190" r="1.8"/>
    </g>`);
}

// ——— THE DROWNED CHOIR ———————————————————————————————————————————————
function drownedChoir() {
  const k = 'drowned-choir';
  return enemyShell(k, 'Drowned Choir', `
    <g filter="url(#${k}-glow)" opacity=".28" fill="none" stroke="${C.ember}" stroke-width="1.4">
      <circle cx="120" cy="119" r="69"/><circle cx="120" cy="119" r="84"/><circle cx="120" cy="119" r="99"/>
    </g>
    <path d="M120 57c-22 0-38 16-38 36 0 13 6 23 6 34 0 15-8 24-14 36l21-5 9 18 16-9 16 9 9-18 21 5c-6-12-14-21-14-36 0-11 6-21 6-34 0-20-16-36-38-36z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.2"/>
    <path d="M92 91c8-11 18-17 28-17s20 6 28 17c-8 8-18 12-28 12s-20-4-28-12z" fill="${C.ink}"/>
    <g filter="url(#${k}-glow)">
      <ellipse cx="108" cy="90" rx="5" ry="3" fill="${C.ember}"/>
      <ellipse cx="132" cy="90" rx="5" ry="3" fill="${C.ember}"/>
      <path d="M104 119c5-10 27-10 32 0-5 16-27 16-32 0z" fill="${C.emberDim}"/>
      <path d="M109 119h22M111 125h18" stroke="${C.emberHot}" stroke-width="1.2"/>
    </g>
    <g transform="translate(-4 4)">
      <path d="M56 124c-18 4-26 21-18 37 6 13 20 15 29 7 8-8 5-20-2-25-6-5-15-2-16 5-1 5 3 8 7 7" fill="${C.deep}" stroke="${C.tealDim}" stroke-width="1.2"/>
      <ellipse cx="60" cy="150" rx="5" ry="2.4" fill="${C.emberHot}"/>
    </g>
    <g transform="translate(4 4)">
      <path d="M184 124c18 4 26 21 18 37-6 13-20 15-29 7-8-8-5-20 2-25 6-5 15-2 16 5 1 5-3 8-7 7" fill="${C.deep}" stroke="${C.tealDim}" stroke-width="1.2"/>
      <ellipse cx="180" cy="150" rx="5" ry="2.4" fill="${C.emberHot}"/>
    </g>
    <path d="M89 139c-5 18-1 32 12 42M151 139c5 18 1 32-12 42" fill="none" stroke="${C.teal}" stroke-width="1" opacity=".4"/>
    <path d="M108 166c8 7 17 7 25 0" fill="none" stroke="${C.teal}" stroke-width="1.3"/>
    <g fill="${C.mint}" opacity=".5">
      <circle cx="78" cy="67" r="1.2"/><circle cx="92" cy="51" r=".8"/><circle cx="159" cy="63" r="1.4"/><circle cx="177" cy="86" r=".9"/>
    </g>`);
}

// ——— THE HOOK-FIEND ————————————————————————————————————————————————
function hookFiend() {
  const k = 'hook-fiend';
  return enemyShell(k, 'Hook-Fiend', `
    <g filter="url(#${k}-glow)" opacity=".3" stroke="${C.teal}" fill="none" stroke-width="1">
      <path d="M37 55c26 9 34 22 34 45M197 49c-29 12-40 29-40 51"/>
    </g>
    <path d="M101 75c-15 4-24 16-25 32-1 12 6 20 17 23l-7 18 21 9 11-15 13 16 18-10-6-18c11-5 17-15 15-27-2-14-13-25-27-27z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.2"/>
    <path d="M93 82c-4-13 0-25 8-34l5 17 13-24 2 22 14-18 1 20 12-9-3 27" fill="none" stroke="${C.rust}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M83 102c-18-4-30-15-38-31M153 99c17-3 30-11 40-25" fill="none" stroke="${C.tealDim}" stroke-width="4" stroke-linecap="round"/>
    <g fill="none" stroke="${C.bone}" stroke-width="2.2" stroke-linecap="round">
      <path d="M45 71c-11 1-18 10-15 20 3 11 15 15 24 8"/>
      <path d="M47 70l3 12M57 73l-1 14"/>
      <path d="M193 74c10 2 15 11 11 20-4 10-16 12-24 5"/>
      <path d="M191 73l-3 12M181 74l2 13"/>
    </g>
    <path d="M43 98c-7 15-1 27 11 32M199 98c7 15 1 27-11 32" fill="none" stroke="${C.rust}" stroke-width="1.2" opacity=".65"/>
    <g filter="url(#${k}-glow)">
      <path d="M103 105c3-3 7-3 10 0-3 4-7 4-10 0z" fill="${C.emberHot}"/>
      <path d="M127 105c3-3 7-3 10 0-3 4-7 4-10 0z" fill="${C.emberHot}"/>
    </g>
    <path d="M110 119c5-5 13-5 18 0-3 7-15 7-18 0z" fill="${C.ink}"/>
    <path d="M111 128l3 8 4-8 5 8 4-8 3 7" fill="${C.bone}" opacity=".8"/>
    <path d="M100 145l-6 22M138 145l6 22M112 155l-2 18M128 155l2 18" stroke="${C.tealDim}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M96 158c9 5 16 5 25 0M142 158c-9 5-16 5-25 0" fill="none" stroke="${C.teal}" stroke-width=".8" opacity=".45"/>
    <g fill="${C.ember}" opacity=".65">
      <circle cx="67" cy="133" r="1.4"/><circle cx="174" cy="130" r="1"/><circle cx="121" cy="45" r="1.2"/>
    </g>`);
}

// ——— THE GLASS EEL ————————————————————————————————————————————————
function glassEel() {
  const k = 'glass-eel';
  return enemyShell(k, 'Glass Eel', `
    <g opacity=".45" fill="${C.teal}" filter="url(#${k}-soft)">
      <path d="M27 139c48-51 118-74 188-52-34 58-119 89-188 52z"/>
    </g>
    <path d="M31 151c29-52 91-80 157-61 17 5 29 14 42 26-26 23-58 34-96 35-36 1-68-1-103-0z" fill="url(#${k}-body)" stroke="${C.glass}" stroke-width="1.1" opacity=".88"/>
    <path d="M36 151c37-1 72 2 104 1 37-1 65-12 88-33" fill="none" stroke="${C.mint}" stroke-width="1.4" opacity=".7"/>
    <path d="M208 116c12-7 21-7 26 3-6 9-16 12-28 7" fill="${C.deep}" stroke="${C.glass}" stroke-width="1.2"/>
    <path d="M207 119l4 8 5-10 5 9 5-8" fill="none" stroke="${C.mint}" stroke-width="1.3"/>
    <path d="M217 114c2-1 4-1 6 1" stroke="${C.emberHot}" stroke-width="2"/>
    <g fill="${C.emberHot}" filter="url(#${k}-glow)">
      <circle cx="218" cy="114" r="2.2"/>
    </g>
    <path d="M91 96l-19-29 9 40M118 87l-5-40 18 35M150 90l15-37 1 44M178 99l30-26-17 39" fill="none" stroke="${C.glass}" stroke-width="1.3" opacity=".72"/>
    <g fill="${C.mint}" opacity=".45">
      <path d="M73 116l6-9 5 11-5 9z"/><path d="M119 110l8-13 5 15-7 7z"/><path d="M159 111l7-12 6 14-8 8z"/>
    </g>
    <path d="M47 132c15-15 34-25 54-31M37 142c20-15 42-25 65-31" fill="none" stroke="${C.tealDim}" stroke-width=".9" opacity=".55"/>
    <path d="M68 145c19-10 39-15 60-14M85 156c19-7 39-10 58-8" fill="none" stroke="${C.teal}" stroke-width=".9" opacity=".45"/>
    <g fill="${C.teal}" opacity=".6">
      <circle cx="55" cy="104" r="1.5"/><circle cx="104" cy="73" r="1"/><circle cx="189" cy="77" r="1.4"/>
    </g>`);
}

// ——— THE BELL-RINGER ————————————————————————————————————————————————
function bellRinger() {
  const k = 'bell-ringer';
  return enemyShell(k, 'Bell-Ringer', `
    <g filter="url(#${k}-glow)" opacity=".28" fill="none" stroke="${C.ember}" stroke-width="1.3">
      <circle cx="142" cy="100" r="58"/><circle cx="142" cy="100" r="74"/>
    </g>
    <path d="M86 188c2-39 6-70 16-93l9-31c2-8 7-12 13-12 6 0 10 4 12 12l9 31c10 23 14 54 16 93z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.2"/>
    <path d="M108 86c-7-4-12-8-16-15M136 85c8-3 13-7 18-13M105 108l-13-9M139 108l14-8" fill="none" stroke="${C.teal}" stroke-width=".8" opacity=".5"/>
    <path d="M109 66c0-15 7-25 16-25s16 10 16 25c-5 5-10 7-16 7s-11-2-16-7z" fill="${C.bone}" opacity=".86"/>
    <path d="M112 47c4 4 8 5 13 4 5 1 9 0 13-4" fill="none" stroke="${C.rust}" stroke-width="1.2"/>
    <path d="M111 56c-8 16-9 31-2 45 7-5 12-5 18 0 7-14 6-29-2-45" fill="${C.deep}" stroke="${C.tealDim}" stroke-width=".9"/>
    <g filter="url(#${k}-glow)">
      <path d="M116 66c2-2 5-2 7 0-2 3-5 3-7 0z" fill="${C.emberHot}"/>
      <path d="M130 66c2-2 5-2 7 0-2 3-5 3-7 0z" fill="${C.emberHot}"/>
    </g>
    <path d="M95 118c-14 9-24 19-31 33M158 118c14 9 24 19 31 33" fill="none" stroke="${C.bone}" stroke-width="3" stroke-linecap="round" opacity=".75"/>
    <path d="M64 145c-4 11 1 19 9 22M190 145c4 11-1 19-9 22" fill="none" stroke="${C.rust}" stroke-width="1.6"/>
    <path d="M142 102l8 19" stroke="${C.rust}" stroke-width="1.5"/>
    <g filter="url(#${k}-glow)">
      <path d="M137 101c7-4 13-4 20 0l6 10h-32z" fill="url(#${k}-ember)"/>
      <path d="M145 111v14l4 3 4-3v-14" fill="none" stroke="${C.emberHot}" stroke-width="1.4"/>
      <circle cx="149" cy="129" r="3.5" fill="${C.emberHot}"/>
    </g>
    <path d="M91 169c16 7 32 9 48 0M82 186h113" fill="none" stroke="${C.teal}" stroke-width=".8" opacity=".4"/>
    <g fill="${C.ember}" opacity=".7">
      <circle cx="61" cy="79" r="1.3"/><circle cx="207" cy="139" r="1"/><circle cx="174" cy="57" r="1.6"/><circle cx="82" cy="132" r=".9"/>
    </g>`);
}

// ——— THE TIDE-CRAB ————————————————————————————————————————————————
function tideCrab() {
  const k = 'tide-crab';
  return enemyShell(k, 'Tide-Crab', `
    <g filter="url(#${k}-glow)" opacity=".32" fill="none" stroke="${C.teal}" stroke-width="1">
      <path d="M27 89c17 2 29 9 39 20M212 84c-17 4-29 12-38 24"/>
    </g>
    <ellipse cx="120" cy="127" rx="59" ry="43" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.3"/>
    <path d="M84 103c10-13 24-20 38-20 16 0 31 8 41 23-11 8-25 12-40 12-16 0-29-6-39-15z" fill="${C.deep}" stroke="${C.teal}" stroke-width="1" opacity=".7"/>
    <path d="M99 92l8 13M121 85l2 17M143 92l-7 14" stroke="${C.bone}" stroke-width="2" opacity=".55"/>
    <path d="M80 139c12-5 23-4 31 4-7 12-19 15-31 8zM160 139c-12-5-23-4-31 4 7 12 19 15 31 8z" fill="${C.ink}" opacity=".7"/>
    <g filter="url(#${k}-glow)">
      <circle cx="103" cy="99" r="4" fill="${C.emberHot}"/>
      <circle cx="137" cy="99" r="4" fill="${C.emberHot}"/>
      <circle cx="103" cy="99" r="1.4" fill="${C.ink}"/>
      <circle cx="137" cy="99" r="1.4" fill="${C.ink}"/>
    </g>
    <path d="M84 155c-10 13-17 23-17 34M156 155c10 13 17 23 17 34M102 168l-4 22M138 168l4 22" fill="none" stroke="${C.tealDim}" stroke-width="4" stroke-linecap="round"/>
    <path d="M71 95C49 82 30 82 20 97c-10 17 2 35 21 39-1 12 6 22 18 23 11 1 18-7 17-18-8-1-14-8-13-16 1-7 6-10 12-9-2-8-1-15-4-21z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.3"/>
    <path d="M169 95c22-13 41-13 51 2 10 17-2 35-21 39 1 12-6 22-18 23-11 1-18-7-17-18 8-1 14-8 13-16-1-7-6-10-12-9 2-8 1-15 4-21z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.3"/>
    <path d="M33 109c13-4 22 3 23 14-11 6-21 3-27-7M207 109c-13-4-22 3-23 14 11 6 21 3 27-7" fill="${C.deep}" stroke="${C.teal}" stroke-width="1.1"/>
    <path d="M94 129c13 4 39 4 52 0" fill="none" stroke="${C.emberDim}" stroke-width="1.2" opacity=".8"/>
    <g fill="${C.teal}" opacity=".55">
      <circle cx="52" cy="166" r="1.3"/><circle cx="188" cy="173" r="1"/><circle cx="121" cy="187" r="1.5"/>
    </g>`);
}

// ——— THE TIDEWARDEN ————————————————————————————————————————————————
function tidewarden() {
  const k = 'tidewarden';
  return enemyShell(k, 'Tidewarden', `
    <g opacity=".25" fill="${C.teal}" filter="url(#${k}-soft)">
      <ellipse cx="120" cy="115" rx="66" ry="88"/>
    </g>
    <path d="M93 70c0-15 12-26 27-26s27 11 27 26v20H93z" fill="${C.bone}" opacity=".8"/>
    <path d="M102 66c5-6 11-9 18-9s13 3 18 9v23h-36z" fill="${C.ink}"/>
    <g filter="url(#${k}-glow)">
      <path d="M108 68c3-2 6-2 9 0-3 3-6 3-9 0z" fill="${C.teal}"/>
      <path d="M124 68c3-2 6-2 9 0-3 3-6 3-9 0z" fill="${C.teal}"/>
    </g>
    <path d="M100 89c-14 11-20 27-19 49l4 47h70l4-47c1-22-5-38-19-49-10 8-30 8-40 0z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.3"/>
    <path d="M94 103l-26 26 12 14 25-17M146 103l26 26-12 14-25-17" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.2"/>
    <path d="M87 143c-9 15-14 27-15 41M153 143c9 15 14 27 15 41" fill="none" stroke="${C.tealDim}" stroke-width="5" stroke-linecap="round"/>
    <path d="M82 181l-2 9M158 181l2 9" stroke="${C.bone}" stroke-width="2"/>
    <path d="M112 100l8 38M128 100l-8 38" fill="none" stroke="${C.teal}" stroke-width=".9" opacity=".6"/>
    <path d="M120 108l5 9-5 10-5-10z" fill="url(#${k}-teal)" opacity=".8"/>
    <path d="M108 133c8-5 16-5 24 0M104 145c11-4 21-4 32 0" fill="none" stroke="${C.rust}" stroke-width="1.1" opacity=".65"/>
    <path d="M54 44v139" stroke="${C.tealDim}" stroke-width="2.2"/>
    <path d="M54 44l-13 24h26zM54 69c-10 5-12 15-6 22M54 69c10 5 12 15 6 22" fill="none" stroke="${C.bone}" stroke-width="1.6"/>
    <path d="M190 67l-7 113" stroke="${C.rust}" stroke-width="1.7" opacity=".8"/>
    <g filter="url(#${k}-glow)">
      <path d="M120 47c8 0 14 5 14 12 0 9-9 17-14 24-5-7-14-15-14-24 0-7 6-12 14-12z" fill="${C.emberHot}" opacity=".9"/>
    </g>
    <path d="M96 163l7 22M144 163l-7 22" stroke="${C.teal}" stroke-width=".8" opacity=".4"/>
    <g fill="${C.teal}" opacity=".6">
      <circle cx="45" cy="161" r="1.3"/><circle cx="202" cy="151" r="1.1"/><circle cx="87" cy="193" r=".9"/>
    </g>`);
}

// ——— THE BELL-EATER ————————————————————————————————————————————————
function bellEater() {
  const k = 'bell-eater';
  return enemyShell(k, 'Bell-Eater', `
    <g opacity=".38" fill="${C.ember}" filter="url(#${k}-soft)">
      <ellipse cx="123" cy="116" rx="48" ry="55"/>
    </g>
    <path d="M80 90c-17 19-22 44-15 69 8 28 30 44 57 44s48-16 56-44c7-25 2-50-15-69-19 11-63 11-83 0z" fill="url(#${k}-body)" stroke="${C.tealDim}" stroke-width="1.3"/>
    <path d="M57 74c-12 4-19 15-17 27 7 3 15 1 21-5M189 74c12 4 19 15 17 27-7 3-15 1-21-5" fill="none" stroke="${C.bone}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M55 105c-22 11-33 29-31 57M193 105c22 11 33 29 31 57M72 123c-18 8-24 24-22 44M176 123c18 8 24 24 22 44" fill="none" stroke="${C.tealDim}" stroke-width="3" stroke-linecap="round"/>
    <path d="M92 101c16 8 46 8 63 0M88 126c21 12 47 12 71 0M93 153c17 12 38 12 55 0" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M98 113l7 10 7-10M110 139l7 10 7-10M124 113l7 10 7-10M135 139l7 10 7-10M94 158l6 9 7-9M139 158l6 9 7-9" fill="${C.bone}" opacity=".8"/>
    <g filter="url(#${k}-glow)">
      <path d="M109 104c5-3 9-3 14 0-4 5-10 5-14 0z" fill="${C.emberHot}"/>
      <path d="M134 104c5-3 9-3 14 0-4 5-10 5-14 0z" fill="${C.emberHot}"/>
    </g>
    <path d="M103 89c12-8 27-8 39 0l-8 12h-23z" fill="${C.bone}" opacity=".9"/>
    <g filter="url(#${k}-glow)">
      <path d="M109 88c6-9 17-9 23 0l-5 7h-13z" fill="url(#${k}-ember)"/>
    </g>
    <path d="M97 178l-9 15M151 178l9 15M112 185l-3 14M139 185l3 14" stroke="${C.tealDim}" stroke-width="3.5" stroke-linecap="round"/>
    <g fill="${C.ember}" opacity=".7">
      <circle cx="67" cy="62" r="1.5"/><circle cx="174" cy="53" r="1"/><circle cx="205" cy="174" r="1.3"/><circle cx="42" cy="182" r=".9"/>
    </g>`);
}

// ——— THE LOST LIGHT ————————————————————————————————————————————————
function lostLight() {
  const k = 'lost-light';
  return enemyShell(k, 'Lost Light', `
    <g opacity=".42" fill="${C.ember}" filter="url(#${k}-soft)">
      <circle cx="120" cy="115" r="46"/>
    </g>
    <g opacity=".6" fill="${C.teal}">
      <circle cx="63" cy="91" r="1.4"/><circle cx="184" cy="83" r="1"/><circle cx="180" cy="153" r="1.7"/><circle cx="61" cy="158" r=".9"/>
    </g>
    <path d="M121 48c-20 20-33 38-33 57 0 17 13 30 33 30s33-13 33-30c0-19-13-37-33-57z" fill="url(#${k}-ember)" opacity=".88"/>
    <path d="M121 72c-12 14-19 25-19 37 0 10 8 17 19 17s19-7 19-17c0-12-7-23-19-37z" fill="${C.emberHot}" opacity=".85"/>
    <path d="M121 93c-5 7-8 13-8 19 0 5 4 8 8 8s8-3 8-8c0-6-3-12-8-19z" fill="${C.mint}"/>
    <path d="M79 135c-17 14-27 29-30 48M163 135c17 14 27 29 30 48M99 141c-9 18-12 35-9 52M143 141c9 18 12 35 9 52" fill="none" stroke="${C.ember}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    <path d="M88 117c-9-1-16-6-21-14M154 117c9-1 16-6 21-14" fill="none" stroke="${C.emberHot}" stroke-width="1.4" opacity=".55"/>
    <g opacity=".85">
      <ellipse cx="98" cy="106" rx="4" ry="5.5" fill="${C.ink}"/>
      <ellipse cx="144" cy="106" rx="4" ry="5.5" fill="${C.ink}"/>
      <path d="M104 124c10 6 24 6 34 0" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <path d="M58 184c21-11 52-16 63-16 16 0 42 5 61 16" fill="none" stroke="${C.teal}" stroke-width="1.1" opacity=".3"/>
    <g fill="${C.emberHot}" opacity=".9">
      <circle cx="91" cy="58" r="1.6"/><circle cx="151" cy="67" r="1.1"/><circle cx="168" cy="119" r="1.3"/><circle cx="72" cy="127" r=".9"/>
    </g>`);
}

// ——— THE DROWNED SUN ————————————————————————————————————————————————
function drownedSun() {
  const k = 'drowned-sun';
  return enemyShell(k, 'The Drowned Sun', `
    <g opacity=".42" fill="${C.ember}" filter="url(#${k}-soft)">
      <circle cx="120" cy="103" r="77"/>
    </g>
    <g opacity=".62" fill="none" stroke="${C.ember}">
      <circle cx="120" cy="104" r="91" stroke-width=".8" stroke-dasharray="2 9"/>
      <circle cx="120" cy="104" r="79" stroke-width=".6" stroke-dasharray="1 13"/>
    </g>
    <g fill="url(#${k}-ember)" opacity=".8">
      <path d="M120 13l8 39-8 13-8-13z"/><path d="M120 195l8-39-8-13-8 13z"/>
      <path d="M29 104l39-8 13 8-13 8z"/><path d="M211 104l-39-8-13 8 13 8z"/>
      <path d="M55 39l28 28-2 15-14-3z"/><path d="M185 169l-28-28 2-15 14 3z"/>
      <path d="M185 39l-28 28 2 15 14-3z"/><path d="M55 169l28-28-2-15-14 3z"/>
    </g>
    <circle cx="120" cy="104" r="58" fill="${C.emberDim}" opacity=".45"/>
    <circle cx="120" cy="104" r="48" fill="url(#${k}-ember)" opacity=".9"/>
    <circle cx="120" cy="104" r="39" fill="${C.emberHot}" opacity=".22"/>
    <g fill="${C.ink}" opacity=".82">
      <path d="M91 91c9-7 20-7 28 0-9 5-19 5-28 0z"/>
      <path d="M121 91c9-7 20-7 28 0-9 5-19 5-28 0z" transform="translate(9 0)"/>
      <path d="M101 128c11-10 27-10 38 0-5 15-31 15-38 0z"/>
    </g>
    <g filter="url(#${k}-glow)">
      <circle cx="105" cy="91" r="3" fill="${C.mint}"/>
      <circle cx="143" cy="91" r="3" fill="${C.mint}"/>
      <path d="M108 133c8 5 17 5 25 0" fill="none" stroke="${C.emberHot}" stroke-width="1.4"/>
    </g>
    <path d="M100 64l8 18M120 55l3 20M141 64l-8 18" stroke="${C.ink}" stroke-width="2.4" opacity=".55"/>
    <path d="M82 148c-15 12-23 25-24 42M158 148c15 12 23 25 24 42M104 161c-6 15-7 28-4 41M136 161c6 15 7 28 4 41" fill="none" stroke="${C.tealDim}" stroke-width="2" opacity=".6"/>
    <g fill="${C.mint}" opacity=".6">
      <circle cx="56" cy="98" r="1.2"/><circle cx="183" cy="72" r="1.5"/><circle cx="173" cy="151" r="1"/><circle cx="74" cy="154" r=".8"/>
    </g>
    <path d="M31 188c25-7 53-10 89-10s64 3 89 10" fill="none" stroke="${C.teal}" stroke-width="1.1" opacity=".35"/>`);
}

const ENEMY_ART = {
  'brine-hound': brineHound,
  'lantern-moth': lanternMoth,
  'salt-wraith': saltWraith,
  'drowned-choir': drownedChoir,
  'hook-fiend': hookFiend,
  'glass-eel': glassEel,
  'bell-ringer': bellRinger,
  'tide-crab': tideCrab,
  tidewarden: tidewarden,
  'bell-eater': bellEater,
  'lost-light': lostLight,
  'drowned-sun': drownedSun,
};

export function enemyArt(id) {
  const make = ENEMY_ART[id] || brineHound;
  return make();
}

// ——— THE LANTERN-KEEPER ———————————————————————————————————————————————
export function keeperArt() {
  return `<svg viewBox="0 0 320 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Lantern-Keeper" preserveAspectRatio="xMidYMid meet">
    <defs>
      <radialGradient id="keeper-back" cx="50%" cy="42%" r="62%">
        <stop offset="0" stop-color="#123e40" stop-opacity=".9"/>
        <stop offset=".55" stop-color="#082328" stop-opacity=".45"/>
        <stop offset="1" stop-color="#02090b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="keeper-lantern" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff3c4"/>
        <stop offset=".3" stop-color="#ffc06a"/>
        <stop offset=".7" stop-color="#ff7b3a"/>
        <stop offset="1" stop-color="#ff7b3a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="keeper-cloak" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#173f42"/>
        <stop offset=".45" stop-color="#0b262b"/>
        <stop offset="1" stop-color="#031013"/>
      </linearGradient>
      <linearGradient id="keeper-rim" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#46e1cf" stop-opacity="0"/>
        <stop offset=".55" stop-color="#46e1cf" stop-opacity=".75"/>
        <stop offset="1" stop-color="#c9fff6" stop-opacity="0"/>
      </linearGradient>
      <filter id="keeper-glow" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="7" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="keeper-soft" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="18"/>
      </filter>
      <clipPath id="keeper-arch"><path d="M35 391V167C35 78 91 24 160 24s125 54 125 143v224z"/></clipPath>
    </defs>
    <rect width="320" height="420" fill="url(#keeper-back)"/>
    <g clip-path="url(#keeper-arch)">
      <rect width="320" height="420" fill="#041013"/>
      <g opacity=".28" fill="none" stroke="#46e1cf" stroke-width=".8">
        <circle cx="160" cy="183" r="131"/><circle cx="160" cy="183" r="104"/><circle cx="160" cy="183" r="78"/>
      </g>
      <g opacity=".28" fill="#46e1cf">
        <circle cx="67" cy="136" r="1.4"/><circle cx="250" cy="105" r="1.1"/><circle cx="227" cy="195" r="1.7"/>
        <circle cx="88" cy="238" r="1"/><circle cx="279" cy="258" r="1.2"/><circle cx="52" cy="311" r=".9"/>
      </g>
      <path d="M47 380c48-19 73-40 81-78M274 380c-41-19-73-41-90-85" fill="none" stroke="#0d3b3e" stroke-width="2"/>
      <ellipse cx="160" cy="384" rx="121" ry="15" fill="#02090b" opacity=".7"/>
      <g filter="url(#keeper-soft)" opacity=".55">
        <ellipse cx="240" cy="206" rx="62" ry="66" fill="#ff7b3a"/>
      </g>
      <path d="M130 97c-4 18-11 33-25 45-28 25-45 61-48 112l-8 134h164l-3-137c-2-54-19-91-50-116-13-11-21-24-24-41z" fill="url(#keeper-cloak)" stroke="#1d5a5b" stroke-width="1.2"/>
      <path d="M124 103c-13 23-24 34-42 46l19 25 17-13 4 22 12-12 9 16 10-29 14 24 13-8-2-20 25 15 14-21c-19-15-30-29-36-49-16 11-42 14-57 4z" fill="#0a2327" stroke="#46e1cf" stroke-width=".7" opacity=".9"/>
      <path d="M117 103c4-26 16-42 37-42 20 0 33 16 37 42-4 14-16 23-34 23-20 0-34-9-40-23z" fill="#02090b"/>
      <path d="M121 99c8 16 21 24 37 24 13 0 25-6 32-18" fill="none" stroke="#46e1cf" stroke-width="1.1" opacity=".55"/>
      <g filter="url(#keeper-glow)">
        <path d="M136 100c4-4 10-4 14 0-3 5-10 5-14 0z" fill="#9affee"/>
        <path d="M159 100c4-4 10-4 14 0-3 5-10 5-14 0z" fill="#9affee"/>
      </g>
      <path d="M120 111c10 8 25 11 38 7" fill="none" stroke="#1d5a5b" stroke-width="1.2"/>
      <path d="M118 133c7 31 11 61 11 90M169 134c-5 30-7 59-7 89" fill="none" stroke="#46e1cf" stroke-width=".8" opacity=".23"/>
      <path d="M101 176c-20 17-35 33-49 55l24 27 45-45M189 171c20 11 35 27 44 48l-17 27-35-29" fill="url(#keeper-cloak)" stroke="#1d5a5b" stroke-width="1.2"/>
      <path d="M52 231c-12 22-20 48-24 81M233 219c13 25 18 53 19 91" fill="none" stroke="#46e1cf" stroke-width=".9" opacity=".3"/>
      <path d="M133 270c-17 5-25 23-17 38 7 14 25 16 36 5 10-11 6-28-7-33-8-3-16 3-16 11 0 5 4 8 8 7" fill="#0c2b2f" stroke="#1d5a5b" stroke-width="1.2"/>
      <path d="M162 252c7 11 16 16 28 16 13 0 24-7 32-19" fill="none" stroke="#8d4b2b" stroke-width="2.2" opacity=".7"/>
      <path d="M124 313c18 9 45 10 68 1M111 338c30 13 74 13 103 0M102 365c36 14 83 14 116 0" fill="none" stroke="#46e1cf" stroke-width=".8" opacity=".2"/>
      <path d="M211 244c14 7 28 7 41 1" fill="none" stroke="#8d4b2b" stroke-width="2"/>
      <path d="M238 245c2 18-1 33-8 44M246 245c-2 18 2 33 8 44" fill="none" stroke="#ffc06a" stroke-width="1.2" opacity=".8"/>
      <path d="M230 288c1-18 9-31 24-31 15 0 23 13 24 31l-5 29h-38z" fill="#0c2b2f" stroke="#8d4b2b" stroke-width="1.3"/>
      <path d="M235 286h38M237 294h34M240 302h28" stroke="#46e1cf" stroke-width=".8" opacity=".45"/>
      <g filter="url(#keeper-glow)">
        <ellipse cx="254" cy="307" rx="14" ry="16" fill="url(#keeper-lantern)"/>
        <path d="M254 296c-4 8-7 12-7 17 0 4 3 6 7 6s7-2 7-6c0-5-3-9-7-17z" fill="#fff3c4"/>
      </g>
      <path d="M228 320c4 8 13 13 26 13s23-5 27-13" fill="none" stroke="#8d4b2b" stroke-width="1.6"/>
      <path d="M254 283v-11" stroke="#8d4b2b" stroke-width="1.2"/>
      <g fill="#ffc06a" filter="url(#keeper-glow)" opacity=".9">
        <circle cx="276" cy="273" r="1.5"/><circle cx="230" cy="264" r="1"/><circle cx="290" cy="303" r="1.1"/><circle cx="219" cy="285" r=".9"/>
      </g>
      <path d="M160 91c-2-16 3-27 10-39M168 88c4-12 11-18 20-25" fill="none" stroke="#ff7b3a" stroke-width="1" opacity=".5"/>
      <g fill="#ff7b3a" opacity=".65">
        <circle cx="160" cy="47" r="1.2"/><circle cx="188" cy="59" r="1"/><circle cx="186" cy="38" r="1.4"/><circle cx="148" cy="25" r="1"/>
      </g>
      <path d="M34 378c56-10 99-10 126-10s70 0 126 10" fill="none" stroke="url(#keeper-rim)" stroke-width="1.1"/>
      <path d="M35 392c31-6 61-8 92-8M193 384c31 0 61 2 92 8" stroke="#46e1cf" stroke-width=".8" opacity=".4"/>
    </g>
    <path d="M35 391V167C35 78 91 24 160 24s125 54 125 143v224" fill="none" stroke="#1d5a5b" stroke-width="1.5"/>
    <path d="M46 391V169C46 85 97 34 160 34s114 51 114 135v222" fill="none" stroke="#46e1cf" stroke-width=".6" opacity=".35"/>
  </svg>`;
}

// ——— CARD MOTIFS ————————————————————————————————————————————————————
const MOTIFS = {
  flame: `<path d="M24 5c3 9 12 13 12 24 0 8-5 14-12 14S12 37 12 29c0-7 4-11 8-16 0 6 2 9 5 11-2-8-1-14-1-19z" fill="currentColor" opacity=".9"/><path d="M24 23c2 4 5 6 5 10 0 4-2 6-5 6s-5-2-5-6c0-3 2-6 5-10z" fill="#ffc06a"/>`,
  drop: `<path d="M24 5c7 10 12 17 12 24 0 8-5 14-12 14S12 37 12 29C12 22 17 15 24 5z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M18 31c0 4 3 7 7 7" stroke="#ff7b3a" stroke-width="2" stroke-linecap="round"/>`,
  wave: `<path d="M4 20c6-8 12-8 18 0s12 8 18 0M4 30c6-8 12-8 18 0s12 8 18 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  lantern: `<path d="M16 12h16v20H16zM19 12V8h10v4M24 4v4M21 42h6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 18c-3 5-5 8-5 11 0 3 2 5 5 5s5-2 5-5c0-3-2-6-5-11z" fill="#ffc06a"/>`,
  bell: `<path d="M12 32c3-4 4-9 4-15 0-6 3-10 8-10s8 4 8 10c0 6 1 11 4 15H12zM20 35h8M24 4v3M24 38v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M24 34c2 4 4 7 4 9" stroke="#ff7b3a" stroke-width="1.8"/>`,
  moth: `<path d="M23 23C16 13 8 12 5 20c-3 8 5 15 18 10M25 23c7-10 15-11 18-3 3 8-5 15-18 10" fill="currentColor" opacity=".3" stroke="currentColor" stroke-width="1.6"/><path d="M24 18v19M20 13l4-5 4 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="22" r="3" fill="#ffc06a"/><circle cx="36" cy="22" r="3" fill="#ffc06a"/>`,
  anchor: `<circle cx="24" cy="10" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 14v26M14 20h20M9 29c1 8 7 13 15 13s14-5 15-13M9 29l-4 4M39 29l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  eye: `<path d="M5 24c7-10 13-14 19-14s12 4 19 14c-7 10-13 14-19 14S12 34 5 24z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="24" r="7" fill="currentColor" opacity=".4"/><circle cx="24" cy="24" r="3" fill="#ffc06a"/>`,
  shell: `<path d="M7 35c0-15 7-25 17-25s17 10 17 25z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 35c0-12 3-20 7-24M31 35c0-12-3-20-7-24M12 23c8 3 16 3 24 0M9 31c10 4 20 4 30 0" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".7"/>`,
  hook: `<path d="M14 7v18c0 9 6 15 14 15 7 0 11-4 11-10 0-5-3-8-7-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M32 22l4-5 1 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9 8h10" stroke="currentColor" stroke-width="2"/>`,
  ember: `<path d="M25 4c1 8 8 13 8 22 0 7-4 12-10 12S13 33 13 26c0-8 7-14 12-22z" fill="currentColor" opacity=".4"/><path d="M24 18c2 5 6 8 6 13 0 4-3 7-6 7s-6-3-6-7c0-5 4-8 6-13z" fill="#ffc06a"/><circle cx="36" cy="14" r="2" fill="#ff7b3a"/><circle cx="12" cy="20" r="1.4" fill="#ff7b3a"/>`,
  tide: `<path d="M5 18c6-7 12-7 18 0s12 7 18 0M5 27c6-7 12-7 18 0s12 7 18 0M5 36c6-7 12-7 18 0s12 7 18 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="13" r="2" fill="#ffc06a"/>`,
  sun: `<circle cx="24" cy="24" r="9" fill="currentColor" opacity=".5"/><circle cx="24" cy="24" r="5" fill="#ffc06a"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  moon: `<path d="M31 7c-10 1-18 8-18 18 0 9 7 16 16 16 4 0 8-1 11-4-12 1-21-8-21-19 0-5 2-9 5-12z" fill="currentColor" opacity=".7"/><circle cx="34" cy="12" r="2" fill="#ffc06a"/><circle cx="39" cy="20" r="1" fill="#ffc06a"/>`,
  key: `<circle cx="16" cy="19" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M21 24l15 15M30 33l5-5M34 37l5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="19" r="2" fill="#ffc06a"/>`,
  thread: `<path d="M8 8c18 0-2 15 15 15 17 0-1 17 17 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="8" r="3" fill="#ffc06a"/><path d="M37 35l-3 6 6-1" fill="none" stroke="currentColor" stroke-width="2"/>`,
  stone: `<path d="M13 12l13-5 11 7 4 12-7 13-13 2-11-8-2-12z" fill="currentColor" opacity=".35" stroke="currentColor" stroke-width="1.8"/><path d="M13 12l8 10 16-8M21 22l6 19M21 22l-3 21" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".7"/>`,
  wind: `<path d="M5 16h23c6 0 8-8 2-10M5 24h31c6 0 6 9 0 9-3 0-5-2-5-4M5 32h17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,
  salt: `<path d="M24 5l6 13 12 2-9 9 2 13-11-6-11 6 2-13-9-9 12-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 17v13M18 23h12" stroke="#ffc06a" stroke-width="1.4"/>`,
  glass: `<path d="M14 5h20l-3 17-7 7-7-7z" fill="currentColor" opacity=".25" stroke="currentColor" stroke-width="1.8"/><path d="M14 9h20M24 29v13M18 42h12M31 9l-7 15" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".75"/>`,
};

export function cardMotif(motif) {
  const body = MOTIFS[motif] || MOTIFS.ember;
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}

// ——— RELIC ICONS ————————————————————————————————————————————————————
const RELICS = {
  lantern: `<path d="M10 13h12v12H10zM12 13V9h8v4M16 5v4M13 28h7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16 16c-2 3-3 5-3 7 0 2 1 3 3 3s3-1 3-3c0-2-1-4-3-7z" fill="#ffc06a"/>`,
  bell: `<path d="M7 25c2-3 3-7 3-11 0-5 2-8 6-8s6 3 6 8c0 4 1 8 3 11H7zM13 27h6M16 4v2M16 29v3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16 26c2 3 3 5 3 6" stroke="#ff7b3a" stroke-width="1.5"/>`,
  shell: `<path d="M5 26C5 15 10 7 16 7s11 8 11 19z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11 26c0-8 2-14 5-17M21 26c0-8-2-14-5-17M8 17c5 2 11 2 16 0M7 23c6 2 12 2 18 0" fill="none" stroke="currentColor" stroke-width="1" opacity=".7"/>`,
  anchor: `<circle cx="16" cy="6" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 9v18M9 13h14M5 20c0 6 5 10 11 10s11-4 11-10M5 20l-2 3M27 20l2 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  ember: `<path d="M17 3c1 6 6 9 6 15 0 5-3 8-7 8s-7-3-7-8C9 12 14 9 17 3z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 13c1 3 4 5 4 8 0 3-2 4-4 4s-4-1-4-4c0-3 3-5 4-8z" fill="#ffc06a"/>`,
  eye: `<path d="M3 16C8 9 12 6 16 6s8 3 13 10c-5 7-9 10-13 10S8 23 3 16z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="16" r="4.5" fill="currentColor" opacity=".4"/><circle cx="16" cy="16" r="2" fill="#ffc06a"/>`,
  key: `<circle cx="10" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14 15l11 11M20 21l3-3M23 24l3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="12" r="1.5" fill="#ffc06a"/>`,
  thread: `<path d="M4 5c13 0-1 10 11 10 12 0-1 12 13 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="4" cy="5" r="2.2" fill="#ffc06a"/><path d="M26 24l-2 5 5-1" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  tide: `<path d="M3 11c4-5 8-5 12 0s8 5 14 0M3 18c4-5 8-5 12 0s8 5 14 0M3 25c4-5 8-5 12 0s8 5 14 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="7" r="1.5" fill="#ffc06a"/>`,
  sun: `<circle cx="16" cy="16" r="6" fill="currentColor" opacity=".45"/><circle cx="16" cy="16" r="3" fill="#ffc06a"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3 3M23 23l3 3M26 6l-3 3M9 23l-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
};

export function relicIcon(icon) {
  const body = RELICS[icon] || RELICS.ember;
  return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}

// ——— EVENT ART ——————————————————————————————————————————————————————
function eventShell(key, label, inner) {
  return `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">
    <defs>
      <radialGradient id="${key}-light" cx="50%" cy="45%" r="58%">
        <stop offset="0" stop-color="#16464a" stop-opacity=".9"/>
        <stop offset=".58" stop-color="#082328" stop-opacity=".6"/>
        <stop offset="1" stop-color="#02090b"/>
      </radialGradient>
      <linearGradient id="${key}-ember" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffc06a"/><stop offset=".6" stop-color="#ff7b3a"/><stop offset="1" stop-color="#8c341c"/>
      </linearGradient>
      <filter id="${key}-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="${key}-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
    </defs>
    <rect width="400" height="260" fill="url(#${key}-light)"/>
    <g opacity=".2" stroke="#46e1cf" stroke-width=".7" fill="none">
      <path d="M18 49l-8 31M55 23l-5 26M348 36l7 30M385 85l-6 25M73 225l-4 22M326 215l4 25"/>
    </g>
    ${inner}
    <ellipse cx="200" cy="247" rx="157" ry="10" fill="#02090b" opacity=".65"/>
  </svg>`;
}

const EVENTS = {
  shrine: () => eventShell('ev-shrine', 'A drowned shrine', `
    <g opacity=".32" fill="#ff7b3a" filter="url(#ev-shrine-soft)"><ellipse cx="200" cy="119" rx="55" ry="68"/></g>
    <path d="M132 218c9-31 16-62 15-99l-10-24 11-5 6 12c2-21 11-40 27-48v-17h19v17c17 8 25 27 27 48l6-12 11 5-10 24c-1 37 6 68 15 99z" fill="#0a2529" stroke="#1d5a5b" stroke-width="1.4"/>
    <path d="M158 113c4-25 19-41 42-41s39 16 43 41z" fill="#0c353b" stroke="#46e1cf" stroke-width=".9"/>
    <path d="M178 83c6-9 14-13 22-13s16 4 22 13" fill="none" stroke="#46e1cf" stroke-width=".8" opacity=".5"/>
    <path d="M177 145c5-7 15-12 23-12s18 5 23 12v54h-46z" fill="#02090b"/>
    <g filter="url(#ev-shrine-glow)">
      <path d="M200 161c-7 10-12 16-12 24 0 7 5 12 12 12s12-5 12-12c0-8-5-14-12-24z" fill="url(#ev-shrine-ember)"/>
      <circle cx="200" cy="182" r="4" fill="#fff3c4"/>
    </g>
    <path d="M161 177c-17 4-29 13-37 27M242 177c15 5 25 15 30 28" fill="none" stroke="#1d5a5b" stroke-width="3"/>
    <g fill="#ffc06a" opacity=".7"><circle cx="147" cy="142" r="1.5"/><circle cx="256" cy="113" r="1"/><circle cx="222" cy="67" r="1.2"/></g>
    <path d="M121 217c53-7 105-7 159 0" fill="none" stroke="#46e1cf" stroke-width="1" opacity=".4"/>`),
  wreck: () => eventShell('ev-wreck', 'A wreck in the dark', `
    <g fill="none" stroke="#1d5a5b" stroke-width="1" opacity=".7">
      <path d="M37 219c42-17 66-19 106-11 44 8 87 4 134-8 35-9 63-5 86 6"/>
      <path d="M55 205c27-10 49-11 76-6M270 194c25-4 44 0 60 8"/>
    </g>
    <path d="M85 185l56-31 102 18 31 31-141 7z" fill="#0a2529" stroke="#46e1cf" stroke-width="1.2"/>
    <path d="M118 172l20 17 17-19 18 19 19-18 17 18 20-19 18 18 18-18" fill="none" stroke="#1d5a5b" stroke-width="1"/>
    <path d="M212 158l5-105 7 2-4 103" fill="#0c353b" stroke="#46e1cf" stroke-width="1"/>
    <path d="M209 68l-25 57 26-8 25 8z" fill="#0a2529" stroke="#46e1cf" stroke-width=".9" opacity=".8"/>
    <path d="M211 72l-15 47M213 71l17 47" stroke="#1d5a5b" stroke-width=".6"/>
    <g filter="url(#ev-wreck-glow)" opacity=".85">
      <path d="M149 163c4-6 10-7 14 0 4-6 10-6 13 0l-3 14h-21z" fill="url(#ev-wreck-ember)"/>
    </g>
    <path d="M142 176l-16 30M171 175l14 32" fill="none" stroke="#8d4b2b" stroke-width="2.2"/>
    <path d="M116 211c28-5 65-5 102 0 27 4 48 5 67 3" fill="none" stroke="#46e1cf" stroke-width="1.2" opacity=".45"/>
    <g fill="#ff7b3a" opacity=".7"><circle cx="230" cy="119" r="1.3"/><circle cx="241" cy="143" r=".9"/><circle cx="192" cy="86" r="1.2"/></g>
    <path d="M68 170c-12 16-17 29-18 45M330 177c9 12 13 25 14 38" fill="none" stroke="#0c353b" stroke-width="2"/>`),
  well: () => eventShell('ev-well', 'The whisper-well', `
    <g opacity=".55" fill="none" stroke="#46e1cf" stroke-width=".9">
      <circle cx="200" cy="139" r="81"/><circle cx="200" cy="139" r="66"/><circle cx="200" cy="139" r="103"/>
    </g>
    <path d="M126 183c0-48 24-83 74-83s74 35 74 83z" fill="#0a2529" stroke="#46e1cf" stroke-width="1.2"/>
    <path d="M148 172c5-32 23-53 52-53s47 21 52 53z" fill="#02090b" stroke="#1d5a5b" stroke-width=".8"/>
    <ellipse cx="200" cy="181" rx="74" ry="19" fill="#0c353b" stroke="#46e1cf" stroke-width=".9"/>
    <ellipse cx="200" cy="181" rx="56" ry="13" fill="#02090b"/>
    <path d="M171 179c10-8 21-8 29 0s18 8 29 0" fill="none" stroke="#46e1cf" stroke-width="1.2" opacity=".7"/>
    <path d="M155 104h91l-6 15h-79z" fill="#0c353b" stroke="#1d5a5b" stroke-width="1"/>
    <path d="M164 104V78h72v26M198 78V59h6v19" fill="none" stroke="#1d5a5b" stroke-width="2"/>
    <g filter="url(#ev-well-glow)">
      <ellipse cx="200" cy="171" rx="21" ry="8" fill="#ff7b3a" opacity=".3"/>
      <path d="M200 153c-6-9-11-15-11-23 0-7 5-12 11-12s11 5 11 12c0 8-5 14-11 23z" fill="url(#ev-well-ember)"/>
    </g>
    <path d="M101 217c57-8 131-8 198 0" fill="none" stroke="#46e1cf" stroke-width="1.1" opacity=".4"/>
    <g fill="#46e1cf" opacity=".5"><circle cx="79" cy="104" r="1.3"/><circle cx="326" cy="87" r="1"/><circle cx="301" cy="160" r="1.4"/></g>`),
  mirror: () => eventShell('ev-mirror', 'The mirror pool', `
    <path d="M154 194c0-55 16-94 46-94s46 39 46 94z" fill="#0c353b" stroke="#46e1cf" stroke-width="1.3"/>
    <path d="M165 190c0-45 12-78 35-78s35 33 35 78z" fill="#06191c" stroke="#1d5a5b" stroke-width=".8"/>
    <path d="M200 121c-10 14-16 27-16 40 0 15 7 25 16 25s16-10 16-25c0-13-6-26-16-40z" fill="#46e1cf" opacity=".15"/>
    <path d="M200 125c-3 33-3 51 0 61 3-10 3-28 0-61z" fill="#ffc06a" opacity=".55"/>
    <path d="M176 154c7 11 17 18 29 21M220 148c-5 14-12 23-21 28" fill="none" stroke="#46e1cf" stroke-width=".8" opacity=".6"/>
    <g filter="url(#ev-mirror-glow)"><circle cx="188" cy="145" r="2.3" fill="#c9fff6"/><circle cx="213" cy="145" r="2.3" fill="#c9fff6"/></g>
    <path d="M141 194c-12 7-18 14-20 23h158c-2-9-8-16-20-23z" fill="#0a2529" stroke="#1d5a5b" stroke-width="1"/>
    <ellipse cx="200" cy="211" rx="87" ry="12" fill="#02090b" stroke="#46e1cf" stroke-width=".8" opacity=".7"/>
    <path d="M110 78c16-18 34-25 50-29M290 78c-16-18-34-25-50-29" fill="none" stroke="#1d5a5b" stroke-width="2.2"/>
    <g fill="#ffc06a" opacity=".6"><circle cx="151" cy="59" r="1.2"/><circle cx="251" cy="51" r="1.5"/><circle cx="281" cy="108" r=".9"/></g>`),
  garden: () => eventShell('ev-garden', 'The ember garden', `
    <path d="M0 219c60-16 103-11 143-23 43-13 70-38 111-36 51 2 78 28 146 34v66H0z" fill="#06181b"/>
    <g fill="none" stroke="#1d5a5b" stroke-width="1.5">
      <path d="M95 221c8-45 5-80 0-111M95 153c-15-13-25-28-25-47M95 170c17-14 27-28 28-46M145 221c4-29 1-53-4-73M142 177c-11-9-16-20-15-33M145 193c11-9 16-19 17-31M257 222c-6-41-2-70 5-94M262 165c14-11 21-24 20-39M257 184c-12-10-17-21-16-34M317 223c4-31 2-52-1-72M315 172c9-8 12-18 11-27"/>
    </g>
    <path d="M49 223c17-10 30-10 43-2M210 223c22-11 43-11 61-3" fill="none" stroke="#0c353b" stroke-width="2"/>
    <g filter="url(#ev-garden-glow)">
      <path d="M95 138c-5-8-10-13-10-20 0-6 4-10 10-10s10 4 10 10c0 7-5 12-10 20z" fill="url(#ev-garden-ember)"/>
      <path d="M262 151c-6-9-11-14-11-22 0-7 5-11 11-11s11 4 11 11c0 8-5 13-11 22z" fill="url(#ev-garden-ember)"/>
      <path d="M145 189c-4-6-8-10-8-16 0-4 3-8 8-8s8 4 8 8c0 6-4 10-8 16z" fill="#ff7b3a"/>
    </g>
    <g fill="#ffc06a" opacity=".7">
      <circle cx="61" cy="131" r="1.5"/><circle cx="76" cy="156" r="1"/><circle cx="182" cy="117" r="1.3"/><circle cx="304" cy="125" r="1.6"/><circle cx="217" cy="173" r="1"/>
    </g>
    <path d="M188 73c6-17 19-27 38-29-3 18-14 29-31 33 18 1 31 9 38 23-18 3-33-3-43-17 2 15-2 27-12 37-10-15-11-31-3-46 8 7 13 14 15 23 10-15 11-22-2-24z" fill="#0c353b" stroke="#46e1cf" stroke-width=".8" opacity=".8"/>
    <path d="M23 219c103-15 226-15 354 0" fill="none" stroke="#46e1cf" stroke-width="1" opacity=".35"/>`),
  door: () => eventShell('ev-door', 'The sealed door', `
    <g opacity=".45" fill="none" stroke="#46e1cf" stroke-width=".8">
      <path d="M112 221V77c0-47 39-72 88-72s88 25 88 72v144"/>
      <path d="M126 221V79c0-39 33-61 74-61s74 22 74 61v142"/>
    </g>
    <path d="M113 221V83c0-25 17-44 42-53v191zM287 221V83c0-25-17-44-42-53v191z" fill="#0a2529" stroke="#1d5a5b" stroke-width="1.4"/>
    <path d="M159 221V36c18-8 38-8 56 0v185z" fill="#06191c" stroke="#46e1cf" stroke-width="1.2"/>
    <path d="M187 36v185M169 62h12M205 62h12" stroke="#1d5a5b" stroke-width="1"/>
    <g filter="url(#ev-door-glow)">
      <path d="M200 92c-12 17-22 29-22 44 0 13 9 22 22 22s22-9 22-22c0-15-10-27-22-44z" fill="url(#ev-door-ember)" opacity=".55"/>
      <circle cx="200" cy="139" r="8" fill="#fff3c4" opacity=".25"/>
    </g>
    <circle cx="200" cy="139" r="31" fill="none" stroke="#ff7b3a" stroke-width="1" opacity=".55"/>
    <circle cx="200" cy="139" r="47" fill="none" stroke="#46e1cf" stroke-width=".7" opacity=".28" stroke-dasharray="2 7"/>
    <path d="M104 223c61-10 128-10 192 0" fill="none" stroke="#46e1cf" stroke-width="1.1" opacity=".45"/>
    <g fill="#ffc06a" opacity=".8"><circle cx="173" cy="58" r="1.1"/><circle cx="231" cy="81" r="1.4"/><circle cx="217" cy="197" r="1"/><circle cx="154" cy="176" r=".9"/></g>`),
};

export function eventArt(key) {
  const make = EVENTS[key] || EVENTS.door;
  return make();
}

// ——— UI ICONS ————————————————————————————————————————————————————————
const UI_ICONS = {
  heart: `<path d="M12 20.2S3.8 15.4 3.8 9.6A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.2 3.3c0 5.8-8.2 10.6-8.2 10.6z"/>`,
  coin: `<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4v9.2M9.6 9.2h3.5a2 2 0 0 1 0 4H9.8h3.7a2 2 0 0 1 0 4H9.6"/>`,
  deck: `<rect x="4" y="5.5" width="11" height="15" rx="1.5"/><path d="M8.5 3.5h9A1.5 1.5 0 0 1 19 5v13M7.4 9h4.2M7.4 12.2h4.2M7.4 15.4h2.6"/>`,
  energy: `<path d="m12.6 2.8-6 10.3h5l-1.2 8.1 6.4-10.9h-5.1z"/>`,
  block: `<path d="M12 2.8 19 6v5.4c0 4.5-2.8 7.8-7 9.8-4.2-2-7-5.3-7-9.8V6z"/><path d="M8.7 12.1 11 14.4l4.5-4.8"/>`,
  draw: `<path d="M12 3.5v11M8 11l4 4 4-4M4 16.5v2A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-2"/>`,
  discard: `<path d="M7 4.5h10l1 6.5H6zM9 11v6M12 11v6M15 11v6M4 20.5h16"/>`,
  exhaust: `<path d="M12 3c.4 3.6 2.6 5.2 2.6 8.6a2.6 2.6 0 0 1-5.2 0c0-1.3.5-2.4 1.2-3.3-2.2 1.3-3.6 3.6-3.6 6.2A5 5 0 0 0 12 20a5 5 0 0 0 5-5.5c-.2-4.6-3-7.3-5-11.5z"/>`,
  map: `<path d="m3.5 6 5-2 7 2 5-2v14l-5 2-7-2-5 2z"/><path d="M8.5 4v14M15.5 6v14"/>`,
  shop: `<path d="M4 9h16l-1-5H5zM5 9v11h14V9M9.5 20v-6h5v6M8 9V6.5A4 4 0 0 1 16 6.5V9"/>`,
  rest: `<path d="M4 20V9l8-5 8 5v11M2.5 20.5h19M9 20v-6h6v6M12 7v4M10 9h4"/>`,
  elite: `<path d="m12 2.7 2.6 5.7 6.2.7-4.6 4.2 1.3 6.1L12 16.5l-5.5 2.9 1.3-6.1-4.6-4.2 6.2-.7z"/>`,
  treasure: `<path d="M4 9.5h16V20H4zM3 6h18v3.5H3zM12 6v14M9 6a3 3 0 1 1 3-3 3 3 0 1 1 3 3M12 12.5v2"/>`,
  event: `<path d="M4 4.5h16v12H9l-4 4v-4H4z"/><path d="M9 8.5h6M9 11.5h4"/>`,
  boss: `<path d="m4 9 3.5 3L12 5l4.5 7L20 9v9H4z"/><path d="M4 18h16M7 21h10M12 3v2"/>`,
  battle: `<path d="m5 3 6.8 6.8-2 2L3 5zM19 3l-6.8 6.8 2 2L21 5zM7.5 14.5 17 21M16.5 14.5 7 21"/>`,
  sound: `<path d="M4 9.5h4L13 5v14l-5-4.5H4zM16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>`,
  mute: `<path d="M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9l5 6M21.5 9l-5 6"/>`,
  help: `<circle cx="12" cy="12" r="9"/><path d="M9.4 9.2A2.8 2.8 0 0 1 12 7c1.7 0 3 1 3 2.5 0 2.2-3 2.2-3 4.5M12 17.3v.2"/>`,
  close: `<path d="m5.5 5.5 13 13M18.5 5.5l-13 13"/>`,
  strength: `<path d="M6.5 8.5v7M3 10v4M17.5 8.5v7M21 10v4M6.5 12h11M9 6.5h6M9 17.5h6"/>`,
  dexterity: `<path d="M12 3.5 5 6.5v5c0 4.2 2.7 7.1 7 9 4.3-1.9 7-4.8 7-9v-5z"/><path d="m8.5 12 2.4 2.4 4.8-5"/>`,
  weak: `<path d="M12 21c-4.7-3.1-8-5.6-8-10a4.4 4.4 0 0 1 8-2.6A4.4 4.4 0 0 1 20 11c0 4.4-3.3 6.9-8 10z"/><path d="m9 10 6 6M15 10l-6 6"/>`,
  vulnerable: `<path d="M12 2.8 20 6v5.2c0 4.8-3.2 8.2-8 10.2-4.8-2-8-5.4-8-10.2V6z"/><path d="M12 8v5M12 16.5v.2"/>`,
  burn: `<path d="M12 2.8c.8 4.6 5 7 5 12a5 5 0 0 1-10 0c0-2.7 1.3-4.8 3.3-6.8.1 2 .7 3.4 2 4.6-.8-3.6.2-7.2-.3-9.8z"/>`,
  rot: `<path d="M12 21c-4.5 0-8-3-8-7 0-4.5 4-7.5 4-10.5 2.5.8 4 2.3 4.7 4.2C13.7 5.3 16 3.5 20 3c-1.5 3-1.8 5.2-1.3 7.2 1.6 1.2 2.3 2.6 2.3 4.3 0 4-3.5 6.5-9 6.5z"/><path d="M9 15c1.5-1 4.5-1 6 0M10 18h4"/>`,
  check: `<path d="m4.5 12.5 5 5 10-11"/>`,
  arrow: `<path d="M4 12h15M14 7l5 5-5 5"/>`,
};

export function uiIcon(name) {
  const body = UI_ICONS[name] || UI_ICONS.help;
  return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}

