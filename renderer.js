import { convertToExcalidrawElements, exportToCanvas, exportToSvg, restoreElements } from '@excalidraw/excalidraw';

window.compileScene = async (input, options) => {
  const native = input.type === 'excalidraw';
  const source = Array.isArray(input) ? input : input.elements;
  const defaults = { strokeColor: '#212529', backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 2, roughness: 1, opacity: 100 };
  const skeletons = native ? source : source.map((item, i) => ({
    ...defaults, id: `element-${i + 1}`, seed: (i + 1) * 451 + 23,
    ...(item.type === 'text' ? { fontFamily: 5, fontSize: 24 } : {}),
    ...item,
    ...(item.label ? { label: { fontFamily: 5, fontSize: 24, ...item.label } } : {}),
  }));
  // Warm font faces, including Excalidraw's Chinese hand-drawn fallback, before measuring real labels.
  const chars = new Map();
  for (const item of skeletons) {
    const text = item.type === 'text' ? (item.originalText ?? item.text) : item.label?.text;
    const family = item.type === 'text' ? item.fontFamily : item.label?.fontFamily;
    if (text) chars.set(family, (chars.get(family) || '') + text);
  }
  const probes = [...chars].map(([fontFamily, text], i) => ({
    ...convertToExcalidrawElements([{ type: 'text', x: 0, y: 0, text: ' ', fontFamily }])[0],
    id: `font-probe-${i}`, text, originalText: text,
  }));
  if (probes.length) await exportToCanvas({ elements: probes, files: {}, appState: {}, getDimensions: () => ({ width: 1, height: 1, scale: 1 }) });
  const elements = native ? restoreElements(source, null, { repairBindings: true }) : convertToExcalidrawElements(skeletons, { regenerateIds: false });
  if (!elements.some(e => !e.isDeleted)) throw new Error('Scene has no visible elements');
  for (const e of elements) {
    if (![e.x, e.y, e.width, e.height].every(Number.isFinite)) throw new Error(`Invalid geometry: ${e.id}`);
  }
  const appState = { viewBackgroundColor: '#ffffff', gridSize: null, exportBackground: true, exportWithDarkMode: false, ...input.appState, exportScale: options.scale };
  const files = input.files || {};
  const scene = { type: 'excalidraw', version: 2, source: 'local-excalidraw', elements, appState, files };
  const result = { scene };
  if (options.formats.includes('png')) {
    const canvas = await exportToCanvas({ elements, appState, files, exportPadding: options.padding,
      getDimensions: (width, height) => {
        const w = Math.ceil(width * options.scale), h = Math.ceil(height * options.scale);
        if (w > 32767 || h > 32767 || w * h > 100000000) throw new Error('PNG too large; reduce --scale or scene dimensions');
        return { width: w, height: h, scale: options.scale };
      } });
    result.png = canvas.toDataURL('image/png').split(',')[1];
    result.width = canvas.width; result.height = canvas.height;
  }
  if (options.formats.includes('svg')) {
    const svg = await exportToSvg({ elements, appState, files, exportPadding: options.padding });
    result.svg = new XMLSerializer().serializeToString(svg);
  }
  return result;
};
window.rendererReady = true;
