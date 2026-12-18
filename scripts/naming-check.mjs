#!/usr/bin/env node
/**
 * naming-check.mjs — MCP サーバーの `tools/list` が、family の命名規則に従っているかを確かめる。
 *
 * 規則の本文はサイトの「命名規則」のページ（site/docs/ja/reference/naming.md）。ここで機械的に
 * 確かめるのは、`tools/list` だけで分かる 2 つ:
 *
 *   1. ツールの名前は snake_case（`read_text`・`verify_signatures`）
 *   2. 引数の名前は camelCase（`filePath`・`responseFormat`）。`inputSchema` の入れ子の
 *      `properties`（`rect.x1` など）も同じ
 *
 * なぜ要るか: 2026-12 まで、引数の名前は pdf-writer-mcp が camelCase、pdf-reader-mcp と
 * pdf-verify-mcp が snake_case で、利用者はサーバーごとに書き方を覚える必要があった
 * （pdf-agent-stack#75）。規則を決めていなかったので、新しい引数を足すたびにどちらにも転びえた。
 *
 * 応答の項目の名前は `tools/list` に出ないので、ここでは確かめない（規則のページの第 2 段）。
 *
 * 使い方:
 *   node scripts/naming-check.mjs                 # npm の latest を入れて確かめる
 *   node scripts/naming-check.mjs --local         # mcp/<name>/dist/index.js を使う
 *
 * 依存なし（生の JSON-RPC over stdio。generate-reference.mjs・tools-list-snapshot.mjs と同じ手）。
 * 終了コード: 0 = 規則どおり / 1 = 規則から外れた名前がある / 2 = 検査を回せなかった
 */

import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SERVERS = ['pdf-spec-mcp', 'pdf-reader-mcp', 'pdf-verify-mcp', 'pdf-writer-mcp'];
const TIMEOUT_MS = 30_000;

/** ツールの名前: 小文字の語を `_` でつなぐ */
const TOOL_NAME = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;
/** 引数の名前: 小文字で始まり、`_` と `-` を含まない（camelCase。1 語はそのまま） */
const ARGUMENT_NAME = /^[a-z][a-zA-Z0-9]*$/;

/**
 * 規則を決めた時点（2026-12-19）で残っていて、名前の移行がまだ済んでいないもの。
 * ここにある名前は ⚠ で表示するだけで、終了コードを 1 にしない。移行が済んで `tools/list` から
 * 消えたら、ここから外すよう表示する（外し忘れると、同じ名前の後戻りを見逃す）。
 * 新しい名前をここに足して検査を通すのは禁止。足すのは規則を決める前からあった名前だけ。
 */
const KNOWN_EXCEPTIONS = {
  'pdf-spec-mcp': ['get_structure の引数 max_depth', 'search_spec の引数 max_results', 'get_tables の引数 table_index'],
};

const args = process.argv.slice(2);
const useLocal = args.includes('--local');
for (const a of args) {
  if (a !== '--local') {
    console.error(`知らない引数: ${a}\n使い方: node scripts/naming-check.mjs [--local]`);
    process.exit(2);
  }
}

let scratch;
function serverEntry(name) {
  if (useLocal) {
    const local = join(ROOT, 'mcp', name, 'dist/index.js');
    if (!existsSync(local)) throw new Error(`${local} が無い（--local は mcp/${name} を build してから）`);
    return { entry: local, from: `mcp/${name}/dist` };
  }
  scratch ??= mkdtempSync(join(tmpdir(), 'naming-check-'));
  const dir = join(scratch, 'node_modules', '@shuji-bonji', name);
  if (!existsSync(dir)) {
    writeFileSync(join(scratch, 'package.json'), '{"name":"naming-check","private":true}\n');
    execFileSync(
      'npm',
      ['install', '--silent', '--no-fund', '--no-audit', '--prefix', scratch, `@shuji-bonji/${name}@latest`],
      { stdio: 'inherit' },
    );
  }
  const version = JSON.parse(execFileSync('node', ['-p', `JSON.stringify(require('${join(dir, 'package.json')}').version)`]).toString());
  return { entry: join(dir, 'dist/index.js'), from: `npm @shuji-bonji/${name}@${version}` };
}

