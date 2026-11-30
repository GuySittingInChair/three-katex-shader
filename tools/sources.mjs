// Where the ideas come from: matches every sketch against the subject map (tools/sources/concepts.mjs) and the
// list of well-known code snippets (tools/sources/snippets.mjs), checks every link, and writes
//
//   docs/wiki/_sources.md              the public page: where to learn each idea, which snippets came from whom,
//                                      which ideas are one step from what the site already has
//   tools/sources/out/concept-map.json the same as data (brain graph's Subjects view reads it)
//   tools/sources/out/report.md        the private to-do list: missing credit lines, dead links (not committed)
//
//   node tools/sources.mjs             links are re-checked after 30 days (cache: tools/sources/out/links.json)
//   node tools/sources.mjs --recheck   check every link now
//   node tools/sources.mjs --offline   no network: links already known stay, new ones are listed as unchecked
//
// see docs/wiki/_sources.md
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIELDS } from './sources/concepts.mjs';
import { SNIPPETS, NAMED } from './sources/snippets.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tools/sources/out');
const args = new Set(process.argv.slice(2));
const today = new Date().toISOString().slice(0, 10);

// ---- the subject map: flatten and check it -------------------------------------------------------------------
const CONCEPTS = FIELDS.flatMap((f) => f.concepts.map((c) => ({ ...c, field: f.id })));
const byId = new Map(CONCEPTS.map((c) => [c.id, c]));
for (const c of CONCEPTS) {
	if (byId.get(c.id) !== c && CONCEPTS.filter((x) => x.id === c.id).length > 1) throw new Error(`idea "${c.id}" is listed twice`);
	for (const n of c.needs) if (!byId.has(n)) throw new Error(`idea "${c.id}" needs "${n}", which isn't on the map`);
}
for (const s of SNIPPETS) if (s.concept && !byId.has(s.concept)) throw new Error(`snippet "${s.id}" points at unknown idea "${s.concept}"`);

// The wiki's own concept pages, as ideas: a walkthrough that links one shows the sketch uses that idea.
const WIKI_PAGE_IDEA = {
	'noise.md': 'noise', 'voronoi.md': 'voronoi', 'shaders.md': 'shaders', 'glsl-basics.md': 'shaders', 'randomness.md': 'randomness',
	'cosine-palette.md': 'colour', 'colour-scales.md': 'colour', 'rgb.md': 'colour', 'sine-and-cosine.md': 'trig', 'instancing.md': 'meshes',
	'mesh-geometry-material.md': 'meshes', 'textures.md': 'meshes', 'lights.md': 'lighting', 'spatial-hash.md': 'spatialIndex',
	'adaptive-landscape.md': 'evolution', 'galaxy-motions.md': 'galaxies', 'parallax-and-distance.md': 'distanceLadder',
	'infinity.md': 'infinity', 'neural-networks.md': 'neural', 'permutations.md': 'permutations', 'rational-numbers.md': 'contfrac',
	'ocean-waves.md': 'oceanWaves', 'agent-based-models.md': 'agents',
	'clustering.md': 'clustering', 'voting-systems.md': 'voting', 'boolean-logic.md': 'boolean', 'supply-and-demand.md': 'markets',
	'reinforcement-learning.md': 'reinforcement', 'climate-energy-balance.md': 'climate', 'groups.md': 'groups', 'sampling-and-aliasing.md': 'sampling',
};
const ideaWikiPage = {};
for (const [page, id] of Object.entries(WIKI_PAGE_IDEA)) (ideaWikiPage[id] ??= []).push(page);

