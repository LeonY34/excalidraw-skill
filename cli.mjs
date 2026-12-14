#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

const help = `Local Excalidraw 0.18.1 compiler
Usage: excalidraw INPUT.json --out /path/to/diagram [options]
Input: skeleton array, {elements, appState?, files?}, or native .excalidraw scene.
Options:
  --out PATH       Output basename, without extension (required)
  --formats LIST   excalidraw,png,svg (default: all three)
  --scale NUMBER   PNG scale, default 2 (0 < scale <= 8)
  --padding NUMBER Export padding, default 24
  --force          Replace existing output files
  --help           Show this help
No visible browser window; no external network requests during rendering.
Set EXCALIDRAW_BROWSER to a headless Chromium executable if needed.
`;

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    out: { type: 'string' }, formats: { type: 'string', default: 'excalidraw,png,svg' },
    scale: { type: 'string', default: '2' }, padding: { type: 'string', default: '24' },
    force: { type: 'boolean', default: false }, help: { type: 'boolean' },
  } });
  if (values.help) { console.log(help); return; }
  if (positionals.length !== 1 || !values.out) throw new Error(help);
  const scale = Number(values.scale), padding = Number(values.padding);
  if (!Number.isFinite(scale) || scale <= 0 || scale > 8) throw new Error('--scale must be > 0 and <= 8');
  if (!Number.isFinite(padding) || padding < 0) throw new Error('--padding must be >= 0');
  const formats = [...new Set(values.formats.split(','))];
  if (formats.some(f => !['excalidraw', 'png', 'svg'].includes(f))) throw new Error('Unknown output format');
  const input = JSON.parse(await readFile(path.resolve(positionals[0]), 'utf8'));
  const elements = Array.isArray(input) ? input : input?.elements;
  if (!Array.isArray(elements) || !elements.length) throw new Error('Input must contain a nonempty elements array');
  const ids = new Set();
  const knownTypes = new Set(['rectangle', 'ellipse', 'diamond', 'text', 'arrow', 'line', 'freedraw', 'image', 'frame', 'magicframe', 'embeddable', 'iframe']);
  for (const [i, e] of elements.entries()) {
    if (!e || !knownTypes.has(e.type)) throw new Error(`Unsupported element type at index ${i}`);
    if (e.type !== 'frame' && e.type !== 'magicframe' && ![e.x, e.y].every(Number.isFinite)) throw new Error(`Element ${i} needs finite x and y`);
    if (e.id) { if (ids.has(e.id)) throw new Error(`Duplicate id: ${e.id}`); ids.add(e.id); }
    if (e.type === 'image' && !input.files?.[e.fileId]) throw new Error(`Missing embedded image file: ${e.fileId}`);
  }
  if (input.type !== 'excalidraw') for (const e of elements) {
    for (const binding of [e.start, e.end]) if (binding?.id && !ids.has(binding.id)) throw new Error(`Missing arrow target: ${binding.id}`);
  }
  const base = path.resolve(values.out);
  const outputs = formats.map(f => `${base}.${f}`);
  if (!values.force) for (const filename of outputs) {
    try { await access(filename); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    throw new Error(`Output exists: ${filename}. Use --force to replace it.`);
  }
  await access(new URL('./dist/index.html', import.meta.url)).catch(() => { throw new Error('Renderer not built. Run npm run build in the compiler directory.'); });
  let browser, server;
  const external = new Set(), pageErrors = [];
  try {
    const local = await startServer(); server = local.server;
    const browserPath = process.env.EXCALIDRAW_BROWSER || fileURLToPath(new URL('./browser/chrome-headless-shell', import.meta.url));
    await access(browserPath).catch(() => { throw new Error(`Headless browser missing: ${browserPath}. See README.md for setup.`); });
    browser = await chromium.launch({ headless: true, executablePath: browserPath });
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await context.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith(local.origin + '/')) return route.continue();
      external.add(url); return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    page.on('pageerror', e => pageErrors.push(e.message));
    await page.goto(local.origin);
    await page.waitForFunction(() => window.rendererReady === true);
    const result = await page.evaluate(async ({ input, options }) => window.compileScene(input, options), { input, options: { formats, scale, padding } });
    if (pageErrors.length) throw new Error(pageErrors.join('; '));
    if (external.size) throw new Error(`Rendering attempted external requests: ${[...external].join(', ')}`);
    await mkdir(path.dirname(base), { recursive: true });
    for (const format of formats) {
      const data = format === 'excalidraw' ? JSON.stringify(result.scene, null, 2) + '\n' : format === 'png' ? Buffer.from(result.png, 'base64') : result.svg;
      await writeFile(`${base}.${format}`, data, { flag: values.force ? 'w' : 'wx' });
    }
    console.log(JSON.stringify({ outputs, elements: result.scene.elements.length, ...(result.width ? { width: result.width, height: result.height } : {}), externalRequests: external.size }, null, 2));
  } finally {
    try { if (browser) await browser.close(); }
    finally { if (server) await new Promise(resolve => server.close(resolve)); }
  }
}
main().catch(error => { console.error(`Excalidraw: ${error.message}`); process.exitCode = 1; });
