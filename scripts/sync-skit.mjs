#!/usr/bin/env node
/* ============================================================
   sync-skit.mjs — automatisk "Mina projekt" från en mapp
   ------------------------------------------------------------
   Bevakar en källmapp (standard: C:\Users\Genc\Desktop\skit)
   och genererar js/skit-projects.js med ett projektkort per
   mapp. Korten renderas i #projects på GaGGos Projects-sidan.

   Användning:
     node scripts/sync-skit.mjs                 # synka en gång
     node scripts/sync-skit.mjs --watch         # bevaka löpande
     node scripts/sync-skit.mjs --source <dir>  # annan källmapp
     node scripts/sync-skit.mjs --no-deploy     # bara uppdatera filen

   Källa kan också sättas med SKIT_DIR (miljövariabel).

   Deploy (efter varje ändring), i prioritetsordning:
     1. NETLIFY_AUTH_TOKEN + NETLIFY_SITE_ID  → npx netlify-cli deploy --prod
     2. SITE_ROOT är ett git-repo med origin   → git add/commit/push
     3. annars                                 → bygg deploy-ZIP (SKIT_DEPLOY_ZIP)
   Stäng av med SKIT_DEPLOY=0 eller --no-deploy.
   ============================================================ */

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileP = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');

/* ---------- lokala hemligheter (.env.local / .env) ----------
   Läses automatiskt så att vilken AI/agent som helst kan deploya
   utan att klistra in värden manuellt. Redan satta miljövariabler
   vinner alltid. Filerna är gitignorerade. */
function loadEnvFile(file) {
  try {
    if (!fs.existsSync(file)) return;
    fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach(function (line) {
      var m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!m) return;
      var key = m[1];
      var val = m[2].replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = val;
    });
  } catch (e) { /* trasig env-fil ska aldrig stoppa synken */ }
}
[SITE_ROOT, process.cwd()].forEach(function (dir) {
  loadEnvFile(path.join(dir, '.env.local'));
  loadEnvFile(path.join(dir, '.env'));
});

// Snabbkoll utan att avslöja hemligheterna: node scripts/sync-skit.mjs --show-env
if (process.argv.includes('--show-env')) {
  var tok = process.env.NETLIFY_AUTH_TOKEN;
  console.log('[sync-skit] NETLIFY_AUTH_TOKEN:', tok ? 'satt (' + tok.slice(0, 4) + '…)' : 'saknas');
  console.log('[sync-skit] NETLIFY_SITE_ID:', process.env.NETLIFY_SITE_ID || 'saknas');
  process.exit(0);
}
const OUT_FILE = path.join(SITE_ROOT, 'js', 'skit-projects.js');
const ZIP_JS = path.join(SITE_ROOT, 'js', 'zip.js');

const DEFAULT_SOURCE =
  process.env.SKIT_DIR ||
  (process.platform === 'win32'
    ? 'C:\\Users\\Genc\\Desktop\\skit'
    : path.join(process.env.HOME || '', 'Desktop', 'skit'));

/* Mappar som aldrig ska bli projektkort. */
const SKIP_DIRS = new Set([
  '.git', '.svn', '.hg', 'node_modules', '__pycache__', '.cache',
  '$RECYCLE.BIN', 'System Volume Information', 'zip_tmp', '.Trash',
  '.idea', '.vscode', '.vs', 'bin', 'obj', 'dist', 'build', '.next',
  '.DS_Store', 'Thumbs.db', 'skit-trash'
]);

const MAX_README_BYTES = 256 * 1024;
const DESC_MAX = 200;
const TAG_MAX = 5;

/* ---------------- argument ---------------- */
const argv = process.argv.slice(2);
function argValue(name, fallback) {
  const i = argv.indexOf(name);
  if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--')) return argv[i + 1];
  const eq = argv.find(a => a.startsWith(name + '='));
  if (eq) return eq.slice(name.length + 1);
  return fallback;
}
const SOURCE = path.resolve(argValue('--source', DEFAULT_SOURCE));
const WATCH = argv.includes('--watch');
const DEPLOY = !argv.includes('--no-deploy') && process.env.SKIT_DEPLOY !== '0';
// auto (standard) = Netlify först, sedan git, sist ZIP.
// Sätt SKIT_DEPLOY_TARGET=git|netlify|zip för att tvinga en metod.
const DEPLOY_TARGET = String(process.env.SKIT_DEPLOY_TARGET || 'auto').toLowerCase();
const DEPLOY_ZIP =
  process.env.SKIT_DEPLOY_ZIP ||
  path.join(process.env.TEMP || process.env.TMP || SITE_ROOT, 'gaggo-projects-deploy.zip');

