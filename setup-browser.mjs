import { readdir, symlink, lstat, unlink } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
execFileSync(process.execPath, [path.join(root, 'node_modules/playwright/cli.js'), 'install', 'chromium', '--only-shell'], {
  stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: path.join(root, '.playwright') },
});
const entries = await readdir(path.join(root, '.playwright'), { recursive: true });
const executable = entries.find(name => path.basename(name) === 'chrome-headless-shell' && name.startsWith('chromium_headless_shell-'));
if (!executable) throw new Error('Headless Chromium executable not found after installation');
const link = path.join(root, 'browser');
const existing = await lstat(link).catch(() => null);
if (existing && !existing.isSymbolicLink()) throw new Error('browser exists and is not a symlink; leaving it unchanged');
if (existing) await unlink(link);
await symlink(path.join('.playwright', path.dirname(executable)), link);
console.log('Local headless browser ready.');
