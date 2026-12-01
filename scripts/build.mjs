// Builds every SVG in assets/ (a dark + light copy of each) from the data below.
// GitHub renders README images through its image proxy with no JS, so everything here is
// plain SVG + SMIL/CSS animation, with fonts subset and embedded as base64 woff2.
// Run: npm run build
import fs from 'node:fs';
import path from 'node:path';
import subsetFont from 'subset-font';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const OUT = path.join(ROOT, 'assets');
const SITE = 'https://gregrjohnson.dev';

// Palettes. Dark = the portfolio's HUD tokens; light = the manila personnel file.
const THEMES = {
  dark: { ground: '#070908', panel: '#0b0f0d', ink: '#e9ece6', dim: '#a7b5ac', line: 'rgba(167,181,172,0.38)', faint: 'rgba(167,181,172,0.14)', accent: '#e2b34a', scan: 'rgba(255,255,255,0.035)' },
  light: { ground: '#efe6cf', panel: '#e7dcbf', ink: '#1f1b13', dim: '#5c5442', line: 'rgba(60,50,30,0.38)', faint: 'rgba(60,50,30,0.13)', accent: '#94660a', scan: 'rgba(60,40,10,0.035)' },
};

export const OPS = [
  { code: 'OP-01', status: 'LIVE', name: 'PAPERMAXX', href: 'https://papermaxx.net', head: { shot: 'papermaxx', feed: 'PAPERMAXX.NET' },
    brief: "I'm a UFC nut, so I built an MMA prediction platform to beat my friends on. I use it every day, so I add something to it every day.",
    stack: ['NEXT.JS', 'PYTHON', 'AWS LAMBDA', 'RDS POSTGRES', 'BEDROCK'] },
  { code: 'OP-02', status: 'PLAYABLE', name: 'VOTIVE', href: `${SITE}/votive/`, head: { shot: 'votive', feed: 'VOTIVE · SKYBOX' },
    brief: 'My episodic sci-fi mystery, played inside SKYBOX, the 2040 everything-app Jack lives in. Episode one is playable.',
    stack: ['NEXT.JS', 'CANVAS', 'PWA'] },
  { code: 'OP-03', status: 'IN USE', name: 'OPEN SOURCE CLIMBING', line: 'Training app + PWA for the climbing team I coach.',
    brief: 'My team needed tools, so I built them. A training app and installable PWA, where the coaching and the code meet.',
    stack: ['NEXT.JS', 'CF WORKERS', 'SUPABASE'] },
  { code: 'OP-04', status: 'IN USE', name: 'TEREBITHIA', head: { schematic: true, feed: 'SCHEMATIC · PRIVATE' },
    brief: 'A private bridge from my iPhone to Claude Code on my PC. Real sessions on real repos, with a ping when they finish or need me.',
    stack: ['TYPESCRIPT', 'AGENT SDK', 'TAURI'] },
  { code: 'OP-05', status: 'PROTOTYPE', name: 'FN COMPOSER', line: 'Music written as math: pitch and filter are formulas of the beat.',
    brief: 'Music written as functions of time. Pitch, filter cutoff and volume are all formulas of the beat.',
    stack: ['JAVASCRIPT', 'WEB AUDIO'] },
  { code: 'OP-06', status: 'ONGOING', name: 'ECHO MINI', line: 'Firmware mods for the Snowsky Echo Mini music player.',
    brief: "Modding the Snowsky Echo Mini's firmware, because a music player should feel like yours.",
    stack: ['FIRMWARE', 'REVERSING', 'PYTHON'] },
  { code: 'OP-07', status: 'IN USE', name: 'OCTACLOCK', line: "Hides fight replay length on Paramount+ so the runtime can't spoil it.",
    brief: "A browser extension that hides how long a fight replay is on Paramount+, so the runtime can't give away an early finish.",
    stack: ['JAVASCRIPT', 'MANIFEST V3'] },
  { code: 'OP-08', status: 'PLAYTESTING', name: 'TRADEWINDS', line: 'Starsector market intel: where to buy, where to sell, is it worth it.',
    brief: 'A market-intel mod for Starsector: where to buy, where to sell, and whether the trip is worth it.',
    stack: ['JAVA', 'STARSECTOR API'] },
  { code: 'OP-09', status: 'PLAYTESTING', name: 'MERCHANT MARINE', line: 'Lets Starsector haulers earn ship XP from trade, not just combat.',
    brief: 'A Progressive S-Mods add-on that lets Starsector haulers earn ship XP from trade, not just combat.',
    stack: ['JAVA', 'STARSECTOR API'] },
];
for (const op of OPS) op.href ??= `${SITE}/projects`;
const HEADS = OPS.filter((o) => o.head);
const LOG = OPS.filter((o) => !o.head);
// Terebithia's schematic: drawn, never a screenshot (its UI shows private repos and chats).
const SCHEMATIC = [
  { id: 'phone', label: 'IPHONE', sub: 'PWA · VOICE', x: 0, y: 0 },
  { id: 'edge', label: 'EDGE', sub: 'CF WORKER', x: 1, y: 0 },
  { id: 'pc', label: 'CONTROL', sub: 'TAURI · PC', x: 1, y: 1 },
  { id: 'cc', label: 'CLAUDE CODE', sub: 'REAL REPOS', x: 0, y: 1 },
];