/* ---------------- hjälp ---------------- */
function slugify(s) {
  return String(s)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'projekt';
}

async function pathExists(p) { try { await fsp.access(p); return true; } catch { return false; } }

async function readSmall(file, max = MAX_README_BYTES) {
  try {
    const st = await fsp.stat(file);
    if (!st.isFile() || st.size > max) return '';
    return await fsp.readFile(file, 'utf8');
  } catch { return ''; }
}

/* Plocka en kort beskrivning: package.json.description, annars
   README-rubrik + första stycket, annars null. */
async function findDescription(dir) {
  // package.json
  const pkgRaw = await readSmall(path.join(dir, 'package.json'));
  if (pkgRaw) {
    try {
      const pkg = JSON.parse(pkgRaw);
      if (pkg && typeof pkg.description === 'string' && pkg.description.trim())
        return clamp(pkg.description.trim());
    } catch { /* trasig package.json → ignorera */ }
  }
  // README-filer (vanliga namn + ändelser)
  let readme = null;
  try {
    const entries = await fsp.readdir(dir, { withFileTypes: true });
    const cand = entries
      .filter(e => e.isFile() && /^readme(\.(md|markdown|txt|rst))?$/i.test(e.name))
      .sort((a, b) => a.name.length - b.name.length);
    if (cand.length) readme = cand[0].name;
  } catch { /* */ }
  if (!readme) {
    // lokala projekt-dokument som fallback
    for (const name of ['BESKRIVNING.md', 'ABOUT.md', 'README']) {
      if (await pathExists(path.join(dir, name))) { readme = name; break; }
    }
  }
  if (readme) {
    const text = await readSmall(path.join(dir, readme));
    const stripped = stripMarkdown(text);
    if (stripped) return clamp(stripped);
  }
  return null;
}

function stripMarkdown(md) {
  if (!md) return '';
  let t = md.replace(/\r\n/g, '\n');
  // ta bort HTML-kommentarer
  t = t.replace(/<!--[\s\S]*?-->/g, '');
  const lines = t.split('\n');
  const out = [];
  let skippedTitle = false;
  for (let raw of lines) {
    let line = raw.trim();
    if (!line) { if (out.length) break; else continue; } // slut på första stycket
    if (/^#{1,6}\s/.test(line)) { // rubrik
      if (!out.length && !skippedTitle) { skippedTitle = true; continue; }
      if (!out.length) continue;
      break;
    }
    if (/^(```|~~~)/.test(line)) continue;               // kodstaket
    if (/^(\||\s*[-*+]\s|\d+\.\s|>\s)/.test(line)) {      // tabell/lista/citat
      if (out.length) break; else continue;
    }
    if (/^[-=*_]{3,}$/.test(line)) continue;             // avdelare
    // bild-länk-rader hoppar vi över om de ensamma
    if (/^!\[[^\]]*\]\([^)]*\)$/.test(line)) continue;
    // ta bort markdown-inline
    line = line
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')              // bilder
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')           // länkar
      .replace(/[`*_~]/g, '')                            // accenter
      .replace(/<[^>]+>/g, '')                           // html
      .trim();
    if (line) out.push(line);
    if (out.join(' ').length > DESC_MAX + 40) break;
  }
  return out.join(' ').replace(/\s+/g, ' ').trim();
}

function clamp(s, n = DESC_MAX) {
  s = s.replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
}

