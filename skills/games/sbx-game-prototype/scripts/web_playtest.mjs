#!/usr/bin/env node
/**
 * Drives a web game in headless Chrome and records what happened.
 *
 *   node web_playtest.mjs <url> <steps.json> [out-dir=playtest-out]
 *
 * steps.json is an array of steps, run in order:
 *   { "press": "Enter", "hold": 150 }        key press (hold ms, default 150 — taps shorter than a frame can be missed)
 *   { "down": "d" } / { "up": "d" }          hold a key across other steps
 *   { "click": [640, 360], "button": "left" }  mouse click (viewport CSS pixels in the window — 1280×720 unless PLAYTEST_SIZE is set — not canvas pixels)
 *   { "move": [800, 300] }                    mouse move (e.g., for aim)
 *   { "wait": 1000 }                          wait ms
 *   { "waitFor": "window.__game?.isBooted", "timeout": 10000 }  poll a JS expression until truthy
 *   { "shot": "02-gameplay" }                 screenshot → <out-dir>/02-gameplay.png
 *   { "eval": "window.__game.scene.getScenes(true).map(s => s.scene.key)" }  record a JSON-serializable value
 *
 * Output: a JSON report { steps: [...], errors: [...] } on stdout.
 * Exit codes: 0 = ran, no page errors · 1 = ran, the page threw / logged console errors / failed to load a resource,
 *             or a step failed · 2 = the harness itself couldn't run (bad args, no Chrome, Chrome didn't start).
 * Needs Node 22.4+ (global fetch/WebSocket) and Chrome/Chromium/Edge (set CHROME_PATH if not found).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const fail = (msg) => { console.error(`web_playtest: ${msg}`); process.exit(2); };
const [, , url, stepsFile, outDir = 'playtest-out'] = process.argv;
// Window size: PLAYTEST_SIZE=1920x1080 (default 1280x720), e.g. for store screenshots.
const [W, H] = (process.env.PLAYTEST_SIZE || '1280x720').split('x').map(Number);
if (!(W > 0 && H > 0)) { console.error('PLAYTEST_SIZE must look like 1920x1080'); process.exit(2); }
if (!url || !stepsFile) fail('usage: node web_playtest.mjs <url> <steps.json> [out-dir]');

const STEP_TYPES = ['press', 'down', 'up', 'click', 'move', 'wait', 'waitFor', 'shot', 'eval'];
let steps;
try { steps = JSON.parse(fs.readFileSync(stepsFile, 'utf8')); } catch (e) { fail(`cannot read steps: ${e.message}`); }
if (!Array.isArray(steps)) fail('steps.json must be an array');
steps.forEach((s, i) => {
  if (!STEP_TYPES.some((t) => t in s)) fail(`step ${i} has no known type (${STEP_TYPES.join(', ')}): ${JSON.stringify(s)}`);
});
fs.mkdirSync(outDir, { recursive: true });

const local = process.env.LOCALAPPDATA ?? '';
const chromePath = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/snap/bin/chromium',
  '/usr/bin/microsoft-edge',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => fs.existsSync(p));
if (!chromePath) fail('Chrome/Chromium/Edge not found; set CHROME_PATH.');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'playtest-'));
const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    // Software WebGL so WebGL games (Three.js, Babylon, Phaser WebGL) render instead of going black.
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--remote-debugging-port=0',
    `--window-size=${W},${H}`,
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);
let chromeError;
chrome.on('error', (e) => { chromeError = e; });

const KEYS = {
  Enter: [13, 'Enter'], Escape: [27, 'Escape'], Tab: [9, 'Tab'], Backspace: [8, 'Backspace'],
  Delete: [46, 'Delete'], Home: [36, 'Home'], End: [35, 'End'],
  ' ': [32, 'Space'], Space: [32, 'Space'],
  Shift: [16, 'ShiftLeft'], Control: [17, 'ControlLeft'], Alt: [18, 'AltLeft'],
  ArrowLeft: [37, 'ArrowLeft'], ArrowUp: [38, 'ArrowUp'], ArrowRight: [39, 'ArrowRight'], ArrowDown: [40, 'ArrowDown'],
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, [112 + i, `F${i + 1}`]])),
};
const keyInfo = (k) => {
  if (KEYS[k]) return { key: k === 'Space' ? ' ' : k, code: KEYS[k][1], vk: KEYS[k][0] };
  if (/^[a-z0-9]$/i.test(k)) {
    const up = k.toUpperCase();
    return { key: k.toLowerCase(), code: /\d/.test(k) ? `Digit${k}` : `Key${up}`, vk: up.charCodeAt(0) };
  }
  return { key: k, code: k, vk: 0 };
};
const BUTTONS = { left: 1, right: 2, middle: 4 };

const report = { steps: [], errors: [] };
let ws;
let harnessError;
try {
  // Chrome writes the port it picked to DevToolsActivePort (avoids port collisions).
  let port;
  for (let i = 0; i < 100 && !port && !chromeError; i++) {
    try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); }
  }
  if (!port) throw new Error(`Chrome did not start${chromeError ? `: ${chromeError.message}` : ''}`);
  let page;
  for (let i = 0; i < 50 && !page; i++) {
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch { await sleep(100); }
  }
  if (!page) throw new Error('could not reach the Chrome DevTools endpoint');

  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error('DevTools WebSocket failed')); });
  let id = 0;
  const pending = new Map();
  const events = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(`${m.error.message}${m.error.data ? `: ${m.error.data}` : ''}`)) : resolve(m.result);
      return;
    }
    const p = m.params ?? {};
    if (m.method === 'Runtime.exceptionThrown') {
      const d = p.exceptionDetails;
      report.errors.push(`exception: ${d.exception?.description ?? d.text}`);
    } else if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') {
      report.errors.push(`console.error: ${p.args.map((a) => a.value ?? a.description).join(' ')}`);
    } else if (m.method === 'Log.entryAdded' && p.entry.level === 'error' && !/\/favicon\.ico$/.test(p.entry.url ?? '')) {
      // (the browser requests /favicon.ico on its own; a missing one isn't a game error)
      report.errors.push(`log: ${p.entry.text}${p.entry.url ? ` (${p.entry.url})` : ''}`);
    } else if (m.method === 'Network.loadingFailed' && !p.canceled) {
      report.errors.push(`network: ${p.errorText} (${p.type ?? 'resource'})`);
    }
    events.get(m.method)?.();
  };
  ws.onclose = () => { for (const { reject } of pending.values()) reject(new Error('Chrome connection closed')); pending.clear(); };
  const send = (method, params = {}, timeout = 15000) =>
    new Promise((resolve, reject) => {
      const i = ++id;
      const t = setTimeout(() => { pending.delete(i); reject(new Error(`${method} timed out`)); }, timeout);
      pending.set(i, { resolve: (v) => { clearTimeout(t); resolve(v); }, reject: (e) => { clearTimeout(t); reject(e); } });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const once = (method, timeout) =>
    Promise.race([new Promise((r) => events.set(method, () => { events.delete(method); r(true); })), sleep(timeout).then(() => false)]);
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const key = async (type, k) => {
    const { key: kk, code, vk } = keyInfo(k);
    await send('Input.dispatchKeyEvent', { type, key: kk, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  };

  const mouse = (type, [x, y], button = 'none', buttons = 0) => {

    return send('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');
  await send('Network.enable');
  // Headless pages often have no focus; without this, keyboard events never reach the game.
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const loaded = once('Page.loadEventFired', 20000);
  await send('Page.navigate', { url });
  if (!(await loaded)) report.errors.push('page load event did not fire within 20 s');
  await sleep(500); // let the game's first frames run
  await send('Page.bringToFront');

  for (const step of steps) {
    const entry = { step };
    try {
      if ('press' in step) { await key('keyDown', step.press); await sleep(step.hold ?? 150); await key('keyUp', step.press); await sleep(300); }
      else if ('down' in step) await key('keyDown', step.down);
      else if ('up' in step) await key('keyUp', step.up);
      else if ('click' in step) {
        const b = step.button ?? 'left';
        await mouse('mouseMoved', step.click, 'none', 0);
        await mouse('mousePressed', step.click, b, BUTTONS[b] ?? 1);
        await sleep(80);
        await mouse('mouseReleased', step.click, b, 0);
        await sleep(200);
      } else if ('move' in step) await mouse('mouseMoved', step.move, 'none', 0);
      else if ('wait' in step) await sleep(step.wait);
      else if ('waitFor' in step) {
        const deadline = Date.now() + (step.timeout ?? 10000);
        let ok = false;
        while (!ok && Date.now() < deadline) { ok = Boolean(await evaluate(step.waitFor).catch(() => false)); if (!ok) await sleep(100); }
        if (!ok) throw new Error(`waitFor timed out: ${step.waitFor}`);
      } else if ('shot' in step) {
        const r = await send('Page.captureScreenshot', { format: 'png' });
        entry.file = path.join(outDir, `${step.shot}.png`);
        fs.writeFileSync(entry.file, Buffer.from(r.data, 'base64'));
      } else if ('eval' in step) entry.value = await evaluate(step.eval);
    } catch (e) {
      entry.error = e.message;
      report.errors.push(`step ${report.steps.length} (${Object.keys(step)[0]}): ${e.message}`);
    }
    report.steps.push(entry);
  }
} catch (e) {
  harnessError = e;
} finally {
  ws?.close();
  const exited = new Promise((r) => chrome.once('exit', r));
  chrome.kill();
  await Promise.race([exited, sleep(3000)]);
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // Chrome may still hold files briefly; a leftover temp profile is harmless.
  }
}
if (harnessError) fail(harnessError.message);
// Exit only after stdout is flushed: process.exit() right after a large write to a pipe truncates it.
process.stdout.write(JSON.stringify(report, null, 2) + '\n', () => process.exit(report.errors.length ? 1 : 0));