const LOADOUT = ['NEXT.JS', 'REACT', 'TYPESCRIPT', 'PYTHON', 'AWS LAMBDA', 'RDS POSTGRES', 'CLOUDFLARE WORKERS', 'SUPABASE', 'TAURI', 'JAVA', 'GODOT'];
const LINKS = [
  { id: 'site', label: 'GREGRJOHNSON.DEV', tag: 'DOSSIER' },
  { id: 'papermaxx', label: 'PAPERMAXX.NET', tag: 'OP-01' },
];
// Screenshots: public sites only (private apps hold real user data). shots/feed-<id>.jpg, 640x400.
// Hero flipbook: shots/hero/fNN.jpg, grayscale 576x324 frames of the title reel at 6 fps (see README).
const HERO_FPS = 6;
const HERO = {
  pre: 'PORTFOLIO OPS',
  tagline: 'FULL-STACK DEV. I BUILD THE TOOLS I WANT TO USE, THEN KEEP USING THEM.',
  credit: 'A GREG JOHNSON AFFAIR',
};

// ---------- fonts ----------
const FONTS = {
  display: { file: 'league-gothic-latin-400-normal.woff2', family: 'MGSDisplay', text: 'METAL GREG SOLID0123456789' },
  menu: { file: 'michroma-latin-400-normal.woff2', family: 'MGSMenu', text: '' },
  mono: { file: 'share-tech-mono-latin-400-normal.woff2', family: 'MGSMono', text: '' },
};
// Every string the menu/mono fonts draw; the subset only keeps these glyphs.
FONTS.menu.text = [HERO.pre, 'OPERATIONS', 'LOADOUT', 'MISSION LOG', ...OPS.map((o) => o.name), ...LINKS.map((l) => l.label)].join('');
FONTS.mono.text = [HERO.tagline, HERO.credit, ...OPS.flatMap((o) => [o.code, o.status, o.brief, ...o.stack]), ...LOADOUT, ...LINKS.map((l) => l.tag),
  ...LOG.map((o) => o.line), ...HEADS.map((o) => o.head.feed), ...SCHEMATIC.flatMap((n) => [n.label, n.sub]),
  'FEED REC LIVE PING abcdefghijklmnopqrstuvwxyz\'+,ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 /·:.-▸●+#%'].join('');

const fontCss = {};
for (const [k, f] of Object.entries(FONTS)) {
  const buf = fs.readFileSync(path.join(ROOT, 'fonts', f.file));
  const sub = await subsetFont(buf, f.text + ' ', { targetFormat: 'woff2' });
  fontCss[k] = `@font-face{font-family:${f.family};src:url(data:font/woff2;base64,${sub.toString('base64')}) format('woff2')}`;
}
const fontsFor = (...keys) => keys.map((k) => fontCss[k]).join('');