/** initialize → tools/list を生の JSON-RPC で送り、tools を返す */
function listTools(entry) {
  return new Promise((resolveList, rejectList) => {
    const p = spawn('node', [entry], { stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env } });
    let buf = '';
    let stderrTail = '';
    const timer = setTimeout(() => {
      p.kill();
      rejectList(new Error(`timeout (${TIMEOUT_MS / 1000}s)\n${stderrTail}`));
    }, TIMEOUT_MS);
    p.stderr.on('data', (d) => {
      stderrTail = (stderrTail + d).slice(-2000);
    });
    const send = (msg) => p.stdin.write(`${JSON.stringify(msg)}\n`);
    p.stdout.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith('{')) continue;
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          continue;
        }
        if (msg.id === 1) {
          send({ jsonrpc: '2.0', method: 'notifications/initialized' });
          send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
        } else if (msg.id === 2) {
          clearTimeout(timer);
          p.kill();
          if (msg.error) rejectList(new Error(JSON.stringify(msg.error)));
          else resolveList(msg.result.tools ?? []);
        }
      }
    });
    p.on('error', (e) => {
      clearTimeout(timer);
      rejectList(e);
    });
    send({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'naming-check', version: '0' },
      },
    });
  });
}

/** inputSchema の properties のキーを、入れ子も含めて `a.b` の形で集める */
function argumentPaths(schema, prefix = '') {
  const out = [];
  if (!schema || typeof schema !== 'object') return out;
  for (const [key, sub] of Object.entries(schema.properties ?? {})) {
    out.push({ key, path: prefix + key });
    out.push(...argumentPaths(sub, `${prefix}${key}.`));
  }
  for (const k of ['items', 'additionalProperties']) {
    if (schema[k] && typeof schema[k] === 'object') out.push(...argumentPaths(schema[k], `${prefix}${k === 'items' ? '[].' : '*.'}`));
  }
  for (const k of ['anyOf', 'oneOf', 'allOf']) {
    for (const s of schema[k] ?? []) out.push(...argumentPaths(s, prefix));
  }
  return out;
}

let violations = 0;
let known = 0;
let staleExceptions = 0;
let failed = 0;
for (const name of SERVERS) {
  let source;
  let tools;
  try {
    source = serverEntry(name);
    tools = await listTools(source.entry);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}: 検査を回せなかった — ${e.message.split('\n')[0]}`);
    continue;
  }
  const bad = [];
  for (const tool of tools) {
    if (!TOOL_NAME.test(tool.name)) bad.push(`ツール名 ${tool.name}`);
    const seen = new Set();
    for (const { key, path } of argumentPaths(tool.inputSchema)) {
      if (seen.has(path)) continue;
      seen.add(path);
      if (!ARGUMENT_NAME.test(key)) bad.push(`${tool.name} の引数 ${path}`);
    }
  }
  const allowed = new Set(KNOWN_EXCEPTIONS[name] ?? []);
  const newBad = bad.filter((b) => !allowed.has(b));
  const knownBad = bad.filter((b) => allowed.has(b));
  const gone = [...allowed].filter((b) => !bad.includes(b));
  violations += newBad.length;
  known += knownBad.length;
  staleExceptions += gone.length;
  const mark = newBad.length > 0 || gone.length > 0 ? '🔴' : knownBad.length > 0 ? '⚠' : '✓';
  console.log(`${mark} ${name}（${source.from}・${tools.length} ツール）`);
  for (const b of newBad) console.log(`    ${b}`);
  for (const b of knownBad) console.log(`    ${b}（移行待ちの既知の例外）`);
  for (const b of gone) console.log(`    ${b} はもう無い。scripts/naming-check.mjs の KNOWN_EXCEPTIONS から外す`);
}

console.log('');
if (failed > 0) {
  console.log(`検査を回せなかったサーバーが ${failed} 件ある（回せなかった検査は「通った」ではない）`);
  process.exit(2);
}
if (violations > 0) {
  console.log(`規則から外れた名前が ${violations} 件ある。規則: site/docs/ja/reference/naming.md`);
}
if (staleExceptions > 0) {
  console.log(`KNOWN_EXCEPTIONS に、もう無い名前が ${staleExceptions} 件ある`);
}
if (violations > 0 || staleExceptions > 0) process.exit(1);
console.log(known > 0 ? `新しく規則から外れた名前は無い（移行待ちの既知の例外が ${known} 件）` : 'すべて規則どおり');
