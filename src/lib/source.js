/**
 * The real project source, snapshotted by `npm run sync-source`.
 * Every code sample in the documentation that says "from <file>" is
 * extracted from these strings, not retyped by hand.
 */
import settingsPy from '../source/config__settings.py.txt?raw';
import rootUrlsPy from '../source/config__urls.py.txt?raw';
import modelsPy from '../source/products__models.py.txt?raw';
import serializersPy from '../source/products__serializers.py.txt?raw';
import viewsPy from '../source/products__views.py.txt?raw';
import appUrlsPy from '../source/products__urls.py.txt?raw';
import adminPy from '../source/products__admin.py.txt?raw';
import appsPy from '../source/products__apps.py.txt?raw';
import migrationPy from '../source/products__migrations__0001_initial.py.txt?raw';
// Frontend (React) files used by the Frontend and Authentication pages
import packageJson from '../source/frontend__package.json.txt?raw';
import indexHtml from '../source/frontend__index.html.txt?raw';
import appCss from '../source/frontend__src__App.css.txt?raw';
import envFile from '../source/frontend__.env.txt?raw';
import viteConfigJs from '../source/frontend__vite.config.js.txt?raw';
import mainJsx from '../source/frontend__src__main.jsx.txt?raw';
import appJsx from '../source/frontend__src__App.jsx.txt?raw';
import apiJs from '../source/frontend__src__services__api.js.txt?raw';
import authServiceJs from '../source/frontend__src__services__authService.js.txt?raw';
import authContextJsx from '../source/frontend__src__context__AuthContext.jsx.txt?raw';
import protectedRouteJsx from '../source/frontend__src__components__ProtectedRoute.jsx.txt?raw';
import navbarJsx from '../source/frontend__src__components__Navbar.jsx.txt?raw';
import loginJsx from '../source/frontend__src__pages__Login.jsx.txt?raw';
import registerJsx from '../source/frontend__src__pages__Register.jsx.txt?raw';
import eslintConfigJs from '../source/frontend__eslint.config.js.txt?raw';
import indexCss from '../source/frontend__src__index.css.txt?raw';
import productServiceJs from '../source/frontend__src__services__productService.js.txt?raw';
import productsJsx from '../source/frontend__src__pages__Products.jsx.txt?raw';
import dashboardJsx from '../source/frontend__src__pages__Dashboard.jsx.txt?raw';
import addProductJsx from '../source/frontend__src__pages__AddProduct.jsx.txt?raw';
import editProductJsx from '../source/frontend__src__pages__EditProduct.jsx.txt?raw';

const norm = (s) => s.replace(/\r\n/g, '\n');

export const SRC = {
  settings: norm(settingsPy),
  rootUrls: norm(rootUrlsPy),
  models: norm(modelsPy),
  serializers: norm(serializersPy),
  views: norm(viewsPy),
  appUrls: norm(appUrlsPy),
  admin: norm(adminPy),
  apps: norm(appsPy),
  migration: norm(migrationPy),
  packageJson: norm(packageJson),
  indexHtml: norm(indexHtml),
  appCss: norm(appCss),
  env: norm(envFile),
  viteConfig: norm(viteConfigJs),
  main: norm(mainJsx),
  app: norm(appJsx),
  api: norm(apiJs),
  authService: norm(authServiceJs),
  authContext: norm(authContextJsx),
  protectedRoute: norm(protectedRouteJsx),
  navbar: norm(navbarJsx),
  login: norm(loginJsx),
  register: norm(registerJsx),
  eslintConfig: norm(eslintConfigJs),
  indexCss: norm(indexCss),
  productService: norm(productServiceJs),
  products: norm(productsJsx),
  dashboard: norm(dashboardJsx),
  addProduct: norm(addProductJsx),
  editProduct: norm(editProductJsx),
};

function trimBlank(lines) {
  let a = 0;
  let b = lines.length;
  while (a < b && !lines[a].trim()) a++;
  while (b > a && !lines[b - 1].trim()) b--;
  return lines.slice(a, b);
}

/**
 * Extract a top-level `def name` or `class Name` (the active, uncommented one)
 * together with its decorators.
 */