// ---------- helpers ----------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wrap = (text, max) => {
  const lines = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if ((cur + ' ' + w).trim().length > max) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
};
const corners = (x, y, w, h, len, c, sw = 2) => [
  `M${x} ${y + len}V${y}H${x + len}`, `M${x + w - len} ${y}H${x + w}V${y + len}`,
  `M${x} ${y + h - len}V${y + h}H${x + len}`, `M${x + w - len} ${y + h}H${x + w}V${y + h - len}`,
].map((d) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}"/>`).join('');
const scanlines = (id, t) => `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="${t.scan}"/></pattern>`;
const svg = (w, h, label, defs, body, fonts) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${fonts}
.d{font-family:MGSDisplay,'League Gothic',Impact,sans-serif}.m{font-family:MGSMenu,Michroma,sans-serif}.t{font-family:MGSMono,'Share Tech Mono',monospace}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
.blink{animation:blink 1.1s steps(1) infinite}@keyframes flow{to{stroke-dashoffset:-20}}.flow{animation:flow 0.9s linear infinite}.pulse{animation:pulse 2.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>${defs}</defs>
${body}
</svg>`;
// The site's wipe: a hairline scan edge crosses the frame left to right and the content opens behind it.
const wipe = (id, x, y, w, h, t, begin = 0.25, dur = 0.9) => ({
  clip: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="0" height="${h}"><animate attributeName="width" from="0" to="${w}" begin="${begin}s" dur="${dur}s" fill="freeze" calcMode="spline" keySplines="0.7 0 0.2 1" keyTimes="0;1"/></rect></clipPath>`,
  edge: `<g opacity="0"><set attributeName="opacity" to="1" begin="${begin}s"/><animate attributeName="opacity" from="1" to="0" begin="${begin + dur}s" dur="0.25s" fill="freeze"/>
<rect x="${x}" y="${y}" width="1.5" height="${h}" fill="${t.accent}"><animate attributeName="x" from="${x}" to="${x + w}" begin="${begin}s" dur="${dur}s" fill="freeze" calcMode="spline" keySplines="0.7 0 0.2 1" keyTimes="0;1"/></rect>
<rect x="${x - 18}" y="${y}" width="18" height="${h}" fill="${t.accent}" opacity="0.12"><animate attributeName="x" from="${x - 18}" to="${x + w - 18}" begin="${begin}s" dur="${dur}s" fill="freeze" calcMode="spline" keySplines="0.7 0 0.2 1" keyTimes="0;1"/></rect></g>`,
});
const LIVEISH = new Set(['LIVE', 'IN USE', 'PLAYABLE']);
// Same treatment as the avatar: soften, add film grain, then map gray to the gold duotone.
const film = (id) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceGraphic" stdDeviation="0.5" result="src"/>
<feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="3" result="n"/>
<feColorMatrix in="n" type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1" result="ng"/>
<feComposite in="src" in2="ng" operator="arithmetic" k1="0" k2="1" k3="0.6" k4="-0.3" result="g"/>
<feColorMatrix in="g" type="saturate" values="0"/>
<feComponentTransfer><feFuncR type="table" tableValues="0.027 0.30 0.886 1"/><feFuncG type="table" tableValues="0.035 0.21 0.702 0.95"/><feFuncB type="table" tableValues="0.031 0.06 0.290 0.80"/></feComponentTransfer>
</filter>`;
const b64 = (...p) => fs.readFileSync(path.join(ROOT, ...p)).toString('base64');
const statusChip = (status, x, y, t) => {
  const live = LIVEISH.has(status), w = status.length * 8.6 + 34;
  return `<g transform="translate(${x - w} ${y})"><rect x="0.5" y="0.5" width="${w - 1}" height="21" fill="none" stroke="${live ? t.accent : t.line}"/>
