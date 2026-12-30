import { copyFileSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const dist = join(process.cwd(), 'dist');
const boot = readFileSync(join(process.cwd(), 'scripts/static-boot.js'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s+/gm, '')
  .replace(/\n+/g, '');
const skip = new Set(['index.html', 'en.html', 'spa.html', '_sitemap.html']);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === '(tabs)') continue;
      walk(full, files);
    } else if (name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

function extractScripts(html) {
  const scripts = [];
  const pattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = pattern.exec(html))) {
    const src = /src="([^"]+)"/.exec(match[1]);
    scripts.push(src ? { src: src[1] } : { text: match[2] });
  }
  return scripts;
}

function stripRuntime(html) {
  return html
    .replace(/<link rel="preload" href="\/_expo\/[^"]+" as="script"\s*\/?>/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
}

function inject(html, scripts) {
  const config = {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    supabaseAnon: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
    scripts,
  };
  const payload = JSON.stringify(config).replace(/</g, '\\u003c');
  const injection = `<style>html,body,#root{height:auto!important;min-height:100%;overflow:auto!important}</style><script type="application/json" id="aa-boot-config">${payload}</script><script>${boot}</script>`;
  if (html.includes('</body>')) return html.replace('</body>', `${injection}</body>`);
  return `${html}${injection}`;
}

function makeStatic(file) {
  const original = readFileSync(file, 'utf8');
  if (!original.includes('__EXPO_ROUTER_HYDRATE__') && !original.includes('/_expo/static/js/')) return;
  const scripts = extractScripts(original);
  writeFileSync(file, inject(stripRuntime(original), scripts));
}

for (const file of walk(dist)) {
  const rel = relative(dist, file).replace(/\\/g, '/');
  if (skip.has(rel) || rel.startsWith('app/')) continue;
  const original = readFileSync(file, 'utf8');
  if (original.includes('__EXPO_ROUTER_HYDRATE__')) {
    const target = join(dist, 'app', rel);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(file, target);
  }
  makeStatic(file);
}

const vehicleTemplate = join(dist, 'vehicle', '[id].html');
try {
  const original = readFileSync(vehicleTemplate, 'utf8');
  const guest = original
    .replace('Se încarcă…', 'Autentifică-te ca să vezi detaliile vehiculului.')
    .replace('Loading…', 'Sign in to see the vehicle details.');
  writeFileSync(join(dist, 'vehicle.html'), inject(stripRuntime(guest), extractScripts(original)));
} catch {
  // Expo export always writes the vehicle template; skip if a local dist is incomplete.
}

console.log('Wrote static public pages without the Expo runtime');