export function pyBlock(src, header) {
  const lines = src.split('\n');
  const start = lines.findIndex((l) => l.startsWith(header + '(') || l.startsWith(header + ':'));
  if (start === -1) return `# ${header} not found in source`;
  let top = start;
  while (top > 0 && lines[top - 1].startsWith('@')) top--;
  let end = start + 1;
  while (end < lines.length) {
    const l = lines[end];
    if (l.trim() && !/^\s/.test(l)) break;
    end++;
  }
  return trimBlank(lines.slice(top, end)).join('\n');
}

/** Lines from the first match of `startRe` until the brackets opened on it close. */
export function bracketBlock(src, startRe) {
  const lines = src.split('\n');
  const start = lines.findIndex((l) => startRe.test(l));
  if (start === -1) return '# block not found in source';
  let depth = 0;
  let seen = false;
  for (let i = start; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if ('([{'.includes(ch)) { depth++; seen = true; }
      if (')]}'.includes(ch)) depth--;
    }
    if (seen && depth <= 0) return lines.slice(start, i + 1).join('\n');
  }
  return lines.slice(start).join('\n');
}

/** Lines from the first match of `startRe` up to (not including) `endRe`, or file end. */
export function between(src, startRe, endRe) {
  const lines = src.split('\n');
  const start = lines.findIndex((l) => startRe.test(l));
  if (start === -1) return '# block not found in source';
  let end = lines.length;
  if (endRe) {
    const rel = lines.slice(start + 1).findIndex((l) => endRe.test(l));
    if (rel !== -1) end = start + 1 + rel;
  }
  return trimBlank(lines.slice(start, end)).join('\n');
}

/** Whole file with surrounding blank lines removed. */
export function whole(src) {
  return trimBlank(src.split('\n')).join('\n');
}

/**
 * Lines from the first match of `startRe` up to (not including) the line
 * `back` lines above the first later match of `endRe`. Useful when the
 * line that identifies the end is not the first line of the next block,
 * e.g. a JSX <Route whose path="…" is on the following line.
 */
export function upTo(src, startRe, endRe, back = 0) {
  const lines = src.split('\n');
  const start = lines.findIndex((l) => startRe.test(l));
  if (start === -1) return '# block not found in source';
  const rel = lines.slice(start + 1).findIndex((l) => endRe.test(l));
  if (rel === -1) return '# block not found in source';
  return trimBlank(lines.slice(start, start + 1 + rel - back)).join('\n');
}