<circle cx="13" cy="11" r="3.5" fill="${live ? t.accent : t.dim}"${live ? ' class="pulse"' : ''}/>
<text x="24" y="15.5" class="t" font-size="12" letter-spacing="1.5" fill="${live ? t.accent : t.dim}">${esc(status)}</text></g>`;
};

// ---------- assets ----------
function hero(t, dark) {
  const W = 960, H = 330, P = 22;
  const fx = P, fy = P, fw = W - 2 * P, fh = H - 2 * P;
  const wp = wipe('hw', fx, fy, fw, fh, t);
  const frames = fs.readdirSync(path.join(ROOT, 'shots', 'hero')).filter((f) => f.endsWith('.jpg')).sort();
  const N = frames.length, dur = (N / HERO_FPS).toFixed(3);
  const iw = Math.round(fh * 16 / 9), ix = fx + fw - iw, iy = fy;
  // Flipbook: frame 0 sits underneath as a still (for anything that skips SMIL); the rest step through discretely.
  const imgs = frames.map((f, i) => {
    const anim = i === 0 ? '' : `<animate attributeName="opacity" values="0;1;0" keyTimes="0;${(i / N).toFixed(4)};${((i + 1) / N).toFixed(4)}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/>`;
    return `<image href="data:image/jpeg;base64,${b64('shots', 'hero', f)}" x="${ix}" y="${iy}" width="${iw}" height="${fh}"${i ? ' opacity="0"' : ''}>${anim}</image>`;
  }).join('\n');
  let ticks = '';
  for (let y = fy + 20; y <= fy + fh - 20; y += 8) {
    const major = (y - fy - 20) % 40 === 0;
    ticks += `<line x1="${fx + 12}" y1="${y}" x2="${fx + 12 + (major ? 12 : 6)}" y2="${y}" stroke="${major ? t.dim : t.line}" stroke-width="1"/>`;
  }
  // Light theme: text crosses from paper onto dark footage, so its ink turns light where the footage fades in.
  const ink = dark ? t.ink : 'url(#tg)';
  const defs = scanlines('sl', t) + wp.clip + film('film') +
    `<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.42" stop-color="#fff" stop-opacity="1"/></linearGradient>
<mask id="fm"><rect x="${ix}" y="${iy}" width="${iw}" height="${fh}" fill="url(#fade)"/></mask>
<linearGradient id="tg" gradientUnits="userSpaceOnUse" x1="${ix + iw * 0.2}" x2="${ix + iw * 0.36}" y1="0" y2="0"><stop offset="0" stop-color="${t.ink}"/><stop offset="1" stop-color="#e9ece6"/></linearGradient>
<radialGradient id="hv" cx="0.62" cy="0.5" r="0.62"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>`;
  const body = `<rect width="${W}" height="${H}" fill="${t.ground}"/>
<g clip-path="url(#hw)">
<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="${t.panel}"/>
<g mask="url(#fm)"><g filter="url(#film)">${imgs}
<rect x="${ix}" y="${iy}" width="${iw}" height="${fh}" fill="url(#hv)"/></g></g>
<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#sl)"/>
<rect x="${fx + 0.5}" y="${fy + 0.5}" width="${fw - 1}" height="${fh - 1}" fill="none" stroke="${t.line}"/>
<line x1="${fx + 48}" y1="${fy}" x2="${fx + 48}" y2="${fy + fh}" stroke="${t.faint}"/>
${ticks}
<text x="${fx + 70}" y="${fy + 34}" class="m" font-size="12" letter-spacing="5" fill="${t.dim}">${esc(HERO.pre)}</text>
<g class="t" font-size="11" letter-spacing="2" fill="#e9ece6" text-anchor="end" opacity="0.85">
<text x="${fx + fw - 20}" y="${fy + 30}">FEED 01 ······ <tspan fill="#e2b34a">LIVE</tspan></text>
<text x="${fx + fw - 20}" y="${fy + 46}"><tspan class="pulse" fill="#e0483e">●</tspan> REC</text></g>
<text x="${fx + 66}" y="${fy + 176}" class="d" font-size="124" letter-spacing="3" fill="${ink}">METAL <tspan fill="${t.accent}">GREG</tspan> SOLID</text>
<rect x="${fx + 70}" y="${fy + 194}" width="64" height="3" fill="${t.accent}"/>
<text x="${fx + 70}" y="${fy + 220}" class="t" font-size="12" letter-spacing="3" fill="${t.dim}">${esc(HERO.credit)}</text>
<text x="${fx + 70}" y="${fy + fh - 24}" class="t" font-size="15" letter-spacing="1.2" fill="${ink}">${esc(HERO.tagline)}<tspan class="blink" fill="${t.accent}"> ▮</tspan></text>
</g>
${corners(fx - 6, fy - 6, fw + 12, fh + 12, 22, t.accent)}
${wp.edge}`;
  return svg(W, H, `METAL GREG SOLID. Portfolio ops. Looping footage of Greg shadowboxing. ${HERO.tagline.toLowerCase()}`,
    defs, body, fontsFor('display', 'menu', 'mono'));
}

