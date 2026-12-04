/* PLAN ─ Plain Steps checker
 * WHAT: Checks that a JavaScript file is written in Plain Steps: a plan at the top, then an English line
 *       starting with a fixed verb above every line of code, with the verb matching what that code does.
 *       A machine (or a person) can read only the English lines and know everything the code does.
 * SOURCES:
 *   [S1] The format: docs/wiki/plain-steps.md (asked for by the owner, 2026-12-03).
 *   [S2] How JavaScript writes strings, comments and brackets: the JavaScript language itself (ECMAScript).
 * STEPS:
 *   1. The verbs: each verb, and the shape of code it is allowed to stand above.
 *   2. Reading the file: split each line into its code and its comment, and note which brackets are open.
 *   3. The plan: find the PLAN block and its WHAT, SOURCES, STEPS and NAMES parts.
 *   4. Checking the lines: step headers in order, an English line above every line of code, verbs that match.
 *   5. Running it from a terminal: node tools/plainSteps.mjs <file> ...
 * NAMES:
 *   VERBS          the fixed verbs, each with the pattern of code it may stand above
 *   STEP_HEADER    the pattern of a step header comment: // ── STEP 3: Draw the dots ──
 *   readLines      function: the file as lines, each with its code, its comment and its context
 *   lastCode       function: the last code before a line (tells a { block from a { list, and a / from a pattern)
 *   flat           function: code with the inside of every ( ) emptied, to see its outer shape
 *   readPlan       function: the PLAN block's parts, or null when the file has none
 *   checkPlainSteps  function: every problem in a file, as { line, message }; none means it passes
 */

