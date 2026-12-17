import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'cli.js');

const KATA = {
  id: '5277c8a221e209d3f6000b56',
  name: 'Two Sum',
  rank: { name: '6 kyu' },
  description: 'Write a function.\n\n```javascript\nfunction twoSum(numbers, target) {\n  // ...\n}\n```',
};

let server;
let baseUrl;

before(async () => {
  server = http.createServer((req, res) => {
    if (req.url === '/api/v1/code-challenges/two-sum') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(KATA));
    } else {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(() => { server.closeAllConnections?.(); server.close(); });

// spawn (not spawnSync) so this process keeps serving the mock API while
// the CLI child waits on its fetch.
function run(args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI, ...args], {
      cwd,
      env: { ...process.env, CW_API: baseUrl, EDITOR: 'true' },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });
}

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'cw-cli-'));
}

test('no arguments prints usage', async () => {
  const r = await run([], tmpDir());
  assert.match(r.stdout, /cw view <kata-slug>/);
});

test('unknown command prints usage and exits non-zero', async () => {
  const r = await run(['bogus'], tmpDir());
  assert.match(r.stderr, /Unknown command: bogus/);
  assert.match(r.stdout, /cw view <kata-slug>/);
  assert.equal(r.status, 1);
});

test('view downloads the kata and extracts the starter code', async () => {
  const cwd = tmpDir();
  const r = await run(['view', 'two-sum'], cwd);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Two Sum \(6 kyu\)/);

  const kata = JSON.parse(fs.readFileSync(path.join(cwd, 'current-kata.json'), 'utf8'));
  assert.equal(kata.id, KATA.id);

  const solution = fs.readFileSync(path.join(cwd, 'solution.js'), 'utf8');
  assert.match(solution, /function twoSum/);
});

test('view without a slug reports an error', async () => {
  const r = await run(['view'], tmpDir());
  assert.match(r.stderr + r.stdout, /Missing kata slug/);
});

test('view with an unknown slug reports the API failure', async () => {
  const r = await run(['view', 'no-such-kata'], tmpDir());
  assert.match(r.stderr, /Failed to fetch kata: 404/);
});

test('edit without a solution file says to fetch a kata first', async () => {
  const r = await run(['edit'], tmpDir());
  assert.match(r.stdout, /No solution file found/);
});

test('test without a kata file says to fetch a kata first', async () => {
  const r = await run(['test'], tmpDir());
  assert.match(r.stdout, /No kata loaded/);
});