function link(l, t) {
  const W = 360, H = 44;
  const body = `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="${t.panel}" stroke="${t.line}"/>
<rect x="0" y="0" width="4" height="${H}" fill="${t.accent}"/>
<text x="20" y="28" class="m" font-size="12.5" letter-spacing="2.5" fill="${t.ink}">${esc(l.label)}</text>
<text x="${W - 14}" y="27" class="t" font-size="11" letter-spacing="2" fill="${t.accent}" text-anchor="end">${esc(l.tag)} ▸</text>
${corners(0, 0, W, H, 8, t.accent, 1.5)}`;
  return svg(W, H, l.label.toLowerCase(), '', body, fontsFor('menu', 'mono'));
}

function header(title, right, t) {
  const W = 960, H = 56;
  const tw = title.length * 17 + 30;
  const body = `<rect x="0" y="22" width="6" height="16" fill="${t.accent}"/>
<text x="18" y="37" class="m" font-size="17" letter-spacing="6" fill="${t.ink}">${esc(title)}</text>
<line x1="${tw}" y1="30" x2="${W - right.length * 9 - 24}" y2="30" stroke="${t.line}"/>
<text x="${W}" y="35" class="t" font-size="13" letter-spacing="2" fill="${t.dim}" text-anchor="end">${esc(right)}</text>`;
  return svg(W, H, title.toLowerCase(), '', body, fontsFor('menu', 'mono'));
}

function monitor(op, x, y, w, h, t) {
  // A screen inside the card: screenshot (public sites) or the drawn schematic (private apps).
  let inner;
  if (op.head.shot) {
    inner = `<image href="data:image/jpeg;base64,${b64('shots', `feed-${op.head.shot}.jpg`)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
  } else {
    const bw = 132, bh = 52, gx = (w - 2 * bw) / 3, gy = (h - 2 * bh - 30) / 3;
    const pos = (n) => ({ cx: x + gx + n.x * (bw + gx), cy: y + 10 + gy + n.y * (bh + gy) });
    const nodes = SCHEMATIC.map((n) => ({ ...n, ...pos(n) }));
    const c = (n) => [n.cx + bw / 2, n.cy + bh / 2];
    let links = '';
    nodes.forEach((n, i) => {
      const m = nodes[(i + 1) % nodes.length];
      const [x1, y1] = c(n), [x2, y2] = c(m);
      // stop the line at box edges
      const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
      const a = [x1 + dx * bw / 2, y1 + dy * bh / 2], b = [x2 - dx * bw / 2, y2 - dy * bh / 2];
      const ping = i === nodes.length - 1;
      links += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${ping ? '#e0483e' : '#e2b34a'}" stroke-width="1.5" stroke-dasharray="4 6" class="flow"/>`;
      if (ping) links += `<text x="${a[0] - 8}" y="${(a[1] + b[1]) / 2 + 4}" class="t" font-size="10" letter-spacing="2" fill="#e0483e" text-anchor="end">PING</text>`;
    });
    const boxes = nodes.map((n) => `<rect x="${n.cx}" y="${n.cy}" width="${bw}" height="${bh}" fill="#0b0f0d" stroke="rgba(226,179,74,0.7)"/>
<text x="${n.cx + 12}" y="${n.cy + 22}" class="m" font-size="11" letter-spacing="2" fill="#e9ece6">${esc(n.label)}</text>
<text x="${n.cx + 12}" y="${n.cy + 40}" class="t" font-size="10" letter-spacing="1.5" fill="#a7b5ac">${esc(n.sub)}</text>`).join('');
    let grid = '';
    for (let gxp = x; gxp <= x + w; gxp += 24) grid += `<line x1="${gxp}" y1="${y}" x2="${gxp}" y2="${y + h}" stroke="rgba(167,181,172,0.07)"/>`;
    for (let gyp = y; gyp <= y + h; gyp += 24) grid += `<line x1="${x}" y1="${gyp}" x2="${x + w}" y2="${gyp}" stroke="rgba(167,181,172,0.07)"/>`;
    inner = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#070908"/>${grid}${links}${boxes}`;
  }
  return `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" fill="${t.ground}" stroke="${t.line}"/>
<g clip-path="url(#mc)">${inner}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sl2)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#vg)"/></g>
<g class="t" font-size="10" letter-spacing="1.5"><rect x="${x + 8}" y="${y + 8}" width="66" height="16" fill="rgba(0,0,0,0.7)"/>
<circle cx="${x + 17}" cy="${y + 16}" r="3.5" fill="#e0483e" class="pulse"/><text x="${x + 25}" y="${y + 20}" fill="#f2f2ee">REC ${op.code.slice(3)}</text>
<rect x="${x}" y="${y + h - 22}" width="${w}" height="22" fill="rgba(0,0,0,0.7)"/>
<text x="${x + 10}" y="${y + h - 7}" fill="#e2b34a">FEED ${op.code.slice(3)} <tspan fill="#e9ece6">${esc(op.head.feed)}</tspan></text></g>`;
}

