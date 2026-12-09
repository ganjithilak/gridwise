/**
 * Draws the app icon, adaptive icon, splash and web icons from the same cloud Cell that lives
 * in the app (src/world/CloudMascot.tsx, "happy", Refined), and writes them as PNG files:
 *
 *   node scripts/make-icon-cloud.js
 *
 * The drawing is built as SVG here and turned into PNG by a headless Chromium through
 * Playwright (`npx playwright` or a global install); nothing is downloaded or traced.
 * If the cloud's drawing changes in the app, change PUFFS and the face below to match.
 */
const fs = require('fs');
const path = require('path');

const PUFFS = [
  [26, 58, 18], [44, 40, 22], [66, 30, 24], [88, 40, 20],
  [101, 58, 16], [62, 62, 26], [36, 68, 15], [86, 68, 15],
];
const TONE = { body: '#3B68F0', shade: '#2A51D6', light: '#6E92FF', shine: '#B7CBFF', rim: '#1E3FB8' };

/** Cell as a cloud, happy, in its 120 x 90 box. */
function cloud(id) {
  const c = (dx, dy, dr, fill, extra = '') => PUFFS.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r + dr}" fill="${fill}" ${extra}/>`).join('');
  return `
  <defs><radialGradient id="${id}" cx="40%" cy="28%" r="75%">
    <stop offset="0" stop-color="${TONE.light}"/><stop offset="0.6" stop-color="${TONE.body}"/><stop offset="1" stop-color="${TONE.shade}"/>
  </radialGradient></defs>
  <g opacity="0.55">${c(0, 0, 1.3, TONE.rim)}</g>
  ${c(0, 0, 0, TONE.shade)}
  ${c(-1, -4, -2, `url(#${id})`)}
  <g fill="${TONE.shine}">
    <ellipse cx="58" cy="17" rx="11" ry="5.5" opacity="0.85"/><ellipse cx="38" cy="28" rx="7" ry="4" opacity="0.75"/>
    <ellipse cx="86" cy="27" rx="6" ry="3.4" opacity="0.7"/><ellipse cx="20" cy="48" rx="4" ry="2.6" opacity="0.6"/>
  </g>
  <circle cx="53" cy="15" r="2.4" fill="#fff" opacity="0.9"/>
  <ellipse cx="62" cy="76" rx="44" ry="9" fill="${TONE.rim}" opacity="0.28"/>
  <g transform="translate(61 56) scale(0.8) translate(-61 -56)">
    <g fill="#FF9DB8" opacity="0.35"><ellipse cx="39" cy="60" rx="5" ry="3"/><ellipse cx="84" cy="60" rx="5" ry="3"/></g>
    <g stroke="#fff" stroke-width="4.4" fill="none"><path d="M43,53 A6.5,6.5 0 0 1 56,53"/><path d="M66,53 A6.5,6.5 0 0 1 79,53"/></g>
    <path d="M51,60 h20 a10,10 0 0 1 -20,0 z" fill="#fff"/>
  </g>
  <rect x="96" y="70" width="15" height="15" rx="3.2" fill="${TONE.rim}" stroke="#fff" stroke-width="2.2"/>`;
}

/** A warm gold sky with the spreadsheet grid faint across it: the app's gold kit and its sheet. */
function background(size) {
  const lines = [];
  const step = size / 6;
  for (let i = 1; i < 6; i++) {
    lines.push(`<line x1="${i * step}" y1="0" x2="${i * step}" y2="${size}"/>`, `<line x1="0" y1="${i * step}" x2="${size}" y2="${i * step}"/>`);
  }
  return `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE29A"/><stop offset="1" stop-color="#F2A93B"/></linearGradient>
    <radialGradient id="sun" cx="30%" cy="22%" r="60%"><stop offset="0" stop-color="#FFF6D8" stop-opacity="0.9"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#bg)"/>
  <rect width="${size}" height="${size}" fill="url(#sun)"/>
  <g stroke="#B9741A" stroke-opacity="0.22" stroke-width="${size / 256}">${lines.join('')}</g>`;
}

/** An SVG of `size` square: optional background, the cloud filling `fill` of the width. */
function svg(size, { bg, fill }) {
  const w = size * fill;
  const h = (w * 90) / 120;
  const x = (size - w) / 2;
  const y = (size - h) / 2 + size * 0.02;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${bg ? background(size) : ''}
  ${fill === 0 ? '' : `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 120 90" overflow="visible">${cloud('g' + size)}</svg>`}
</svg>`;
}

const OUT = [
  // iOS and the stores: opaque, no transparency anywhere.
  { file: 'assets/icon.png', size: 1024, bg: true, fill: 0.74, opaque: true },
  // Android adaptive: transparent foreground inside the 66% safe circle; background colour in app.json.
  { file: 'assets/adaptive-icon.png', size: 1024, bg: false, fill: 0.56 },
  { file: 'assets/adaptive-icon-background.png', size: 1024, bg: true, fill: 0, opaque: true },
  { file: 'assets/splash-icon.png', size: 512, bg: false, fill: 0.9 },
  { file: 'assets/favicon.png', size: 64, bg: true, fill: 0.8, opaque: true },
  { file: 'public/apple-touch-icon.png', size: 180, bg: true, fill: 0.74, opaque: true },
];

(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const o of OUT) {
    await page.setViewportSize({ width: o.size, height: o.size });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg(o.size, o)}</body></html>`);
    const file = path.join(__dirname, '..', o.file);
    await page.screenshot({ path: file, omitBackground: !o.opaque, clip: { x: 0, y: 0, width: o.size, height: o.size } });
    console.log('wrote', o.file);
  }
  await browser.close();
})();