// ---- reading a sketch file ----------------------------------------------------------------------------------
const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'").toLowerCase();
function stripComments(code) {
	// remove /* */ and // comments, but not "//" inside strings like 'https://…'
	return code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
}
function comments(code) {
	const out = [];
	for (const m of code.matchAll(/\/\*([\s\S]*?)\*\//g)) out.push(...m[1].split('\n'));
	for (const m of code.matchAll(/(?:^|[^:'"`\\])\/\/([^\n]*)/g)) out.push(m[1]);
	return out.map((l) => l.replace(/^\s*\*?\s?/, '').trim()).filter((l) => l && !/see docs\/wiki\//.test(l));
}
// the string literals inside the value of a top-level key (`  key: …` up to the next `  other:` line)
function keyStrings(src, key) {
	const m = src.match(new RegExp(`\\n\\s{2}${key}\\s*:([\\s\\S]*?)(?=\\n\\s{2}[A-Za-z_]+\\s*:|\\n};?\\s*$|\\n\\s{0,1}\\S)`));
	if (!m) return '';
	return [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map((x) => (x[1] ?? x[2] ?? x[3]).replace(/\\\\/g, '\\')).join(' ');
}
function readSketch(file) {
	const src = readFileSync(file, 'utf8');
	const exp = src.slice(src.lastIndexOf('export default'));
	const id = basename(file, '.js');
	const tags = (exp.match(/\n\s{2}tags\s*:\s*\[([^\]]*)\]/)?.[1] ?? '').match(/'[^']*'|"[^"]*"/g)?.map((t) => t.slice(1, -1)) ?? [];
	const imports = [...src.matchAll(/from\s+'(\.\.\/(?:lib|core)\/[\w./-]+)'/g)].map((m) => resolve(dirname(file), m[1]));
	return {
		id, file, src, imports, tags,
		name: keyStrings(exp, 'name') || id,
		description: keyStrings(exp, 'description'),
		latex: keyStrings(exp, 'latex'),
		comments: comments(src),
		code: stripComments(src),
	};
}

// ---- matching ideas -----------------------------------------------------------------------------------------
// "reaction diffusion" also matches "reaction-diffusion" and "reactiondiffusion"; whole words only
const sigRegex = new Map();
const rx = (sig) => {
	if (!sigRegex.has(sig)) {
		const body = fold(sig).split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\-_]*');
		sigRegex.set(sig, new RegExp(`(?<![a-z0-9])${body}(?![a-z0-9])`, 'i'));
	}
	return sigRegex.get(sig);
};
function matchIdeas(sk, walkLinks) {
	const found = new Map();   // idea id → evidence[]
	const add = (id, ev) => { if (!found.has(id)) found.set(id, []); found.get(id).push(ev); };
	const meta = [['name', sk.name], ['tags', sk.tags.join(' ; ')], ['description', sk.description], ['equation', sk.latex]].map(([w, t]) => [w, fold(t)]);
	const notes = fold(sk.comments.join('\n'));
	for (const c of CONCEPTS) {
		for (const s of c.sig) {
			const r = rx(s);
			const hit = meta.find(([, t]) => r.test(t));
			if (hit) add(c.id, { where: hit[0], signal: s });
		}
		// comments: an idea needs two different signals there, so one passing word ("random", "colour") isn't enough
		if (!found.has(c.id)) {
			const sigs = c.sig.filter((s) => rx(s).test(notes));
			if (sigs.length >= 2) sigs.slice(0, 3).forEach((s) => add(c.id, { where: 'comments', signal: s }));
		}
	}
	for (const page of walkLinks) if (WIKI_PAGE_IDEA[page]) add(WIKI_PAGE_IDEA[page], { where: 'walkthrough', signal: page });
	return found;
}
function matchSnippets(code) {
	return SNIPPETS.filter((s) => s.find.every((f) => new RegExp(f, s.flags ?? '').test(code))).map((s) => s.id);
}
const CREDIT = /(adapted from|based on|inspired by|ported? (from|of)|credit|original(ly)? by|\bafter [A-Z][a-z]+|\bby [A-Z@][\w-]+|https?:\/\/)/;

// ---- run over every sketch ----------------------------------------------------------------------------------
const files = readdirSync(join(ROOT, 'src/sketches')).filter((f) => f.endsWith('.js')).sort();
const libSnips = new Map();   // shared module → snippets found in it
const sketches = files.map((f) => {
	const sk = readSketch(join(ROOT, 'src/sketches', f));
	const walk = join(ROOT, 'docs/wiki/sketches', `${sk.id}.md`);
	const walkLinks = existsSync(walk) ? [...readFileSync(walk, 'utf8').matchAll(/\]\((?:\.\.\/)?([\w-]+\.md)\)/g)].map((m) => m[1]) : [];
	const ideas = matchIdeas(sk, walkLinks);
	const snippets = matchSnippets(sk.code);
	for (const id of snippets) { const s = SNIPPETS.find((x) => x.id === id); if (s.concept) (ideas.get(s.concept) ?? ideas.set(s.concept, []).get(s.concept)).push({ where: 'code', signal: s.name }); }
	const shared = [];
	for (const imp of sk.imports) {
		const p = existsSync(imp) ? imp : `${imp}.js`;
		if (!existsSync(p)) continue;
		const rel = p.slice(ROOT.length + 1);
		if (!libSnips.has(rel)) libSnips.set(rel, matchSnippets(stripComments(readFileSync(p, 'utf8'))));
		if (libSnips.get(rel).length) shared.push(rel);
	}
	const credits = sk.comments.filter((l) => CREDIT.test(l)).slice(0, 6);
	const named = NAMED.filter((n) => n.match.test(`${sk.id} ${sk.name} ${sk.tags.join(' ')}`)).map((n) => ({ who: n.who, credited: credits.length > 0, note: n.note }));
	return { id: sk.id, name: sk.name, tags: sk.tags, walkthrough: existsSync(walk), ideas: Object.fromEntries(ideas), snippets, shared, credits, named };
});

// ---- coverage: which ideas the site has, which are next, which subjects are thin -----------------------------
// how clearly a sketch is about an idea: its name or tags say so (3), its description, equation, code or walkthrough (2), comments only (1)
const WEIGHT = { name: 3, tags: 3, description: 2, equation: 2, code: 2, walkthrough: 2, comments: 1 };
const users = new Map(CONCEPTS.map((c) => [c.id, []]));
for (const s of sketches) for (const [id, ev] of Object.entries(s.ideas)) users.get(id).push([s.id, Math.max(...ev.map((e) => WEIGHT[e.where] ?? 1)) + Math.min(ev.length, 4) / 10]);
for (const [id, list] of users) users.set(id, list.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([x]) => x));
const covered = (id) => users.get(id).length > 0;
const ideas = CONCEPTS.map((c) => {
	const missingNeeds = c.needs.filter((n) => !covered(n));
	const status = covered(c.id) ? 'covered' : missingNeeds.length ? 'later' : 'next';
	return { id: c.id, name: c.name, field: c.field, level: c.lvl, needs: c.needs, status, missingNeeds, sketches: users.get(c.id), wikiPages: ideaWikiPage[c.id] ?? [], wp: c.wp, links: c.links ?? [] };
});
const neededBy = new Map(CONCEPTS.map((c) => [c.id, []]));
for (const c of CONCEPTS) for (const n of c.needs) neededBy.get(n).push(c.id);

// ---- link checking ------------------------------------------------------------------------------------------
mkdirSync(OUT, { recursive: true });
const cacheFile = join(OUT, 'links.json');
const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {};
const fresh = (k) => cache[k] && !args.has('--recheck') && Date.now() - Date.parse(cache[k].checked) < 30 * 864e5;
const UA = { 'user-agent': 'aiship-sources-check/1.0 (link checker)' };
async function checkUrl(url) {
	if (fresh(url)) return cache[url];
	if (args.has('--offline')) return cache[url] ?? { status: 'unchecked' };
	let r = { status: 'dead', checked: new Date().toISOString() };
	try {
		const res = await fetch(url, { redirect: 'follow', headers: UA, signal: AbortSignal.timeout(20000) });
		r.code = res.status;
		res.body?.cancel?.();
		if (res.status === 429) return { status: 'unchecked', code: 429 };   // rate-limited: not dead, try again next run (not cached)
		r.status = res.ok ? 'ok' : [401, 403].includes(res.status) ? 'blocked' : 'dead';   // blocked = the site refuses scripts; open it by hand
	} catch (e) { r.error = String(e.cause?.code ?? e.message).slice(0, 80); }
	return (cache[url] = r);
}
// Wikipedia: the batch API, 20 titles a request, one request at a time (their rules for scripts)
async function checkWikiAll(titles) {
	const todo = [...new Set(titles)].filter((t) => !fresh(`wp:${t}`));
	if (args.has('--offline')) return;
	for (let i = 0; i < todo.length; i += 20) {
		const batch = todo.slice(i, i + 20);
		const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', prop: 'info|extracts|pageprops', inprop: 'url', exintro: '1', explaintext: '1', exsentences: '1', exlimit: '20', ppprop: 'disambiguation', titles: batch.join('|') });
		let j;
		try {
			const res = await fetch(`https://en.wikipedia.org/w/api.php?${q}`, { headers: UA, signal: AbortSignal.timeout(30000) });
			if (!res.ok) { console.warn(`Wikipedia answered ${res.status}; those titles stay unchecked`); continue; }
			j = await res.json();
		} catch (e) { console.warn(`Wikipedia: ${e.message}`); continue; }
		// follow normalisations and redirects back to the title we asked for
		const alias = new Map();
		for (const n of [...(j.query.normalized ?? []), ...(j.query.redirects ?? [])]) alias.set(n.from, n.to);
		const final = (t) => { let x = t; for (let k = 0; k < 4 && alias.has(x); k++) x = alias.get(x); return x; };
		const pages = new Map((j.query.pages ?? []).map((p) => [p.title, p]));
		for (const t of batch) {
			const p = pages.get(final(t));
			const r = { checked: new Date().toISOString() };
			if (!p || p.missing || p.invalid) r.status = 'dead';
			else if (p.pageprops && 'disambiguation' in p.pageprops) r.status = 'ambiguous';
			else Object.assign(r, { status: 'ok', url: p.fullurl, title: p.title, summary: String(p.extract ?? '').slice(0, 240) });
			cache[`wp:${t}`] = r;
		}
		await new Promise((ok) => setTimeout(ok, 500));
	}
}
const wikiResult = (t) => cache[`wp:${t}`] ?? { status: 'unchecked' };
await checkWikiAll(ideas.map((c) => c.wp));
for (const c of ideas) c.wpCheck = wikiResult(c.wp);
// other links: one host at a time, hosts side by side, so no site sees a burst
const urlJobs = [...ideas.flatMap((c) => c.links.map((l) => [l[1], (r) => (l[2] = r)])), ...SNIPPETS.map((s) => [s.url, (r) => (s.check = r)])];
const byHost = new Map();
for (const [u, set] of urlJobs) { const h = new URL(u).host; (byHost.get(h) ?? byHost.set(h, []).get(h)).push([u, set]); }
await Promise.all([...byHost.values()].map(async (list) => { for (const [u, set] of list) { const before = fresh(u); set(await checkUrl(u)); if (!before && !args.has('--offline')) await new Promise((ok) => setTimeout(ok, 400)); } }));
writeFileSync(cacheFile, JSON.stringify(cache, null, '\t'));

const usable = (r) => r && (r.status === 'ok' || r.status === 'blocked' || r.status === 'unchecked');
for (const c of ideas) {
	c.learn = [
		...(c.wpCheck?.status === 'ok' ? [{ title: `Wikipedia: ${c.wpCheck.title}`, url: c.wpCheck.url, summary: c.wpCheck.summary }] : []),
		...c.links.filter((l) => usable(l[2])).map((l) => ({ title: l[0], url: l[1] })),
	];
}
const dead = [
	...ideas.filter((c) => c.wpCheck && c.wpCheck.status !== 'ok' && c.wpCheck.status !== 'unchecked').map((c) => `Wikipedia "${c.wp}" for ${c.name}: ${c.wpCheck.status}${c.wpCheck.code ? ` (${c.wpCheck.code})` : ''}${c.wpCheck.error ? ` (${c.wpCheck.error})` : ''}`),
	...ideas.flatMap((c) => c.links.filter((l) => !usable(l[2])).map((l) => `${l[1]} (${l[0]}, for ${c.name}): ${l[2]?.code ?? l[2]?.error ?? 'dead'}`)),
	...SNIPPETS.filter((s) => !usable(s.check)).map((s) => `${s.url} (snippet ${s.name}): ${s.check?.code ?? s.check?.error ?? 'dead'}`),
];
const blocked = [...ideas.flatMap((c) => c.links.filter((l) => l[2]?.status === 'blocked').map((l) => l[1])), ...SNIPPETS.filter((s) => s.check?.status === 'blocked').map((s) => s.url)];

// ---- the data file --------------------------------------------------------------------------------------------
const fields = FIELDS.map((f) => {
	const list = ideas.filter((c) => c.field === f.id);
	const n = list.filter((c) => c.status === 'covered').length;
	return { id: f.id, name: f.name, ideas: list.map((c) => c.id), covered: n, total: list.length, coverage: n / list.length };
});
const snippetUse = SNIPPETS.map((s) => ({
	id: s.id, name: s.name, kind: s.kind, concept: s.concept, origin: s.origin, url: s.url, licence: s.licence, link: s.check?.status ?? 'unchecked',
	sketches: sketches.filter((k) => k.snippets.includes(s.id)).map((k) => k.id),
	shared: [...libSnips].filter(([, ids]) => ids.includes(s.id)).map(([f]) => ({ file: f, usedBy: sketches.filter((k) => k.shared.includes(f)).length })),
}));
const map = {
	generated: today, site: 'https://aiship.lol',
	levels: { school: 'school', intro: 'first-year university', mid: 'second or third year', upper: 'final-year undergraduate', grad: 'graduate' },
	fields,
	ideas: ideas.map(({ wpCheck, links, wp, ...c }) => ({ ...c, neededBy: neededBy.get(c.id) })),
	sketches,
	snippets: snippetUse,
	links: { dead, blocked },
};
writeFileSync(join(OUT, 'concept-map.json'), JSON.stringify(map, null, '\t'));

// ---- the public wiki page ---------------------------------------------------------------------------------------
const nameOf = (id) => byId.get(id).name;
const lvlText = map.levels;
const sk = (id) => `[${sketches.find((s) => s.id === id)?.name ?? id}](https://aiship.lol/s/${id})`;
const anchor = (t) => fold(t).replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-');
const LEVEL_ORDER = ['school', 'intro', 'mid', 'upper', 'grad'];
// easiest first; among equals, the ones resting on the most sketches
const next = ideas.filter((c) => c.status === 'next').sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level)
	|| b.needs.reduce((s, n) => s + users.get(n).length, 0) - a.needs.reduce((s, n) => s + users.get(n).length, 0));
const thin = fields.filter((f) => f.coverage < 0.34).sort((a, b) => a.coverage - b.coverage);
let md = `---
summary: Where the ideas behind the sketches are taught, which well-known pieces of code they reuse and who made them, and which ideas are one step away from what the site already has.
added: ${existsSync(join(ROOT, 'docs/wiki/_sources.md')) ? (readFileSync(join(ROOT, 'docs/wiki/_sources.md'), 'utf8').match(/^added: (.+)$/m)?.[1] ?? today) : today}
---

# Where the ideas come from

<!-- Generated by tools/sources.mjs from tools/sources/concepts.mjs and tools/sources/snippets.mjs. Edit those, then run: node tools/sources.mjs -->

**Picture it:** a library's card catalogue. Every sketch on aiship.lol is built from ideas that people worked
out long before this site, and that are taught somewhere: in a school maths lesson, a university course, a
textbook, or an article by the person who invented a trick. This page is the catalogue. For each idea it says
which subject it belongs to, roughly when people usually meet it, which sketches use it, and where to learn it
properly.

It also lists the **well-known pieces of code** the sketches share. Programmers reuse a small number of famous
snippets (a quick way to make random numbers, a way to blend two shapes smoothly). Each one has a person or
paper behind it, and this page credits them.

Two words used below:
- An **idea** is one thing you could learn, like "Voronoi diagrams" or "Fourier series".
- An idea **needs** another when you should meet that one first, the way you learn to add before you multiply.
  The links are a judgement, taken from the usual order of textbooks and courses.

The levels are rough: **school**, **first-year university**, **second or third year**, **final-year
undergraduate**, **graduate**. They say where an idea is usually first taught, not how hard a sketch is.

## The subjects at a glance

| Subject | Ideas the site uses | Ideas on the map |
|---|---|---|
${fields.map((f) => `| [${f.name}](#${anchor(f.name)}) | ${f.covered} | ${f.total} |`).join('\n')}

${CONCEPTS.length} ideas in ${FIELDS.length} subjects; the sketches use ${ideas.filter((c) => c.status === 'covered').length} of them.

## Ideas one step away

These ideas aren't in any sketch yet, but everything they need already is, so each would be a natural next
sketch building on ones that exist.

${next.map((c) => `- **${c.name}** (${byId.get(c.id) && FIELDS.find((f) => f.id === c.field).name}, ${lvlText[c.level]}).${c.needs.length ? ` Builds on ${c.needs.map((n) => `${nameOf(n).toLowerCase()} (${users.get(n).slice(0, 2).map(sk).join(', ')})`).join('; ')}.` : ''}${c.learn[0] ? ` Learn it: [${c.learn[0].title}](${c.learn[0].url}).` : ''}`).join('\n')}

## Subjects the site barely touches

${thin.length ? thin.map((f) => `- **${f.name}**: ${f.covered} of ${f.total} ideas. Missing: ${ideas.filter((c) => c.field === f.id && c.status !== 'covered').map((c) => c.name.toLowerCase()).join(', ')}.`).join('\n') : 'None: every subject has at least a third of its ideas in some sketch.'}

## Well-known code in the sketches

| Snippet | Where it comes from | Sketches using it |
|---|---|---|
${snippetUse.filter((s) => s.sketches.length || s.shared.length).map((s) => `| ${s.name.replace(/\|/g, '\\|')} | ${s.origin.replace(/\|/g, '\\|')} [Source](${s.url}). ${s.kind === 'code' ? s.licence : ''} | ${[s.sketches.length ? `${s.sketches.length}: ${s.sketches.slice(0, 6).map(sk).join(', ')}${s.sketches.length > 6 ? '…' : ''}` : '', ...s.shared.map((x) => `shared code \`${x.file}\` (used by ${x.usedBy})`)].filter(Boolean).join('; ')} |`).join('\n')}

## Every idea, by subject

`;
for (const f of fields) {
	md += `### ${f.name}\n\n`;
	for (const id of f.ideas) {
		const c = ideas.find((x) => x.id === id);
		const mark = c.status === 'covered' ? '' : c.status === 'next' ? ' *(not on the site yet: one step away)*' : ' *(not on the site yet)*';
		md += `- **${c.name}**, ${lvlText[c.level]}${mark}.`;
		if (c.needs.length) md += ` Needs: ${c.needs.map((n) => nameOf(n).toLowerCase()).join(', ')}.`;
		if (c.sketches.length) md += ` In ${c.sketches.length} sketch${c.sketches.length === 1 ? '' : 'es'}: ${c.sketches.slice(0, 5).map(sk).join(', ')}${c.sketches.length > 5 ? '…' : ''}.`;
		if (c.wikiPages.length) md += ` On this wiki: ${c.wikiPages.map((p) => `[${p.replace(/\.md$/, '')}](${p})`).join(', ')}.`;
		if (c.learn.length) md += ` Learn it: ${c.learn.map((l) => `[${l.title}](${l.url})`).join(' · ')}.`;
		md += '\n';
	}
	md += '\n';
}
md += `## How this page is made

A script, \`tools/sources.mjs\`, reads every sketch's name, description, tags, on-screen equation and comments,
and looks for the words that go with each idea (for example "voronoi" or "cellular noise" for Voronoi
diagrams). It deliberately ignores the code's own names: words like "dot", "mix" and "length" are in almost
every shader and say nothing about the idea behind it. In comments an idea needs two different words, so a
passing mention isn't enough. Snippets are found by their fingerprints in the code (a famous constant such as
43758.5453, or a recognisable formula). Every link on this page was checked to load when the page was made.
`;
writeFileSync(join(ROOT, 'docs/wiki/_sources.md'), md);

// ---- the private to-do list ---------------------------------------------------------------------------------------
const uncredited = sketches.filter((s) => s.named.some((n) => !n.credited));
const groups = new Map();
for (const s of uncredited) for (const n of s.named.filter((x) => !x.credited)) (groups.get(n.who) ?? groups.set(n.who, { note: n.note, list: [] }).get(n.who)).list.push(s.id);
const codeSnips = snippetUse.filter((s) => s.kind === 'code' && (s.sketches.length || s.shared.length));
let rep = `# Sources report (${today}, private: not committed)

## Credit lines to add

${[...groups].map(([who, g]) => `### ${who} (${g.list.length} sketches without a credit line)\n\n${g.note}\n\n${g.list.map((x) => `- \`src/sketches/${x}.js\``).join('\n')}`).join('\n\n') || 'None.'}

## Someone's code, under a licence

${codeSnips.map((s) => `- **${s.name}**: ${s.licence} Found in ${[...s.sketches.map((x) => `\`${x}\``), ...s.shared.map((x) => `\`${x.file}\``)].join(', ')}. Source: ${s.url}`).join('\n') || 'None.'}

## Sketches with credit lines already

${sketches.filter((s) => s.credits.length).map((s) => `- \`${s.id}\`: ${s.credits.slice(0, 2).map((c) => `"${c.slice(0, 120)}"`).join('; ')}`).join('\n') || 'None.'}

