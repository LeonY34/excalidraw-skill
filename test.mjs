import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const cli = fileURLToPath(new URL('./cli.mjs', import.meta.url));
const dir = await mkdtemp(path.join(tmpdir(), 'excalidraw-test-'));
function run(args, ok = true) {
  const r = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 90000, cwd: dir });
  if (ok) { assert.equal(r.status, 0, r.stderr || r.error?.message); return JSON.parse(r.stdout); }
  assert.notEqual(r.status, 0); return r;
}
try {
  const fixture = fileURLToPath(new URL('./examples/flow.json', import.meta.url));
  const output = path.join(dir, 'flow');
  const info = run([fixture, '--out', output]);
  assert.equal(info.outputs.length, 3); assert.equal(info.externalRequests, 0);
  const scene = JSON.parse(await readFile(output + '.excalidraw', 'utf8'));
  assert.equal(scene.type, 'excalidraw');
  const texts = scene.elements.filter(e => e.type === 'text');
  assert(texts.some(e => e.text === '输入 A'));
  assert(texts.every(e => e.fontFamily === 5));
  const arrow = scene.elements.find(e => e.id === 'ab');
  assert.equal(arrow.startBinding.elementId, 'a'); assert.equal(arrow.endBinding.elementId, 'b');
  assert.equal(scene.elements.find(e => e.id === 'feedback').strokeStyle, 'dashed');
  const png = await readFile(output + '.png');
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), info.width); assert.equal(png.readUInt32BE(20), info.height);
  const svg = await readFile(output + '.svg', 'utf8');
  assert(svg.includes('<svg')); assert(svg.includes('输入 A')); assert(svg.includes('Excalifont')); assert(svg.includes('Xiaolai'));
  assert(svg.includes('data:font/woff2;base64,'), 'SVG should embed fonts');
  const refused = run([fixture, '--out', output], false);
  assert(refused.stderr.includes('Output exists'));
  run([output + '.excalidraw', '--out', path.join(dir, 'roundtrip'), '--formats', 'excalidraw,png']);
  const roundtrip = JSON.parse(await readFile(path.join(dir, 'roundtrip.excalidraw'), 'utf8'));
  assert.deepEqual(roundtrip.elements.map(e => e.id), scene.elements.map(e => e.id));
  assert.equal(roundtrip.elements.find(e => e.id === 'ab').endBinding.elementId, 'b');
  const image = { elements: [{ type: 'image', id: 'pic', x: 0, y: 0, width: 160, height: 60, fileId: 'embedded' }],
    appState: { exportBackground: false }, files: { embedded: { id: 'embedded', mimeType: 'image/png', dataURL: 'data:image/png;base64,' + png.toString('base64'), created: 1 } } };
  const imageInput = path.join(dir, 'image.json'); await writeFile(imageInput, JSON.stringify(image));
  run([imageInput, '--out', path.join(dir, 'image')]);
  const imageScene = JSON.parse(await readFile(path.join(dir, 'image.excalidraw'), 'utf8'));
  assert.deepEqual(imageScene.files, image.files); assert.equal(imageScene.appState.exportBackground, false);
  const invalid = path.join(dir, 'invalid.json');
  await writeFile(invalid, JSON.stringify([{ type: 'arrow', x: 0, y: 0, end: { id: 'missing' } }]));
  assert(run([invalid, '--out', path.join(dir, 'bad')], false).stderr.includes('Missing arrow target'));
  await writeFile(invalid, JSON.stringify([{ type: 'rectangle', id: 'x', x: 0, y: 0 }, { type: 'rectangle', id: 'x', x: 1, y: 1 }]));
  assert(run([invalid, '--out', path.join(dir, 'bad')], false).stderr.includes('Duplicate id'));
  console.log('PASS: Chinese hand-drawn text, bound arrows, PNG/SVG/font export, native roundtrip, embedded images, transparency setting, overwrite protection and input errors.');
} finally { await rm(dir, { recursive: true, force: true }); }