/* Upptäck enkla taggar utifrån innehållet i mappen. */
async function detectTags(dir, entries) {
  const names = new Set(entries.map(e => e.name.toLowerCase()));
  const has = (n) => names.has(n.toLowerCase());
  const hasExt = (ext) => entries.some(e => e.isFile() && e.name.toLowerCase().endsWith(ext));
  const tags = [];
  const add = (t) => { if (tags.length < TAG_MAX && !tags.includes(t)) tags.push(t); };

  if (has('package.json')) add('Node.js');
  if (has('package.json')) {
    try {
      const pkg = JSON.parse(await readSmall(path.join(dir, 'package.json')) || '{}');
      const deps = Object.assign({}, pkg.dependencies, pkg.devDependencies);
      if (deps && (deps.react || deps['react-dom'])) add('React');
      if (deps && deps.vue) add('Vue');
      if (deps && deps.svelte) add('Svelte');
      if (deps && (deps.next || deps['@sveltejs/kit'])) add('Web');
      if (deps && (deps.typescript || has('tsconfig.json'))) add('TypeScript');
      if (deps && (deps.electron)) add('Electron');
    } catch { /* */ }
  }
  if (has('pyproject.toml') || has('requirements.txt') || has('setup.py') || has('pipfile')) add('Python');
  if (hasExt('.py') && !tags.includes('Python')) add('Python');
  if (has('cargo.toml')) add('Rust');
  if (has('go.mod')) add('Go');
  if (hasExt('.sln') || hasExt('.csproj') || hasExt('.fsproj')) add('.NET');
  if (has('composer.json')) add('PHP');
  if (has('gemfile')) add('Ruby');
  if (hasExt('.apk') || has('androidmanifest.xml')) add('Android');
  if (has('pubspec.yaml')) add('Flutter');
  if (has('index.html') || hasExt('.html')) add('Web');
  if (has('.git') || entries.some(e => e.isDirectory() && e.name === '.git')) add('git');
  return tags;
}

/* git-origin (https/ssh) → publik https-länk, om möjligt. */
async function findGitOrigin(dir) {
  if (!(await pathExists(path.join(dir, '.git')))) return '';
  try {
    const { stdout } = await execFileP('git', ['-C', dir, 'remote', 'get-url', 'origin'], { timeout: 5000 });
    let url = stdout.trim();
    if (!url) return '';
    if (url.startsWith('git@')) {                 // git@github.com:user/repo.git
      url = url.replace(/^git@([^:]+):/, 'https://$1/');
    }
    url = url.replace(/^ssh:\/\/git@/, 'https://');
    url = url.replace(/\.git$/i, '').replace(/\/$/, '');
    return /^https?:\/\//i.test(url) ? url : '';
  } catch { return ''; }
}

/* ---------------- scanning ---------------- */
function shouldSkip(name) {
  if (name.startsWith('.')) return true;         // dolda mappar
  if (SKIP_DIRS.has(name)) return true;
  if (SKIP_DIRS.has(name.toLowerCase())) return true;
  return false;
}

async function readIgnoreList(sourceDir) {
  const extra = new Set();
  const raw = await readSmall(path.join(sourceDir, '.skitignore'), 64 * 1024);
  for (let line of raw.split(/\r?\n/)) {
    line = line.trim();
    if (!line || line.startsWith('#')) continue;
    extra.add(line.replace(/\/$/, ''));
  }
  return extra;
}

/* Senaste ändringstid i en mapp (rekursivt, hoppar över skräpmappar). */
async function newestMtime(dir, depth = 0, seen = { n: 0 }) {
  let newest = null;
  const consider = (m) => { if (m && (!newest || m > newest)) newest = m; };
  let selfStat; try { selfStat = await fsp.stat(dir); consider(selfStat.mtime); } catch { /* */ }
  if (depth > 6 || seen.n > 5000) return newest;
  let list; try { list = await fsp.readdir(dir, { withFileTypes: true }); } catch { return newest; }
  for (const e of list) {
    if (seen.n++ > 5000) break;
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      const m = await newestMtime(full, depth + 1, seen);
      consider(m);
    } else if (e.isFile()) {
      try { consider((await fsp.stat(full)).mtime); } catch { /* */ }
    }
  }
  return newest;
}

async function scanSource(sourceDir) {
  let entries;
  try {
    entries = await fsp.readdir(sourceDir, { withFileTypes: true });
  } catch (e) {
    console.warn(`[sync-skit] Kan inte läsa källmappen ${sourceDir}: ${e.message}`);
    return [];
  }
  const ignore = await readIgnoreList(sourceDir);
  const dirs = entries
    .filter(e => e.isDirectory())
    .filter(e => !shouldSkip(e.name))
    .filter(e => !ignore.has(e.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'sv'));

  const projects = [];
  for (const d of dirs) {
    const full = path.join(sourceDir, d.name);
    let inside = [];
    try { inside = await fsp.readdir(full, { withFileTypes: true }); } catch { /* */ }
    let mtime = null;
    try { mtime = await newestMtime(full); } catch { /* */ }
    const desc = (await findDescription(full)) || `Mapp i ${path.basename(sourceDir)}.`;
    const tags = await detectTags(full, inside);
    const githubHref = await findGitOrigin(full);
    let fileCount = 0;
    for (const e of inside) if (e.isFile()) fileCount++;
    projects.push({
      name: d.name,
      desc,
      tags,
      icon: '📁',
      accent: '#9bff5a',
      source: 'skit',
      folder: d.name,
      fileCount,
      updatedAt: mtime ? mtime.toISOString() : null,
      githubHref,
      href: ''
    });
  }
  return projects;
}

