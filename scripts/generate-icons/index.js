#!/usr/bin/env node
/**
 * Génère les PNG des puzzles pour Discord Rich Presence.
 * Usage : node index.js
 * Output : ./output/puzzle_*.png  (512×512, fond noir)
 *
 * Prérequis : npm install  (puppeteer)
 */
'use strict';

const puppeteer = require('puppeteer');
const path      = require('path');
const fs        = require('fs');
const { pathToFileURL } = require('url');

const VIEWER   = pathToFileURL(path.join(__dirname, 'viewer.html')).href;
const OUT_DIR  = path.join(__dirname, 'output');
const SIZE     = 512;
const WAIT_MS  = 4000; // temps de rendu WebGL

const PUZZLES = [
  'puzzle_3x3', 'puzzle_2x2', 'puzzle_4x4', 'puzzle_5x5',
  'puzzle_6x6', 'puzzle_7x7', 'puzzle_pyra', 'puzzle_skewb',
  'puzzle_sq1', 'puzzle_minx', 'puzzle_clock', 'puzzle_fto',
];

fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-unsafe-webgpu',
      '--enable-webgl',
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: SIZE * 4, height: SIZE * 4 });

  console.log('Chargement de cubing.js…');
  await page.goto(VIEWER, { waitUntil: 'networkidle0', timeout: 60_000 });

  // Attend que les players soient montés
  await page.waitForFunction(() => window.__PUZZLES_MOUNTED__ === true, { timeout: 30_000 });

  // Laisse le rendu WebGL se stabiliser
  console.log(`Rendu en cours (${WAIT_MS / 1000}s)…`);
  await new Promise(r => setTimeout(r, WAIT_MS));

  for (const key of PUZZLES) {
    const el = await page.$(`[data-key="${key}"]`);
    if (!el) {
      console.warn(`  ⚠ Élément "${key}" introuvable, ignoré.`);
      continue;
    }

    const outPath = path.join(OUT_DIR, `${key}.png`);
    await el.screenshot({ path: outPath, omitBackground: false });
    console.log(`  ✅ ${key}.png`);
  }

  await browser.close();

  console.log(`\nFait ! ${PUZZLES.length} images dans : ${OUT_DIR}`);
  console.log('\nProchaine étape :');
  console.log('  → discord.com/developers/applications → ton app → Rich Presence → Art Assets');
  console.log('  → Upload chaque PNG avec son nom exact comme clé (ex: "puzzle_3x3")');
  console.log('  → N\'oublie pas scm_logo.png (logo SCM carré, à ajouter manuellement)');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