function headCard(op, i, t) {
  const W = 960, H = 280, P = 26;
  const mw = 400, mh = 250, flip = i % 2 === 1;
  const mx = flip ? 15 : W - mw - 15, my = 15;
  const tx = flip ? mw + 30 + P : P, tw = W - mw - 30 - 2 * P;
  const lines = wrap(op.brief, Math.floor((tw - 100) / 8.1)); // clear of the big op number
  const wp = wipe('cw', 0, 0, W, H, t, 0.2, 0.8);
  const defs = scanlines('sl', t) + wp.clip + `<clipPath id="mc"><rect x="${mx}" y="${my}" width="${mw}" height="${mh}"/></clipPath>
<pattern id="sl2" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="1" fill="rgba(0,0,0,0.25)"/></pattern>
<radialGradient id="vg"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient>`;
  const body = `<rect width="${W}" height="${H}" fill="${t.ground}"/>
<g clip-path="url(#cw)">
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="${t.panel}" stroke="${t.line}"/>
<rect width="${W}" height="${H}" fill="url(#sl)"/>
<text x="${tx + tw}" y="${H - 52}" class="d" font-size="130" fill="none" stroke="${t.line}" stroke-width="1" text-anchor="end">${op.code.slice(3)}</text>
<text x="${tx}" y="${P + 14}" class="t" font-size="13" letter-spacing="3" fill="${t.accent}">${esc(op.code)}</text>
${statusChip(op.status, tx + tw, P - 1, t)}
<text x="${tx}" y="${P + 62}" class="m" font-size="30" letter-spacing="5" fill="${t.ink}">${esc(op.name)}</text>
<g class="t" font-size="15" fill="${t.dim}">${lines.map((l, k) => `<text x="${tx}" y="${P + 100 + k * 22}">${esc(l)}</text>`).join('')}</g>
<line x1="${tx}" y1="${H - P - 26}" x2="${tx + tw}" y2="${H - P - 26}" stroke="${t.faint}"/>
<text x="${tx}" y="${H - P - 4}" class="t" font-size="11.5" letter-spacing="1.8" fill="${t.dim}">${op.stack.map(esc).join(` <tspan fill="${t.accent}">·</tspan> `)}</text>
${monitor(op, mx + 8, my + 8, mw - 16, mh - 16, t)}
</g>
${corners(1, 1, W - 2, H - 2, 14, t.accent, 1.5)}
${wp.edge}`;
  return svg(W, H, `${op.code} ${op.name}, ${op.status.toLowerCase()}. ${op.brief} Stack: ${op.stack.join(', ').toLowerCase()}.`,
    defs, body, fontsFor('display', 'menu', 'mono'));
}