/* ---------------- generera js-fil ---------------- */
function renderJs(projects, sourceDir) {
  const header =
    '/* ============================================================\n' +
    '   AUTO-GENERERAD av scripts/sync-skit.mjs — ändra inte för hand!\n' +
    '   Källa: ' + sourceDir.replace(/\\/g, '/') + '\n' +
    '   Skapad: ' + new Date().toISOString() + '\n' +
    '   ' + projects.length + ' projektkort från mappar i källan.\n' +
    '   ============================================================ */\n';
  return header + 'window.SKIT_PROJECTS = ' + JSON.stringify(projects, null, 2) + ';\n';
}

let lastWrittenBody = null;
async function writeOut(projects, sourceDir) {
  const full = renderJs(projects, sourceDir);
  // Jämför kroppen (utan tidsstämpel) för att slippa onödiga redeploys.
  const body = 'window.SKIT_PROJECTS = ' + JSON.stringify(projects, null, 2) + ';';
  await fsp.mkdir(path.dirname(OUT_FILE), { recursive: true });
  let unchanged = false;
  if (await pathExists(OUT_FILE)) {
    const prev = await readSmall(OUT_FILE, 8 * 1024 * 1024);
    const prevBody = prev.slice(prev.indexOf('window.SKIT_PROJECTS'));
    unchanged = prevBody.trim() === body.trim() && lastWrittenBody === body;
    if (prevBody.trim() === body.trim()) unchanged = true;
  }
  if (!unchanged) {
    const tmp = OUT_FILE + '.tmp';
    await fsp.writeFile(tmp, full, 'utf8');
    await fsp.rename(tmp, OUT_FILE);
    console.log(`[sync-skit] Skrev ${OUT_FILE} (${projects.length} projekt)`);
  } else {
    console.log(`[sync-skit] Inga ändringar (${projects.length} projekt)`);
  }
  lastWrittenBody = body;
  return !unchanged;
}

/* ---------------- deploy ---------------- */
async function run(cmd, args, opts = {}) {
  return execFileP(cmd, args, { timeout: 120000, ...opts });
}

async function makeZip(zipPath) {
  // Återanvänd sajtens egna beroendefria ZIP-skrivare (store-metoden).
  globalThis.window = globalThis.window || globalThis;
  await import(pathToFileURL(ZIP_JS).href);
  const createZip = globalThis.window.TerrariumZip.createZip;
  const entries = [];
  const skipTop = new Set(['node_modules', '.git', 'scripts']);
  async function walk(dir, rel) {
    const list = await fsp.readdir(dir, { withFileTypes: true });
    for (const e of list) {
      const name = e.name;
      if (name === '.git' || name === 'node_modules') continue;
      if (rel === '' && skipTop.has(name)) continue;
      const full = path.join(dir, name);
      const relName = rel ? rel + '/' + name : name;
      if (e.isDirectory()) { await walk(full, relName); continue; }
      const data = await fsp.readFile(full);
      entries.push({ name: relName, data: new Uint8Array(data) });
    }
  }
  await walk(SITE_ROOT, '');
  const blob = createZip(entries);
  const buf = Buffer.from(await blob.arrayBuffer());
  await fsp.writeFile(zipPath, buf);
  return { zipPath, files: entries.length, bytes: buf.length };
}

