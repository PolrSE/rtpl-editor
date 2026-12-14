// Minimal styrning av en headless Chrome/Edge via DevTools-protokollet, utan beroenden.
// Används av editor.test.ts för att köra editorns API (window.rtplEditor) i en riktig webbläsare.
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CANDIDATES = [
  process.env.RTPL_BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
];

/** Sökvägen till en Chromium-webbläsare, eller undefined om ingen finns. */
export function findBrowser(): string | undefined {
  return CANDIDATES.find((p) => p && existsSync(p));
}

export interface Page {
  /** Kör ett uttryck i sidan och ger värdet (JSON). Fel i sidan kastas som Error. */
  eval<T = unknown>(expression: string): Promise<T>;
  /** Ohanterade fel och console.error från sidan. */
  errors: string[];
  close(): Promise<void>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function openPage(browser: string, url: string): Promise<Page> {
  const profile = mkdtempSync(join(tmpdir(), 'rtpl-test-'));
  const proc: ChildProcess = spawn(browser, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--allow-file-access-from-files', 'about:blank',
  ], { stdio: 'ignore' });

  let port = 0;
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100);
    try { port = Number(readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]); } catch { /* inte klar än */ }
  }
  if (!port) { proc.kill(); throw new Error('Webbläsaren startade inte'); }

  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json() as { type: string; webSocketDebuggerUrl: string }[];
  const ws = new WebSocket(targets.find((t) => t.type === 'page')!.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });

  let next = 0;
  const pending = new Map<number, { ok: (v: any) => void; fail: (e: Error) => void }>();
  const errors: string[] = [];
  let loaded: (() => void) | undefined;
  ws.onmessage = (ev) => {
    const m = JSON.parse(String(ev.data));
    if (m.id !== undefined) {
      const p = pending.get(m.id)!; pending.delete(m.id);
      if (m.error) p.fail(new Error(m.error.message)); else p.ok(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(m.params.args.map((a: any) => a.value ?? a.description).join(' '));
    } else if (m.method === 'Page.loadEventFired') loaded?.();
    else if (m.method === 'Page.javascriptDialogOpening') {
      // En confirm()/alert() skulle låsa sidan. Den räknas som fel: API:t ska inte fråga.
      errors.push(`dialog: ${m.params.message}`);
      ws.send(JSON.stringify({ id: ++next, method: 'Page.handleJavaScriptDialog', params: { accept: true } }));
    }
  };
  const send = (method: string, params: object = {}) => new Promise<any>((ok, fail) => {
    const id = ++next; pending.set(id, { ok, fail }); ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Runtime.enable');
  await send('Page.enable');
  const done = new Promise<void>((r) => { loaded = r; });
  await send('Page.navigate', { url });
  await done;

  return {
    errors,
    async eval<T>(expression: string): Promise<T> {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value as T;
    },
    async close() {
      ws.close();
      proc.kill();
      await sleep(300);
      try { rmSync(profile, { recursive: true, force: true }); } catch { /* låst av webbläsaren, tas bort av systemet */ }
    },
  };
}
