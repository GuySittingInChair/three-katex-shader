// Plain Steps (docs/wiki/plain-steps.md): every file that opens with a PLAN block must follow the format, and the
// checker must catch each kind of mistake.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkPlainSteps } from '../tools/plainSteps.mjs';

const files = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.m?js$/.test(e.name)) files.push(p); } };
walk('src'); walk('tools');

test('every file written in Plain Steps passes the checker', () => {
  const plain = files.filter((f) => /^\/\*\s*PLAN\b/.test(fs.readFileSync(f, 'utf8')));
  assert.ok(plain.includes(path.join('src', 'sketches', 'cayleyGraphs.js')) && plain.includes(path.join('tools', 'plainSteps.mjs')));
  for (const f of plain) assert.deepEqual(checkPlainSteps(fs.readFileSync(f, 'utf8')), [], f);
});

const PLAN = `/* PLAN ─ t
 * WHAT: a test.
 * SOURCES:
 *   [S1] made up.
 * STEPS:
 *   1. Only: the one step.
 * NAMES:
 *   SPEED  how fast
 *   go     function
 */
// ── STEP 1: Only ──
`;
const msgs = (code) => checkPlainSteps(PLAN + code).map((p) => p.message).join(' | ');

test('the checker catches each kind of mistake', () => {
  assert.equal(msgs('// DECLARE SPEED: how fast = 3 [S1]\nconst SPEED = 3;\n'), '');
  assert.match(msgs('const SPEED = 3;\n'), /no English line above/);
  assert.match(msgs('// LOOP SPEED\nconst SPEED = 3;\n'), /"LOOP" doesn't match/);
  assert.match(msgs('// DECLARE SPEED: how fast\nconst SPEED = 3;\n'), /where SPEED's number comes from/);
  assert.match(msgs('// DECLARE SPEED [S9]\nconst SPEED = 1;\n'), /\[S9\] isn't in the plan/);
  assert.match(msgs('// DECLARE OTHER\nconst OTHER = 1;\n'), /"OTHER" isn't in the plan's NAMES/);
  assert.match(msgs('// FUNCTION go\nfunction go() {\n  // SET a\n  a = 1; b = 2;\n}\n'), /one statement per line/);
  assert.match(msgs('// FUNCTION go\nfunction go() {\n  // IF x\n  if (x) y();\n}\n'), /on its own lines/);
  assert.match(checkPlainSteps('const x = 1;\n')[0].message, /no \/\* PLAN/);
  assert.match(checkPlainSteps(PLAN.replace('// ── STEP 1: Only ──\n', '')).map((p) => p.message).join(), /no header for STEP 1/);
  // an else line carries its English at its end; a pattern with a quote in it is not a string
  assert.equal(msgs("// FUNCTION go\nfunction go(x) {\n  // IF x\n  if (x) {\n    // RETURN /'/\n    return /'/;\n  } else { // ELSE\n    // RETURN 0\n    return 0;\n  }\n}\n"), '');
});

test('the numbers on docs/wiki/plain-steps.md are counted from cayleyGraphs.js', () => {
  const code = fs.readFileSync('src/sketches/cayleyGraphs.js', 'utf8'), page = fs.readFileSync('docs/wiki/plain-steps.md', 'utf8');
  const verbs = {};
  for (const l of code.split('\n')) { const m = l.match(/^\s*\/\/ ([A-Z]+)\b/); if (m && m[1] !== 'STEP') verbs[m[1]] = (verbs[m[1]] ?? 0) + 1; }
  const english = Object.values(verbs).reduce((a, b) => a + b, 0);
  assert.match(page, new RegExp(`\\*\\*${code.split('\n').length - 1}\\*\\* lines in \`cayleyGraphs.js\`, of which \\*\\*${english}\\*\\*`));
  for (const v of ['DECLARE', 'ITEM', 'SET', 'LOOP', 'DRAW']) assert.match(page, new RegExp(`${v} \\(\\*\\*${verbs[v]}\\*\\*|\\(\\*\\*${verbs[v]}\\*\\*[:)]?`), v);
  const order = Object.entries(verbs).sort((a, b) => b[1] - a[1]).map(([v]) => v);
  assert.deepEqual(order.slice(0, 5), ['DECLARE', 'ITEM', 'SET', 'LOOP', 'DRAW'], 'the page lists the commonest verbs in order');
});