async function deploy() {
  if (!DEPLOY) { console.log('[sync-skit] Deploy avstängt.'); return; }
  const wantNetlify = DEPLOY_TARGET === 'auto' || DEPLOY_TARGET === 'netlify';
  const wantGit = DEPLOY_TARGET === 'auto' || DEPLOY_TARGET === 'git';

  // 1) Netlify CLI med token
  const token = process.env.NETLIFY_AUTH_TOKEN;
  const siteId = process.env.NETLIFY_SITE_ID;
  if (wantNetlify && token && siteId) {
    try {
      console.log('[sync-skit] Deployar till Netlify (netlify-cli)…');
      const { stdout, stderr } = await run(
        process.platform === 'win32' ? 'npx.cmd' : 'npx',
        ['--yes', 'netlify-cli@latest', 'deploy', '--prod', '--dir', SITE_ROOT, '--site', siteId, '--message', 'sync-skit auto'],
        { env: { ...process.env, NETLIFY_AUTH_TOKEN: token } }
      );
      if (stdout) process.stdout.write(stdout);
      if (stderr) process.stderr.write(stderr);
      console.log('[sync-skit] Netlify-deploy klar.');
      return;
    } catch (e) {
      console.error('[sync-skit] Netlify CLI-deploy misslyckades:', e.message);
      // faller igenom till nästa metod
    }
  }

  // 2) git-push om källan är ett git-repo med origin
  if (wantGit && await pathExists(path.join(SITE_ROOT, '.git'))) {
    try {
      const { stdout: remote } = await run('git', ['-C', SITE_ROOT, 'remote', 'get-url', 'origin']);
      if (remote.trim()) {
        console.log('[sync-skit] Deployar via git push…');
        await run('git', ['-C', SITE_ROOT, 'add', 'js/skit-projects.js']);
        try {
          await run('git', ['-C', SITE_ROOT, '-c', 'user.name=skit-sync', '-c', 'user.email=skit-sync@localhost',
            'commit', '-m', 'sync-skit: uppdatera projekt från ' + path.basename(SOURCE)]);
        } catch { console.log('[sync-skit] Inget att committa.'); }
        await run('git', ['-C', SITE_ROOT, 'push']);
        console.log('[sync-skit] git push klar.');
        return;
      }
    } catch (e) {
      console.error('[sync-skit] git-push misslyckades:', e.message);
    }
  }

  // 3) bygg deploy-ZIP
  try {
    const r = await makeZip(DEPLOY_ZIP);
    console.log(`[sync-skit] Deploy-ZIP skapad: ${r.zipPath} (${r.files} filer, ${r.bytes} byte)`);
    console.log('[sync-skit] Publicera den till Netlify (Publish new version / Netlify Drop),');
    console.log('           eller sätt NETLIFY_AUTH_TOKEN + NETLIFY_SITE_ID för automatisk CLI-deploy.');
  } catch (e) {
    console.error('[sync-skit] Kunde inte skapa ZIP:', e.message);
  }
}

/* ---------------- sync ---------------- */
let syncing = false;
let pending = false;
async function syncOnce(reason) {
  if (syncing) { pending = true; return; }
  syncing = true;
  try {
    const projects = await scanSource(SOURCE);
    const changed = await writeOut(projects, SOURCE);
    if (changed || !WATCH) await deploy();
    else console.log(`[sync-skit] (${reason || 'sync'}) inget att deploya.`);
  } catch (e) {
    console.error('[sync-skit] Fel vid synk:', e);
  } finally {
    syncing = false;
    if (pending) { pending = false; syncOnce('efter-påföljande-ändring'); }
  }
}

/* ---------------- watch ---------------- */
function startWatch() {
  console.log(`[sync-skit] Bevakar ${SOURCE} … (Ctrl+C för att stoppa)`);
  let timer = null;
  const schedule = (event, filename) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; syncOnce('ändring: ' + (filename || '')); }, 800);
  };
  let watcher;
  try {
    watcher = fs.watch(SOURCE, { recursive: true, persistent: true }, schedule);
  } catch (e) {
    console.warn(`[sync-skit] Rekursiv bevakning ej tillgänglig (${e.message}); bevakar bara toppnivån.`);
    watcher = fs.watch(SOURCE, { persistent: true }, schedule);
  }
  watcher.on('error', (e) => console.error('[sync-skit] Bevakningsfel:', e.message));
  // Säkerhetsnät: full omskanning regelbundet ifall fs.watch missar något.
  const interval = setInterval(() => syncOnce('periodisk omskanning'), 60_000);
  process.on('SIGINT', () => { watcher.close(); clearInterval(interval); process.exit(0); });
}

/* ---------------- main ---------------- */
async function main() {
  console.log(`[sync-skit] Källa:  ${SOURCE}`);
  console.log(`[sync-skit] Utdata: ${OUT_FILE}`);
  if (!(await pathExists(SOURCE))) {
    console.warn(`[sync-skit] VARNING: källmappen ${SOURCE} finns inte ännu.` +
      (WATCH ? ' Väntar på att den ska dyka upp…' : ' Skapar tom projektlista.'));
  }
  await syncOnce('start');
  if (WATCH) startWatch();
}

main().catch(e => { console.error(e); process.exit(1); });
