// Copies the real Django and React source files into src/source so the
// documentation always quotes the actual implementation. Run: npm run sync-source
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const backend = resolve(here, '../../backend');
const frontend = resolve(here, '../../frontend');
const out = resolve(here, '../src/source');

const files = [
  'config/settings.py',
  'config/urls.py',
  'products/models.py',
  'products/serializers.py',
  'products/views.py',
  'products/urls.py',
  'products/admin.py',
  'products/apps.py',
  'products/migrations/0001_initial.py',
];

// Frontend files used by the Frontend and Authentication pages (saved with a "frontend__" prefix).
const frontendFiles = [
  'package.json',
  'index.html',
  '.env',
  'vite.config.js',
  'src/main.jsx',
  'src/App.jsx',
  'src/App.css',
  'src/services/api.js',
  'src/services/authService.js',
  'src/context/AuthContext.jsx',
  'src/components/ProtectedRoute.jsx',
  'src/components/Navbar.jsx',
  'src/pages/Login.jsx',
  'src/pages/Register.jsx',
];

function copy(base, f, prefix) {
  const src = resolve(base, f);
  if (!existsSync(src)) { console.warn('missing', src); return; }
  const dest = resolve(out, prefix + f.replace(/\//g, '__') + '.txt');
  copyFileSync(src, dest);
  console.log('synced', prefix + f);
}

mkdirSync(out, { recursive: true });
for (const f of files) copy(backend, f, '');
for (const f of frontendFiles) copy(frontend, f, 'frontend__');