// Frequently used excerpts
export const CODE = {
  model: whole(SRC.models),
  serializerImports: between(SRC.serializers, /^from rest_framework import serializers/, /^class RegisterSerializer/),
  productSerializer: pyBlock(SRC.serializers, 'class ProductSerializer'),
  createProduct: pyBlock(SRC.views, 'def create_product'),
  getProducts: pyBlock(SRC.views, 'def get_products'),
  getProduct: pyBlock(SRC.views, 'def get_product'),
  updateProduct: pyBlock(SRC.views, 'def update_product'),
  deleteProduct: pyBlock(SRC.views, 'def delete_product'),
  // All imports at the top of views.py (up to the first "# ====" section line).
  viewImports: between(SRC.views, /^from django\.conf import settings/, /^# ={10,}/),
  appUrls: whole(SRC.appUrls),
  rootUrls: between(SRC.rootUrls, /^from django\.contrib import admin/),
  installedApps: bracketBlock(SRC.settings, /^INSTALLED_APPS/),
  middleware: bracketBlock(SRC.settings, /^MIDDLEWARE/),
  databases: bracketBlock(SRC.settings, /^DATABASES/),
  restFramework: bracketBlock(SRC.settings, /^REST_FRAMEWORK = \{/),
  // Up to the next "# ----" section line (the CORS settings that follow are not media).
  media: between(SRC.settings, /^MEDIA_URL/, /^# -{10,}/),
  admin: whole(SRC.admin),
  apps: whole(SRC.apps),
  migration: whole(SRC.migration),
};

const SECTION = /^\/\/ -{10,}/; // "// -----" section lines in api.js

// Authentication excerpts (backend + frontend)
export const AUTH = {
  // settings.py
  passwordValidators: bracketBlock(SRC.settings, /^AUTH_PASSWORD_VALIDATORS/),
  timedelta: between(SRC.settings, /^from datetime import timedelta/, /^# -{10,}/),
  simpleJwt: bracketBlock(SRC.settings, /^SIMPLE_JWT = \{/),
  cors: between(SRC.settings, /^CORS_ALLOWED_ORIGINS/, /^# -{10,}/),
  csrf: between(SRC.settings, /^CSRF_TRUSTED_ORIGINS/, /^# -{10,}/),
  refreshCookie: between(SRC.settings, /^REFRESH_COOKIE_NAME/),
  // serializers.py
  registerSerializer: pyBlock(SRC.serializers, 'class RegisterSerializer'),
  // views.py
  csrfCheck: pyBlock(SRC.views, 'class CSRFCheck'),
  enforceCsrf: pyBlock(SRC.views, 'def enforce_csrf'),
  setRefreshCookie: pyBlock(SRC.views, 'def set_refresh_cookie'),
  deleteRefreshCookie: pyBlock(SRC.views, 'def delete_refresh_cookie'),
  userData: pyBlock(SRC.views, 'def user_data'),
  getCsrfToken: pyBlock(SRC.views, 'def get_csrf_token'),
  register: pyBlock(SRC.views, 'def register'),
  login: pyBlock(SRC.views, 'def login'),
  refresh: pyBlock(SRC.views, 'def refresh_access_token'),
  logout: pyBlock(SRC.views, 'def logout'),
  // frontend
  packageScripts: bracketBlock(SRC.packageJson, /^  "scripts"/),
  packageDeps: bracketBlock(SRC.packageJson, /^  "dependencies"/),
  packageDevDeps: bracketBlock(SRC.packageJson, /^  "devDependencies"/),
  indexHtml: whole(SRC.indexHtml),
  appCss: whole(SRC.appCss),
  env: whole(SRC.env),
  viteConfig: whole(SRC.viteConfig),
  main: whole(SRC.main),
  app: whole(SRC.app),
  apiInstance: between(SRC.api, /^import axios/, /^\/\/ Shown when/),
  apiState: between(SRC.api, /^\/\/ Shown when/, SECTION),
  apiCsrf: between(SRC.api, /^\/\/ GET \/api\/csrf\//, SECTION),
  apiRequestInterceptor: between(SRC.api, /^const UNSAFE_METHODS/, SECTION),
  apiRefresh: between(SRC.api, /^function wait/, SECTION),
  apiResponseInterceptor: between(SRC.api, /^api\.interceptors\.response/, SECTION),
  apiErrors: between(SRC.api, /^export function getErrorMessage/),
  authService: whole(SRC.authService),
  authContextImports: between(SRC.authContext, /^import \{ createContext/, /^export function AuthProvider/),
  authContextState: between(SRC.authContext, /^export function AuthProvider/, /^ {2}\/\/ Let the Axios interceptor/),
  authContextEffects: between(SRC.authContext, /^ {2}\/\/ Let the Axios interceptor/, /^  async function login/),
  authContextActions: between(SRC.authContext, /^  async function login/, /^  const value = /),
  authContextValue: between(SRC.authContext, /^  const value = /),
  protectedRoute: whole(SRC.protectedRoute),
  navbar: whole(SRC.navbar),
  loginLogic: between(SRC.login, /^import /, /^  return \(/),
  loginAlerts: between(SRC.login, /\{\/\* e\.g\. "Account created"/, /<label htmlFor="username">/),
  registerLogic: between(SRC.register, /^import /, /^  function renderField/),
  registerField: between(SRC.register, /^  function renderField/, /^  return \(/),
  // one line: how a page reads the context
  loginUseContext: between(SRC.login, /^ {2}const \{ login, /, /^ {2}const navigate/),
  // the protected routes in App.jsx (dashboard and products)
  appProtectedRoutes: upTo(SRC.app, /\{\/\* Protected pages/, /path="\/products\/add"/, 1),
};

// Frontend files outside authentication: config, global CSS and the product pages
export const FRONT = {
  eslintConfig: whole(SRC.eslintConfig),
  indexCss: whole(SRC.indexCss),
  productService: whole(SRC.productService),
  productsState: between(SRC.products, /^import \{ useEffect/, /^ {4}\/\/ Delete product/),
  productsDelete: between(SRC.products, /^ {4}\/\/ Delete product/, /^ {4}if \(loading\)/),
  productsRender: between(SRC.products, /^ {4}if \(loading\)/),
  dashboard: whole(SRC.dashboard),
  addProduct: whole(SRC.addProduct),
  editProduct: whole(SRC.editProduct),
};