function missionLog(t) {
  const W = 960, RH = 66, top = 8, H = top + LOG.length * RH + 8;
  const rows = LOG.map((o, i) => {
    const y = top + i * RH, b = 0.3 + i * 0.12;
    return `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${b}s" dur="0.35s" fill="freeze"/>
<animateTransform attributeName="transform" type="translate" from="-14 0" to="0 0" begin="${b}s" dur="0.35s" fill="freeze"/>
${i ? `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${t.faint}"/>` : ''}
<text x="16" y="${y + 29}" class="t" font-size="14" letter-spacing="2" fill="${t.accent}">${esc(o.code)}</text>
<text x="104" y="${y + 29}" class="m" font-size="17" letter-spacing="3" fill="${t.ink}">${esc(o.name)}</text>
<text x="104" y="${y + 52}" class="t" font-size="14.5" fill="${t.dim}">${esc(o.line)}</text>
${statusChip(o.status, W - 16, y + 14, t)}</g>`;
  }).join('\n');
  const body = `<rect width="${W}" height="${H}" fill="${t.ground}"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="${t.panel}" stroke="${t.line}"/>
<rect width="${W}" height="${H}" fill="url(#sl)"/>
<rect x="0" y="0" width="4" height="${H}" fill="${t.accent}" opacity="0.8"/>
${rows}
${corners(1, 1, W - 2, H - 2, 14, t.accent, 1.5)}`;
  return svg(W, H, `Mission log: ${LOG.map((o) => `${o.code} ${o.name}, ${o.status.toLowerCase()}: ${o.line}`).join(' ')}`,
    scanlines('sl', t), body, fontsFor('menu', 'mono'));
}

function loadout(t) {
  const W = 960, gap = 10, chipH = 34;
  // Lay chips out in rows across the width.
  const chips = [];
  let x = 0, y = 0;
  for (const s of LOADOUT) {
    const w = s.length * 10.6 + 44;
    if (x + w > W) { x = 0; y += chipH + gap; }
    chips.push({ s, x, y, w });
    x += w + gap;
  }
  const H = y + chipH + 2;
  const body = chips.map((c, i) => `<g transform="translate(${c.x} ${c.y})">
<rect x="0.5" y="0.5" width="${c.w - 1}" height="${chipH - 1}" fill="${t.panel}" stroke="${t.line}"/>
<text x="14" y="22" class="t" font-size="13.5" letter-spacing="1.6" fill="${t.ink}"><tspan fill="${t.accent}">${String(i + 1).padStart(2, '0')}</tspan> ${esc(c.s)}</text></g>`).join('');
  return svg(W, H, `Loadout: ${LOADOUT.join(', ').toLowerCase()}.`, '', body, fontsFor('mono'));
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
let total = 0;
const write = (name, s) => { fs.writeFileSync(path.join(OUT, name), s); total += s.length; };
for (const [mode, t] of Object.entries(THEMES)) {
  // The hero is always the dark monitor: footage can't fade into paper without eating the title.
  write(`hero-${mode}.svg`, hero(THEMES.dark, true));
  for (const l of LINKS) write(`link-${l.id}-${mode}.svg`, link(l, t));
  write(`h-operations-${mode}.svg`, header('OPERATIONS', `${String(HEADS.length).padStart(2, '0')} HEADLINE · ${String(OPS.length).padStart(2, '0')} TOTAL`, t));
  write(`h-log-${mode}.svg`, header('MISSION LOG', `${String(LOG.length).padStart(2, '0')} SIDE OPS`, t));
  HEADS.forEach((op, i) => write(`${op.code.toLowerCase()}-${mode}.svg`, headCard(op, i, t)));
  write(`log-${mode}.svg`, missionLog(t));
  write(`h-loadout-${mode}.svg`, header('LOADOUT', 'EQUIPPED', t));
  write(`loadout-${mode}.svg`, loadout(t));
}

// ---------- README ----------
const pic = (name, alt, attrs) => `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" alt="${esc(alt)}" ${attrs}></picture>`;
const opAlt = (o) => `${o.code} ${o.name}, ${o.status.toLowerCase()}: ${o.brief}`;
const readme = `<!-- Generated by scripts/build.mjs. Edit the data there, then npm run build. -->
<a href="${SITE}">
  ${pic('hero', `METAL GREG SOLID. Portfolio ops. ${HERO.tagline}`, 'width="100%"')}
</a>

<p align="center">
  <a href="${SITE}">${pic('link-site', 'gregrjohnson.dev', 'height="44"')}</a>
  <a href="https://papermaxx.net">${pic('link-papermaxx', 'papermaxx.net', 'height="44"')}</a>
</p>

${pic('h-operations', 'Operations', 'width="100%"')}

${HEADS.map((o) => `<a href="${o.href}">${pic(o.code.toLowerCase(), opAlt(o), 'width="100%"')}</a>`).join('\n\n')}

${pic('h-log', 'Mission log', 'width="100%"')}

<a href="${SITE}/projects">${pic('log', `Mission log: ${LOG.map((o) => `${o.code} ${o.name}: ${o.line}`).join(' ')}`, 'width="100%"')}</a>

${pic('h-loadout', 'Loadout', 'width="100%"')}

${pic('loadout', `Loadout: ${LOADOUT.join(', ')}`, 'width="100%"')}

<p align="center"><sub><code>// END OF FILE · most source is classified · full dossier at <a href="${SITE}">gregrjohnson.dev</a></code></sub></p>
`;
fs.writeFileSync(path.join(ROOT, 'README.md'), readme);
console.log(`built ${fs.readdirSync(OUT).length} svgs, ${(total / 1024).toFixed(0)} KB total`);
