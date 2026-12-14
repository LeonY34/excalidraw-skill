import { cp, mkdir } from 'node:fs/promises';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
await mkdir(new URL('public/fonts/', import.meta.url), { recursive: true });
await cp(new URL('node_modules/@excalidraw/excalidraw/dist/prod/fonts/', import.meta.url), new URL('public/fonts/', import.meta.url), { recursive: true });
await build({ root, logLevel: 'warn', build: { chunkSizeWarningLimit: 5000 } });
console.log('Built local Excalidraw renderer and fonts.');
