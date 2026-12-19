#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { createViewServer } from '../lib/view-server.js';

function parseArgs(args) {
  const options = { port: Number(process.env.TEACHER_SAB_PORT || 4317), dir: process.cwd(), open: true };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--help') return { help: true };
    if (args[i] === '--no-open') { options.open = false; continue; }
    if (args[i] === '--port' && args[i + 1]) { options.port = Number(args[++i]); continue; }
    if (args[i] === '--dir' && args[i + 1]) { options.dir = resolve(args[++i]); continue; }
    throw new Error(`unknown or incomplete option: ${args[i]}`);
  }
  if (!Number.isSafeInteger(options.port) || options.port < 0 || options.port > 65535) throw new Error('port must be between 0 and 65535');
  return options;
}
try {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) { console.log('usage: teacher-sab-view [--port N] [--dir PATH] [--no-open]'); process.exit(0); }
  const instance = createViewServer(options);
  let port;
  try { port = await instance.listen(); } catch (error) {
    if (error.code !== 'EADDRINUSE' || options.port === 0) throw error;
    port = await instance.listen(0);
  }
  const url = `http://127.0.0.1:${port}/`;
  console.error(`teacher-sab viewer: ${url}`);
  if (options.open) {
    const command = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
    const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
    try { const child = spawn(command, args, { detached: true, stdio: 'ignore' }); child.on('error', () => {}); child.unref(); } catch { /* browser opening is best-effort */ }
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
