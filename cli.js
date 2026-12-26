#!/usr/bin/env node
import { reportUnexpectedCommandFailure } from './monitoring.js';
import fs from 'fs';
import { execFile } from 'child_process';

const [,, cmd, ...args] = process.argv;

const API = process.env.CW_API || 'https://www.codewars.com/api/v1';
const KATA_FILE = 'current-kata.json';
const SOLUTION_FILE = 'solution.js';

/**
 * @typedef {object} Kata
 * @property {string} name
 * @property {string} description
 * @property {{name?: string | null} | null} [rank]
 */

/** @param {string} [slug] */
async function getKata(slug) {
  if (!slug) throw new Error('Missing kata slug. Usage: cw view <kata-slug>');
  const res = await fetch(`${API}/code-challenges/${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error(`Failed to fetch kata: ${res.status}`);
  // Describe the fields used here without changing how the API response is handled.
  const kata = /** @type {Kata} */ (await res.json());

  fs.writeFileSync(KATA_FILE, JSON.stringify(kata, null, 2));

  console.log(`\n${kata.name} (${kata.rank?.name || 'unranked'})`);
  console.log(`\n${kata.description}\n`);

  // Extract code from description if present
  const codeMatch = kata.description.match(/```javascript\n([\s\S]*?)```/);
  const starter = codeMatch ? codeMatch[1] : '// Write your solution here\n';

  fs.writeFileSync(SOLUTION_FILE, starter);
  console.log(`Kata saved. Edit ${SOLUTION_FILE} for your solution.\n`);
}

function edit() {
  if (!fs.existsSync(SOLUTION_FILE)) {
    console.log('No solution file found. Fetch a kata first.');
    return;
  }
  const editor = process.env.EDITOR || (process.platform === 'win32' ? 'notepad' : 'vi');
  const [bin, ...editorArgs] = editor.split(' ').filter(Boolean);
  const child = execFile(bin, [...editorArgs, SOLUTION_FILE], (err) => {
    if (err) console.error(`Error: could not launch editor "${bin}": ${err.message}`);
  });
  child.on('error', (err) => console.error(`Error: could not launch editor "${bin}": ${err.message}`));
}

function test() {
  if (!fs.existsSync(KATA_FILE)) {
    console.log('No kata loaded. Fetch a kata first.');
    return;
  }
  const kata = /** @type {{id?: string | null}} */ (JSON.parse(fs.readFileSync(KATA_FILE, 'utf-8')));
  if (!/^[a-f0-9]{24}$/i.test(kata.id || '')) {
    console.log('No valid kata id found. Fetch the kata again.');
    return;
  }
  const url = `https://www.codewars.com/kata/${kata.id}/train/javascript`;
  console.log(`Opening kata in browser: ${url}`);
  const opener = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const openerArgs = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  const child = execFile(opener, openerArgs, (err) => {
    if (err) console.error(`Error: could not open browser: ${err.message}`);
  });
  child.on('error', (err) => console.error(`Error: could not open browser: ${err.message}`));
}

/** @type {Partial<Record<string, () => void | Promise<void>>>} */
const commands = {
  view: () => getKata(args[0]),
  edit,
  test,
  submit: test
};

const USAGE = 'Usage:\n  cw view <kata-slug>  - View and download kata\n  cw edit              - Edit solution\n  cw test              - Open kata in browser\n  cw submit            - Open kata in browser';

const command = cmd ? commands[cmd] : undefined;

if (!cmd) {
  console.log(USAGE);
} else if (!command) {
  console.error(`Unknown command: ${cmd}`);
  console.log(USAGE);
  process.exitCode = 1;
} else {
  Promise.resolve(command()).catch(/** @param {Error} err */ async (err) => {
    console.error('Error:', err.message);
    await reportUnexpectedCommandFailure();
  });
}
