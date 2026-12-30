import { spawn } from 'node:child_process';

const webUrl = 'http://localhost:5173/';
const apiUrl = 'http://127.0.0.1:3001/api/config';
const children = new Set();

async function check(url, validate) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2500) });
    return response.ok && await validate(response);
  } catch { return false; }
}

const webReady = await check(webUrl, async response => (await response.text()).includes('IRPoint Store'));
const apiReady = await check(apiUrl, async response => typeof (await response.json()).contact === 'object');

if (webReady) console.log(`Web IRPoint sudah berjalan: ${webUrl}`);
if (apiReady) console.log(`API IRPoint sudah berjalan: ${apiUrl}`);
if (webReady && apiReady) {
  console.log('Keduanya siap. Buka alamat web di atas.');
  process.exit(0);
}

function launch(name, args) {
  const child = spawn(process.execPath, args, { stdio: 'inherit', env: process.env });
  children.add(child);
  child.on('exit', code => {
    children.delete(child);
    if (code && code !== 0) console.error(`${name} berhenti dengan kode ${code}.`);
    if (children.size === 0) process.exitCode = code || 0;
  });
}

if (!webReady) launch('Web', ['node_modules/vite/bin/vite.js', '--host', 'localhost', '--port', '5173', '--strictPort', '--bypass-lock']);
if (!apiReady) launch('API', ['node_modules/tsx/dist/cli.mjs', '--tsconfig', 'tsconfig.api.json', 'api/main.ts']);

function stop() {
  for (const child of children) child.kill();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