// ── STEP 1: The verbs ──
// DECLARE VERBS: each verb's name and the pattern its line of code must match [S1]
export const VERBS = {
  // ITEM USE: bring in a name from another file
  USE: /^import\b/,
  // ITEM DECLARE: make a new name (const, let or var), or export the file's main object
  DECLARE: /^(export\s+)?(const|let|var)\b|^export\s+default\b/,
  // ITEM FUNCTION: define a function, a method, or a name that holds an arrow function
  FUNCTION: /^(export\s+)?(async\s+)?function\b|^(async\s+)?[\w$]+\s*\([^)]*\)\s*\{$|^(export\s+)?(const|let)\s+[\w$]+\s*=\s*(async\s*)?(\([^)]*\)|[\w$]+)\s*=>|^[\w$]+:\s*(async\s*)?(\([^)]*\)|[\w$]+)\s*=>/,
  // ITEM SET: change a name that already exists, or a property of something
  SET: /^[\w$][\w$.[\]'"]*\s*([-+*/%]?=(?!=)|\+\+|--)/,
  // ITEM ADD: put something into a list, set or map
  ADD: /\.(push|unshift|add|set)\(/,
  // ITEM LOOP: repeat (for, while, or a .forEach over a list)
  LOOP: /^(for|while|do)\b|\.forEach\(/,
  // ITEM IF: choose (if, else if, switch)
  IF: /^(if|else\s+if|switch)\b/,
  // ITEM ELSE: the other choice (written at the end of the "} else {" line)
  ELSE: /^else\b(?!\s+if)/,
  // ITEM CALL: run a function for what it does, not for a value it gives back
  CALL: /^(await\s+)?[\w$][\w$.[\]]*\s*\(/,
  // ITEM DRAW: a CALL that paints on the screen (kept separate so drawing is easy to find)
  DRAW: /^(await\s+)?[\w$][\w$.[\]]*\s*\(/,
  // ITEM RETURN: hand a value back and leave the function
  RETURN: /^return\b/,
  // ITEM SKIP: go straight to the next round of the loop
  SKIP: /^continue\b/,
  // ITEM STOP: leave the loop, or stop with an error
  STOP: /^(break|throw)\b/,
  // ITEM TRY: try something that may fail, and what to do if it does
  TRY: /^(try|catch|finally)\b/,
  // ITEM ITEM: one entry of a list or of an object's fields
  ITEM: /./,
};
// DECLARE STEP_HEADER: the pattern of a step header; group 1 is its number, group 2 its title [S1]
export const STEP_HEADER = /^\s*\/\/\s*──\s*STEP\s+(\d+):\s*(.+?)\s*──\s*$/;

// ── STEP 2: Reading the file ──
// FUNCTION readLines(text) → lines: each line's code (strings blanked out), its comment, and what it sits inside [S2]
export function readLines(text) {
  // DECLARE lines: one record per line of the file
  const lines = text.split('\n').map((raw) => ({ raw, code: '', comment: '', inside: null, startsInText: false }));
  // DECLARE open: the brackets open right now, innermost last, each 'block', 'literal', 'paren' or 'template'
  const open = [];
  // DECLARE mode: what the reader is in: 'code', 'line-comment', 'block-comment', or a string's quote mark
  let mode = 'code';
  // LOOP over each line, by its number n
  for (let n = 0; n < lines.length; n++) {
    // DECLARE L: this line's record
    const L = lines[n];
    // SET L.inside: the innermost bracket open where this line starts (null at the top level)
    L.inside = open.length ? open[open.length - 1] : null;
    // SET L.startsInText: true when the line starts inside a comment or a multi-line string
    L.startsInText = mode === 'block-comment' || mode === '`';
    // IF the last line ended a // comment, this line starts in code again
    if (mode === 'line-comment') {
      // SET mode back to code
      mode = 'code';
    }
    // DECLARE s: the line's text, read one character at a time
    const s = L.raw;
    // LOOP over each character, by its position i
    for (let i = 0; i < s.length; i++) {
      // DECLARE c: this character
      const c = s[i];
      // IF inside a // comment, the rest of the line is comment
      if (mode === 'line-comment') {
        // SET L.comment: add the character to the comment
        L.comment += c;
        // SKIP to the next character
        continue;
      }
      // IF inside a /* comment */, look for its end
      if (mode === 'block-comment') {
        // SET L.comment: add the character to the comment
        L.comment += c;
        // IF this is the comment's closing */
        if (c === '/' && s[i - 1] === '*') {
          // SET mode back to code
          mode = 'code';
        }
        // SKIP to the next character
        continue;
      }
      // IF inside a string, look for its closing quote (a backslash protects the next character)
      if (mode === "'" || mode === '"' || mode === '`') {
        // IF this is a backslash, skip it and the character after it
        if (c === '\\') {
          // SET i: jump over the protected character
          i++;
          // SKIP to the next character
          continue;
        }
        // IF a `${` opens code inside a template string
        if (mode === '`' && c === '$' && s[i + 1] === '{') {
          // ADD the template's own bracket to the open list, so its } brings the reader back into the string
          open.push('template');
          // SET mode: back to code until that bracket closes
          mode = 'code';
          // SET i: jump over the {
          i++;
          // SKIP to the next character
          continue;
        }
        // IF this is the closing quote
        if (c === mode) {
          // SET L.code: the string shows in the code as its two quote marks only
          L.code += c;
          // SET mode back to code
          mode = 'code';
        }
        // SKIP to the next character
        continue;
      }
      // IF a // comment starts here
      if (c === '/' && s[i + 1] === '/') {
        // SET mode to line-comment
        mode = 'line-comment';
        // SET L.comment: the comment starts
        L.comment += c;
        // SKIP to the next character
        continue;
      }
      // IF a /* comment starts here
      if (c === '/' && s[i + 1] === '*') {
        // SET mode to block-comment
        mode = 'block-comment';
        // SET L.comment: the comment starts
        L.comment += c;
        // SET i: jump over the *
        i++;
        // SKIP to the next character
        continue;
      }
      // IF a / starts a pattern (a regular expression): after ( , = : [ ! & | ? { } ; or return, or at the start
      if (c === '/' && /(^|[(,=:[!&|?{};]|\breturn)$/.test((L.code.trimEnd() || lastCode(lines, n)))) {
        // DECLARE j: where the pattern ends, found by reading on to its closing / (not one inside [ ] or after a \)
        let j = i + 1;
        // DECLARE inClass: true inside a [ … ] part of the pattern
        let inClass = false;
        // LOOP until the closing / or the end of the line
        while (j < s.length && (s[j] !== '/' || inClass)) {
          // IF a backslash, jump over the character it protects
          if (s[j] === '\\') {
            // SET j: one extra step
            j++;
          } else if (s[j] === '[') { // IF a [ starts a class of characters
            // SET inClass: a [ … ] part starts
            inClass = true;
          } else if (s[j] === ']') { // IF a ] ends it
            // SET inClass: the [ … ] part ends
            inClass = false;
          }
          // SET j: the next character
          j++;
        }
        // SET L.code: the pattern shows in the code as // only
        L.code += '//';
        // SET i: jump to the pattern's end
        i = j;
        // SKIP to the next character
        continue;
      }
      // IF a string starts here
      if (c === "'" || c === '"' || c === '`') {
        // SET mode to that quote mark
        mode = c;
        // SET L.code: keep the opening quote
        L.code += c;
        // SKIP to the next character
        continue;
      }
      // SET L.code: an ordinary code character
      L.code += c;
      // IF a { opens: decide whether it opens a block of statements or an object literal
      if (c === '{') {
        // DECLARE before: the code just before the {, without spaces
        const before = L.code.slice(0, -1).trimEnd() || lastCode(lines, n);
        // DECLARE isBlock: after ), =>, else, try, finally, do, or at the start of a statement, it is a block
        const isBlock = /(\)|=>|\belse|\btry|\bfinally|\bdo)$/.test(before) || /(^|[;{}])$/.test(before);
        // ADD it to the open list
        open.push(isBlock ? 'block' : 'literal');
      } else if (c === '[' || c === '(') { // IF a [ or ( opens
        // ADD [ as a literal (a list) and ( as a paren
        open.push(c === '[' ? 'literal' : 'paren');
      } else if (c === '}' || c === ']' || c === ')') { // IF a bracket closes
        // DECLARE closed: the bracket this one closes
        const closed = open.pop();
        // IF it closed a template's ${ … }, the reader is back inside the template string
        if (closed === 'template') {
          // SET mode back to the template string
          mode = '`';
        }
      }
    }
    // IF the line ends inside a template string, the next line starts inside it too
    if (mode === '`') {
      // SET L.code: mark the unfinished string
      L.code += '`';
    }
  }
  // RETURN the lines
  return lines;
}

// FUNCTION lastCode(lines, n) → the last piece of code before line n (used to tell blocks from literals)
function lastCode(lines, n) {
  // LOOP back over the earlier lines, by number k
  for (let k = n - 1; k >= 0; k--) {
    // DECLARE t: that line's code, without spaces at the ends
    const t = lines[k].code.trim();
    // IF it has code, that is the answer
    if (t) {
      // RETURN it
      return t;
    }
  }
  // RETURN nothing: the { is at the start of the file
  return '';
}

// FUNCTION flat(code) → the code with everything inside ( ) emptied, innermost first, so only its outer shape is left
function flat(code) {
  // DECLARE out: the code, emptied a level at a time
  let out = code;
  // LOOP while there is still a ( … ) with something inside (which may hold emptied () pairs)
  while (/\((?:[^()]|\(\))+\)/.test(out)) {
    // SET out: empty those ( … ) pairs
    out = out.replace(/\((?:[^()]|\(\))+\)/g, '()');
  }
  // RETURN it
  return out;
}

// ── STEP 3: The plan ──
// FUNCTION readPlan(text) → { what, sources, steps, names, endLine } from the PLAN block, or null
export function readPlan(text) {
  // DECLARE m: the first /* PLAN … */ block in the file
  const m = text.match(/\/\*\s*PLAN\b[\s\S]*?\*\//);
  // IF there is none, the file isn't written in Plain Steps
  if (!m) {
    // RETURN null
    return null;
  }
  // DECLARE body: the block's lines without their leading " * "
  const body = m[0].split('\n').map((l) => l.replace(/^\s*\/?\*+\/?\s?/, '').replace(/\*\/\s*$/, ''));
  // DECLARE plan: the parts, filled in below
  const plan = { what: '', sources: [], steps: [], names: [], endLine: text.slice(0, m.index + m[0].length).split('\n').length };
  // DECLARE part: which part the reader is in
  let part = null;
  // LOOP over each line of the block
  for (const l of body) {
    // DECLARE head: a part's heading at the start of the line (WHAT:, SOURCES:, STEPS:, NAMES:)
    const head = l.match(/^(WHAT|SOURCES|STEPS|NAMES):\s*(.*)$/);
    // IF this line starts a part
    if (head) {
      // SET part to that part
      part = head[1];
      // IF it is WHAT, the rest of the line is its start
      if (part === 'WHAT') {
        // SET plan.what
        plan.what = head[2];
      }
      // SKIP to the next line
      continue;
    }
    // IF the line is in WHAT, it continues the sentence
    if (part === 'WHAT') {
      // SET plan.what: add the line
      plan.what = `${plan.what} ${l.trim()}`.trim();
    } else if (part === 'SOURCES' && /^\s*\[S\d+\]/.test(l)) { // IF the line is a source, like [S2] …
      // ADD the source's tag, e.g. S2
      plan.sources.push(l.match(/\[(S\d+)\]/)[1]);
    } else if (part === 'STEPS' && /^\s*\d+\.\s/.test(l)) { // IF the line is a numbered step
      // ADD the step: its number and its title (the words before the first colon)
      plan.steps.push({ n: +l.match(/^\s*(\d+)\./)[1], title: l.replace(/^\s*\d+\.\s*/, '').split(':')[0].trim() });
    } else if (part === 'NAMES' && /^\s{2,}[\w$]/.test(l)) { // IF the line names something
      // ADD the name (the first word of the line)
      plan.names.push(l.trim().split(/\s+/)[0]);
    }
  }
  // RETURN the plan
  return plan;
}

// ── STEP 4: Checking the lines ──
// FUNCTION checkPlainSteps(text) → a list of { line, message }; empty when the file follows every rule
export function checkPlainSteps(text) {
  // DECLARE problems: what is wrong
  const problems = [];
  // DECLARE plan: the PLAN block
  const plan = readPlan(text);
  // IF there's no plan, nothing else can be checked
  if (!plan) {
    // RETURN that one problem
    return [{ line: 1, message: 'no /* PLAN … */ block at the top' }];
  }
  // LOOP over each part the plan must have
  for (const [part, ok] of [['WHAT', plan.what], ['SOURCES', plan.sources.length], ['STEPS', plan.steps.length], ['NAMES', plan.names.length]]) {
    // IF the part is missing or empty
    if (!ok) {
      // ADD a problem
      problems.push({ line: 1, message: `the plan has no ${part}` });
    }
  }
  // DECLARE lines: the file, read
  const lines = readLines(text);
  // DECLARE nextStep: which plan step the next header must be (its position in plan.steps)
  let nextStep = 0;
  // DECLARE verbAbove: the verb of the English line directly above the code, or null
  let verbAbove = null;
  // DECLARE textAbove: that English line's words
  let textAbove = '';
  // DECLARE prevCode: the code of the last line that had code
  let prevCode = '';
  // LOOP over each line after the plan, by number n (counting from 1)
  for (let n = plan.endLine + 1; n <= lines.length; n++) {
    // DECLARE L: the line
    const L = lines[n - 1];
    // DECLARE code: its code, with spaces trimmed
    const code = L.code.trim();
    // DECLARE comment: its comment's words, without the // mark
    const comment = L.comment.replace(/^\/\/\s?/, '').trim();
    // DECLARE header: the step header on this line, if it is one
    const header = L.raw.match(STEP_HEADER);
    // IF it's a step header, it must be the next step of the plan, with the same title
    if (header) {
      // DECLARE want: the plan step expected here
      const want = plan.steps[nextStep];
      // IF there's no such step, or the number or title differ
      if (!want || +header[1] !== want.n || header[2].toLowerCase() !== want.title.toLowerCase()) {
        // ADD a problem
        problems.push({ line: n, message: want ? `expected "// ── STEP ${want.n}: ${want.title} ──"` : `STEP ${header[1]} isn't in the plan` });
      }
      // SET nextStep: one further on
      nextStep++;
      // SET verbAbove: a header is not an English line for code
      verbAbove = null;
      // SKIP to the next line
      continue;
    }
    // IF the line is only a comment, it may be the English line for the code below
    if (!code) {
      // DECLARE verb: the comment's first word, when it is one of the verbs
      const verb = comment.match(/^([A-Z]+)\b/)?.[1];
      // IF it is a verb, remember it
      if (verb && VERBS[verb]) {
        // SET verbAbove to it
        verbAbove = verb;
        // SET textAbove to its words
        textAbove = comment;
      } else if (!comment && !L.startsInText) { // IF the line is blank
        // SET verbAbove: a blank line breaks the link between an English line and the code
        verbAbove = null;
      }
      // SKIP to the next line
      continue;
    }
    // DECLARE stmt: the line's code without closing brackets in front (so "} else {" reads as "else {")
    const stmt = code.replace(/^[\s)}\]]+[;,]?\s*/, '');
    // DECLARE continues: the line carries on a statement from the line before (an open (, an operator, or a string)
    const continues = L.inside === 'paren' || L.inside === 'template' || L.startsInText || /([-+*/%=:?&|,(]|=>)$/.test(prevCode) && L.inside !== 'literal' && L.inside !== 'block' || /^[-+*/%?:.&|]/.test(stmt) && !/^\.\.\./.test(stmt) || L.inside === 'literal' && /([-+*/%=:?&|(]|=>)$/.test(prevCode);
    // SET prevCode: this line, for the next one
    prevCode = code;
    // IF the line is only closing brackets, or carries on a statement, it needs no English line of its own
    if (!stmt || stmt === ';' || continues) {
      // SKIP to the next line
      continue;
    }
    // IF the code comes before the first step header
    if (nextStep === 0) {
      // ADD a problem
      problems.push({ line: n, message: 'code before the first "// ── STEP 1: … ──" header' });
    }
    // IF the line starts with } else / } catch / } finally, its English line is the comment at its end
    if (/^\}\s*(else|catch|finally)\b/.test(code)) {
      // SET verbAbove: the end-of-line comment's verb, if it has one
      verbAbove = comment.match(/^([A-Z]+)\b/)?.[1] ?? null;
      // SET textAbove: its words
      textAbove = comment;
    }
    // IF there's no English line directly above
    if (!verbAbove || !VERBS[verbAbove]) {
      // ADD a problem
      problems.push({ line: n, message: `no English line above: write "// VERB …" (${Object.keys(VERBS).join(', ')})` });
    } else if (!VERBS[verbAbove].test(stmt) && !(L.inside === 'literal' && verbAbove === 'ITEM')) { // IF the verb doesn't match the code
      // ADD a problem: the verb doesn't match the code
      problems.push({ line: n, message: `"${verbAbove}" doesn't match this code: ${stmt.slice(0, 60)}` });
    } else if (L.inside !== 'literal' && verbAbove === 'ITEM') { // IF ITEM is used outside a list or object
      // ADD a problem: ITEM is only for entries of a list or object
      problems.push({ line: n, message: 'ITEM is only for an entry of a list or an object' });
    }
    // IF a file-level DECLARE or FUNCTION names something, it must be in the plan's NAMES
    if (L.inside === null && /^(DECLARE|FUNCTION)$/.test(verbAbove ?? '')) {
      // DECLARE name: the name being made
      const name = stmt.match(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:const|let|var|function)\s+([\w$]+)/)?.[1];
      // IF it has one and the plan doesn't list it
      if (name && !plan.names.includes(name)) {
        // ADD a problem
        problems.push({ line: n, message: `"${name}" isn't in the plan's NAMES` });
      }
      // IF it holds a number other than 0, 1 or 2, the English line must say where the number comes from
      if (verbAbove === 'DECLARE' && /(^|[^\w.$])(\d*\.\d+|[3-9]|\d{2,})/.test(stmt.replace(/['"`]/g, '')) && !/\[S\d+\]|\(chosen\b/.test(textAbove)) {
        // ADD a problem
        problems.push({ line: n, message: `say where ${name ?? 'this'}'s number comes from: a source like [S1], or "(chosen: why)"` });
      }
    }
    // LOOP over each source the English line cites
    for (const s of textAbove.match(/\[S\d+\]/g) ?? []) {
      // IF the plan doesn't list it
      if (!plan.sources.includes(s.slice(1, -1))) {
        // ADD a problem
        problems.push({ line: n, message: `${s} isn't in the plan's SOURCES` });
      }
    }
    // IF the line holds more than one statement (two ; outside brackets), split it
    if ((flat(stmt).match(/;(?!\s*$)/g) ?? []).length) {
      // ADD a problem
      problems.push({ line: n, message: 'one statement per line' });
    }
    // IF an if, for or while has its body on the same line, split it
    if (/^(if|for|while|else\s+if)\s*\(/.test(stmt) && !/\)\s*\{$/.test(flat(stmt))) {
      // ADD a problem
      problems.push({ line: n, message: 'put the body of if/for/while on its own lines, inside { }' });
    }
    // SET verbAbove: used up by this line
    verbAbove = null;
  }
  // IF some plan steps never got a header
  if (nextStep < plan.steps.length) {
    // ADD a problem
    problems.push({ line: lines.length, message: `no header for STEP ${plan.steps[nextStep].n}: ${plan.steps[nextStep].title}` });
  }
  // RETURN the problems
  return problems;
}

// ── STEP 5: Running it from a terminal ──
// IF this file was run directly (node tools/plainSteps.mjs file.js …)
if (import.meta.url === `file://${process.argv[1]}`) {
  // DECLARE fs: Node's file reading
  const fs = await import('node:fs');
  // DECLARE failed: how many files have problems
  let failed = 0;
  // LOOP over each file named on the command line
  for (const f of process.argv.slice(2)) {
    // DECLARE problems: that file's problems
    const problems = checkPlainSteps(fs.readFileSync(f, 'utf8'));
    // CALL console.log: print the file's result
    console.log(problems.length ? `✗ ${f}: ${problems.length} problem${problems.length === 1 ? '' : 's'}` : `✓ ${f}`);
    // LOOP over each problem
    for (const p of problems) {
      // CALL console.log: print it with its line number
      console.log(`  line ${p.line}: ${p.message}`);
    }
    // IF it had any, count the file
    if (problems.length) {
      // SET failed: one more
      failed++;
    }
  }
  // SET process.exitCode: 1 when any file failed, so a test or script can tell
  process.exitCode = failed ? 1 : 0;
}