## Links

${dead.length ? `Dead or wrong (left off the wiki page):\n${dead.map((d) => `- ${d}`).join('\n')}` : 'No dead links.'}
${blocked.length ? `\nThese sites refuse scripts, so they couldn't be checked; open them by hand once:\n${[...new Set(blocked)].map((u) => `- ${u}`).join('\n')}` : ''}

## Sketches no idea was found for

${sketches.filter((s) => !Object.keys(s.ideas).length).map((s) => `- \`${s.id}\` (${s.name})`).join('\n') || 'None.'}
`;
writeFileSync(join(OUT, 'report.md'), rep);

// ---- terminal summary -------------------------------------------------------------------------------------------
const pc = (x) => `${Math.round(x * 100)}%`.padStart(4);
console.log(`${sketches.length} sketches · ${CONCEPTS.length} ideas in ${FIELDS.length} subjects · ${ideas.filter((c) => c.status === 'covered').length} covered · ${next.length} one step away`);
for (const f of [...fields].sort((a, b) => b.coverage - a.coverage)) console.log(`  ${pc(f.coverage)}  ${f.name} (${f.covered}/${f.total})`);
console.log(`snippets found: ${snippetUse.filter((s) => s.sketches.length || s.shared.length).map((s) => `${s.id} ${s.sketches.length}${s.shared.length ? '+shared' : ''}`).join(', ')}`);
console.log(`sketches needing a credit line: ${uncredited.length} · links: ${dead.length} dead, ${new Set(blocked).size} blocked`);
console.log(`wrote docs/wiki/_sources.md, tools/sources/out/concept-map.json, tools/sources/out/report.md`);
