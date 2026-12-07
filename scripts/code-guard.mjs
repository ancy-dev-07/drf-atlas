// Guards the rule "never change an existing code example".
//
//   node scripts/code-guard.mjs snapshot [root]  -> writes scripts/code-baseline.json
//   node scripts/code-guard.mjs check [root]     -> fails if any baseline code block
//                                                   is missing or altered
//
// Every rendered <pre> block on every page is extracted (including excerpts
// pulled from the Django source), so this covers inline examples, API
// reference samples and source snippets alike. New code blocks are allowed;
// existing ones must survive character for character.
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [mode = 'check', rootArg] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const root = rootArg ? resolve(rootArg) : resolve(here, '..');
const baselineFile = resolve(here, 'code-baseline.json');

const decode = (s) => s
  .replace(/<span class="ln">\d+<\/span>/g, '')
  .replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/\n$/, '');

const server = await createServer({ root, configFile: resolve(root, 'vite.config.js'), server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const blocks = new Map(); // code -> first page it appears on
try {
  const { pages } = await server.ssrLoadModule('/src/content/index.js');
  for (const p of pages) {
    const html = renderToStaticMarkup(createElement(p.Body));
    for (const m of html.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)) {
      const code = decode(m[1]);
      if (code.trim() && !blocks.has(code)) blocks.set(code, p.slug);
    }
  }
} finally {
  await server.close();
}

if (mode === 'snapshot') {
  const out = [...blocks].map(([code, page]) => ({ page, code }));
  writeFileSync(baselineFile, JSON.stringify(out, null, 1) + '\n');
  console.log(`Saved ${out.length} code blocks to scripts/code-baseline.json`);
} else {
  const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'));
  const missing = baseline.filter((b) => !blocks.has(b.code));
  console.log(`Baseline: ${baseline.length} blocks · current: ${blocks.size} blocks`);
  if (missing.length) {
    for (const b of missing) console.error(`✗ changed or removed (was on ${b.page}):\n${b.code.split('\n').slice(0, 4).join('\n')}\n`);
    console.error(`${missing.length} original code block(s) are no longer present unchanged.`);
    process.exit(1);
  }
  console.log('✓ Every original code block is still present, unchanged.');
}
