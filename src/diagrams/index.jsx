/**
 * The DRF Atlas diagram set. Every diagram describes the actual behaviour of
 * this project (Django 6.1, DRF 3.18, Simple JWT 5.5, function-based views).
 */
import { Figure } from '../components/docs.jsx';
import { Flow, Markers, Sequence, useMarkerIds } from './primitives.jsx';

/* 1. DRF request / response lifecycle -------------------------------- */
export function RequestLifecycleDiagram() {
  return (
    <Figure title="DRF request–response lifecycle"
      caption="What happens to an authenticated request such as POST /api/products/create/. Dashed red arrows show where the request can leave the pipeline early with an error response.">
      <Flow title="DRF request response lifecycle" stages={[
        { title: 'HTTP client', sub: 'Thunder Client or a frontend sends the request', tone: 'muted' },
        { title: 'Django middleware', sub: 'Security → Session → Common → Csrf → Auth → …' },
        { title: 'URL resolver', sub: ['config/urls.py: "api/" → products/urls.py'], mono: true },
        { title: '@api_view wrapper', sub: 'Wraps HttpRequest in a DRF Request', tag: 'APIView.dispatch' },
        { title: 'Authentication', sub: 'JWTAuthentication reads "Authorization: Bearer …"', tone: 'accent',
          branch: { label: 'bad token', title: '401 token_not_valid', sub: ['expired / tampered token'] } },
        { title: 'Permission check', sub: 'IsAuthenticated (AllowAny on register)', tone: 'accent',
          branch: { label: 'no token', title: '401 Not authenticated', sub: ['credentials not provided'] } },
        { title: 'Method check', sub: 'Is request.method listed in @api_view([...])?',
          branch: { label: 'not listed', title: '405 Method Not Allowed', sub: [] } },
        { title: 'Your view function', sub: 'request.data parsed by the view’s parser classes', tone: 'brass',
          branch: { label: 'wrong type', title: '415 Unsupported Media', sub: ['e.g. JSON sent to upload'] } },
        { title: 'Object lookup (detail routes)', sub: 'get_object_or_404(Product, id=pk)',
          branch: { label: 'missing id', title: '404 Not Found', sub: ['No Product matches…'] } },
        { title: 'Serializer', sub: 'is_valid(): field checks + validate_image()',
          branch: { label: 'invalid', title: '400 Bad Request', sub: ['serializer.errors'] } },
        { title: 'Model / ORM → SQLite', sub: 'serializer.save() · product.delete()' },
        { title: 'Response', sub: 'JSONRenderer → status code + JSON body', tone: 'accent' },
      ]} />
    </Figure>
  );
}

/* 2. Login + a protected request -------------------------------------- */
export function JwtFlowDiagram() {
  return (
    <Figure title="Login and a protected request"
      caption="Login returns the access token in JSON and the refresh token in an HttpOnly cookie. After that, every product request carries only the access token in the Authorization header.">
      <Sequence title="Login and a protected request" colW={230} actors={[
        { label: 'React app', sub: 'api.js · AuthContext' },
        { label: 'Django views', sub: 'products/views.py', tone: 'accent' },
        { label: 'Database', sub: 'SQLite' },
      ]} steps={[
        { from: 0, to: 1, label: 'GET /api/csrf/' },
        { from: 1, to: 0, label: '200 {csrfToken} + csrftoken cookie', kind: 'ok' },
        { from: 0, to: 1, label: 'POST /api/login/ + X-CSRFToken' },
        { from: 1, to: 1, label: 'throttle · enforce_csrf' },
        { from: 1, to: 2, label: 'authenticate(): check password' },
        { from: 2, to: 1, label: 'User', kind: 'res' },
        { from: 1, to: 1, label: 'RefreshToken.for_user(user)' },
        { from: 1, to: 0, label: '200 {access, user} + refresh cookie', kind: 'ok' },
        { divider: 'every product request' },
        { from: 0, to: 1, label: 'Authorization: Bearer <access>' },
        { from: 1, to: 1, label: 'JWTAuthentication + IsAuthenticated' },
        { from: 1, to: 2, label: 'load User · query products' },
        { from: 2, to: 1, label: 'rows', kind: 'res' },
        { from: 1, to: 0, label: '200 {message, data}', kind: 'ok' },
      ]} />
    </Figure>
  );
}

/* 3. Refresh ------------------------------------------------------------ */
export function RefreshFlowDiagram() {
  return (
    <Figure title="Refreshing an expired access token"
      caption="The access token lasts 10 minutes. When a product request gets 401, the response interceptor in api.js calls /api/token/refresh/ once and retries the request. ROTATE_REFRESH_TOKENS and BLACKLIST_AFTER_ROTATION make each refresh token work only once.">
      <Sequence title="Refresh flow" colW={160} actors={[
        { label: 'React app', sub: 'api.js interceptor' },
        { label: 'Product views', tone: 'brass' },
        { label: 'refresh view', sub: '/api/token/refresh/', tone: 'accent' },
        { label: 'Database', sub: 'token_blacklist' },
      ]} steps={[
        { from: 0, to: 1, label: 'Bearer <expired access>' },
        { from: 1, to: 0, label: '401 "Token is expired"', kind: 'err' },
        { from: 0, to: 2, label: 'POST + cookie + CSRF' },
        { from: 2, to: 2, label: 'check CSRF + cookie' },
        { from: 2, to: 3, label: 'blacklist old token' },
        { from: 3, to: 2, label: 'ok', kind: 'res' },
        { from: 2, to: 0, label: '200 access + new cookie', kind: 'ok' },
        { from: 0, to: 1, label: 'retry: Bearer <new access>' },
        { from: 1, to: 0, label: '200 OK', kind: 'ok' },
        { divider: 'cookie missing, expired or used' },
        { from: 0, to: 2, label: 'POST /api/token/refresh/' },
        { from: 2, to: 0, label: '401 refresh_token_…', kind: 'err' },
        { from: 0, to: 0, label: 'onExpired(): user = null' },
      ]} />
    </Figure>
  );
}

/* 4. Logout ------------------------------------------------------------- */
export function LogoutFlowDiagram() {
  return (
    <Figure title="Logout"
      caption="Logout sends no token in the body. The browser sends the refresh cookie by itself; Django blacklists that token and deletes the cookie. React forgets the access token and the user only after the server confirms.">
      <Sequence title="Logout flow" colW={220} actors={[
        { label: 'React app', sub: 'Navbar · AuthContext' },
        { label: 'logout view', sub: 'POST /api/logout/', tone: 'brass' },
        { label: 'Database', sub: 'token_blacklist' },
      ]} steps={[
        { from: 0, to: 1, label: 'POST + cookie + X-CSRFToken' },
        { from: 1, to: 1, label: 'enforce_csrf' },
        { from: 1, to: 2, label: 'RefreshToken(cookie).blacklist()' },
        { from: 2, to: 1, label: 'BlacklistedToken row', kind: 'res' },
        { from: 1, to: 0, label: '200 + delete refresh cookie', kind: 'ok' },
        { from: 0, to: 0, label: 'setAccessToken(null) · setUser(null)' },
        { from: 0, to: 0, label: "navigate('/login')" },
      ]} />
    </Figure>
  );
}

/* 7. CRUD map ----------------------------------------------------------- */
export function CrudMapDiagram() {
  const ids = useMarkerIds();
  const rows = [
    ['POST', '/api/products/create/', 'create_product', 'ProductSerializer(data=…)', 'save() → INSERT', '201'],
    ['GET', '/api/products/', 'get_products', 'ProductSerializer(qs, many=True)', 'Product.objects.all()', '200'],
    ['GET', '/api/products/{id}/', 'get_product', 'ProductSerializer(product)', 'get_object_or_404()', '200'],
    ['PUT', '/api/products/{id}/update/', 'update_product', 'partial=False', 'save() → UPDATE', '200'],
    ['PATCH', '/api/products/{id}/update/', 'update_product', 'partial=True', 'save() → UPDATE', '200'],
    ['DELETE', '/api/products/{id}/delete/', 'delete_product', '(no serializer)', 'product.delete()', '200'],
  ];
  const colors = { GET: 'accent', POST: '', PUT: 'brass', PATCH: 'brass', DELETE: 'danger' };
  const cols = [20, 290, 450, 690, 870];
  const H = 48 + rows.length * 46;
  return (
    <Figure title="Product CRUD workflow"
      caption="Each endpoint maps to one function-based view. Every row passes JWT authentication and IsAuthenticated first; get_object_or_404 turns a missing id into 404 before the serializer runs.">
      <svg viewBox={`0 0 920 ${H}`} width={920} role="img" aria-label="CRUD map">
        <title>CRUD map</title>
        <Markers ids={ids} />
        {['Request', 'View function', 'Serializer', 'ORM operation', 'Status'].map((h, i) => (
          <text key={h} x={cols[i]} y={18} className="d-group-label">{h}</text>
        ))}
        {rows.map((r, i) => {
          const y = 34 + i * 46;
          return (
            <g key={i}>
              <rect x={cols[0]} y={y} width={250} height={34} rx="4" className={`d-box ${colors[r[0]]}`} />
              <text x={cols[0] + 10} y={y + 21} className="d-title" style={{ fontSize: 11 }}>{r[0]}</text>
              <text x={cols[0] + 62} y={y + 21} className="d-mono">{r[1]}</text>
              <line x1={cols[0] + 252} x2={cols[1] - 4} y1={y + 17} y2={y + 17} className="d-line" markerEnd={`url(#${ids.def})`} />
              <rect x={cols[1]} y={y} width={136} height={34} rx="4" className="d-box muted" />
              <text x={cols[1] + 10} y={y + 21} className="d-label">{r[2]}()</text>
              <line x1={cols[1] + 138} x2={cols[2] - 4} y1={y + 17} y2={y + 17} className="d-line" markerEnd={`url(#${ids.def})`} />
              <text x={cols[2]} y={y + 21} className="d-mono">{r[3]}</text>
              <text x={cols[3]} y={y + 21} className="d-mono">{r[4]}</text>
              <text x={cols[4]} y={y + 21} className="d-accent-text">{r[5]}</text>
            </g>
          );
        })}
      </svg>
    </Figure>
  );
}

/* 8. Update sequence (PUT vs PATCH) ------------------------------------ */
export function UpdateFlowDiagram() {
  return (
    <Figure title="One view, two update semantics"
      caption="update_product handles both methods. The only difference is the partial flag passed to the serializer, derived from request.method.">
      <Sequence title="Update flow" colW={176} actors={[
        { label: 'Client' },
        { label: 'update_product()', tone: 'brass' },
        { label: 'ProductSerializer' },
        { label: 'SQLite' },
      ]} steps={[
        { from: 0, to: 1, label: 'PUT|PATCH multipart' },
        { from: 1, to: 3, label: 'get_object_or_404(id=pk)' },
        { from: 3, to: 1, label: 'product', kind: 'res' },
        { from: 1, to: 1, label: 'partial = method=="PATCH"' },
        { from: 1, to: 2, label: '(product, data, partial)' },
        { from: 2, to: 2, label: 'is_valid()' },
        { note: 'PUT: every field required|PATCH: only sent fields', at: 2 },
        { from: 2, to: 3, label: 'save() → UPDATE' },
        { from: 1, to: 0, label: '200 {message, data}', kind: 'ok' },
      ]} />
    </Figure>
  );
}

/* 9. Image upload flow ------------------------------------------------- */
export function ImageUploadDiagram() {
  return (
    <Figure title="Image upload workflow"
      caption="From a multipart request to a stored file and a URL in the response. The file is written to disk only when serializer.save() runs, after every validation step has passed.">
      <Flow title="Image upload workflow" boxW={350} branchW={230} stages={[
        { title: 'Thunder Client → Body → Form', sub: ['name, description, price = text · image = file'], tone: 'muted' },
        { title: 'Content-Type: multipart/form-data', sub: ['boundary separates each part'], mono: true },
        { title: '@parser_classes([MultiPartParser, FormParser])', sub: 'request.data = QueryDict of fields + UploadedFile', tone: 'brass',
          branch: { label: 'JSON body', title: '415 Unsupported Media', sub: ['application/json'] } },
        { title: 'ImageField validation (Pillow)', sub: 'file present and a real, decodable image',
          branch: { label: 'not image', title: '400 image error', sub: ['"Upload a valid image…"'] } },
        { title: 'validate_image()', sub: '≤ 2 MB and extension in jpg / jpeg / png', tone: 'accent',
          branch: { label: 'too big', title: '400 image error', sub: ['size or extension message'] } },
        { title: 'serializer.save()', sub: ['file → MEDIA_ROOT/products/<name>', 'row stores "products/<name>"'], mono: true, tone: 'accent' },
        { title: 'Response', sub: ['"image": "/media/products/<name>"'], mono: true },
        { title: 'GET /media/products/<name>', sub: 'served by static() only while DEBUG = True', tone: 'muted' },
      ]} />
    </Figure>
  );
}

/* 10. Architecture ----------------------------------------------------- */
export function ArchitectureDiagram() {
  const ids = useMarkerIds();
  const Box = ({ x, y, w, h, t, s, tone = '' }) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" className={`d-box ${tone}`} />
      <text x={x + 12} y={y + 21} className="d-title">{t}</text>
      {(Array.isArray(s) ? s : [s]).filter(Boolean).map((l, i) => (
        <text key={i} x={x + 12} y={y + 38 + i * 14} className="d-mono">{l}</text>
      ))}
    </g>
  );
  const arrow = (x1, y1, x2, y2, cls = '') => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} className={`d-line ${cls}`} markerEnd={`url(#${ids.def})`} />
  );
  return (
    <Figure title="Project architecture"
      caption="One Django project (config) with one app (products). DRF, django-cors-headers and Simple JWT’s blacklist app are installed apps; Pillow is a library used by ImageField. Data lives in SQLite; uploaded files live on disk under media/.">
      <svg viewBox="0 0 780 560" width={780} role="img" aria-label="Project architecture">
        <title>Project architecture</title>
        <Markers ids={ids} />
        <text x={20} y={18} className="d-group-label">Clients</text>
        <Box x={20} y={28} w={230} h={54} t="Thunder Client" s="VS Code extension" tone="muted" />
        <Box x={270} y={28} w={230} h={54} t="React frontend" s="frontend/ (separate project)" tone="muted" />
        {arrow(260, 84, 260, 124)}
        <text x={268} y={108} className="d-faint">HTTP · JSON or multipart · Bearer token</text>

        <rect x={14} y={128} width={752} height={318} rx="6" className="d-group" />
        <text x={26} y={146} className="d-group-label">Django project · backend/</text>

        <Box x={30} y={156} w={340} h={70} t="config/" s={['settings.py: REST_FRAMEWORK, SIMPLE_JWT, MEDIA', 'urls.py: admin/ · api/ → products · /media/']} tone="accent" />
        <Box x={390} y={156} w={360} h={70} t="Installed third-party apps" s={['rest_framework · corsheaders', 'rest_framework_simplejwt.token_blacklist']} tone="brass" />

        <rect x={30} y={240} width={720} height={194} rx="5" className="d-group" />
        <text x={42} y={258} className="d-group-label">App · products/</text>
        <Box x={42} y={268} w={160} h={66} t="urls.py" s={['10 routes under', '/api/']} />
        <Box x={222} y={268} w={160} h={66} t="views.py" s={['@api_view', 'functions']} tone="brass" />
        <Box x={402} y={268} w={160} h={66} t="serializers.py" s={['RegisterSerializer', 'ProductSerializer']} />
        <Box x={582} y={268} w={156} h={66} t="models.py" s={['Product', '(User from auth)']} />
        {arrow(202, 301, 220, 301)}
        {arrow(382, 301, 400, 301)}
        {arrow(562, 301, 580, 301)}
        <Box x={42} y={350} w={340} h={70} t="Authentication views" s={['csrf · register · login · refresh · logout', '(see the Authentication section)']} tone="accent" />
        <Box x={402} y={350} w={336} h={70} t="Pillow" s={['validates uploaded images for', 'ImageField']} tone="muted" />

        <text x={20} y={470} className="d-group-label">Storage</text>
        {arrow(200, 446, 200, 488)}
        {arrow(580, 446, 580, 488)}
        <Box x={20} y={490} w={360} h={62} t="db.sqlite3" s={['auth_user · products_product', 'token_blacklist_* (2 tables)']} />
        <Box x={400} y={490} w={360} h={62} t="media/products/" s={['uploaded image files (MEDIA_ROOT)', 'served at /media/ while DEBUG = True']} />
      </svg>
    </Figure>
  );
}

/* 12. Complete authentication workflow -------------------------------- */
export function CompleteWorkflowDiagram() {
  return (
    <Figure title="Complete authentication workflow"
      caption="The life of one user session, from registration to logout, as implemented in the backend and the React frontend.">
      <Flow title="Complete workflow" boxW={380} branchW={220} stages={[
        { title: '1. Register', sub: ['POST /api/register/ → 201 (no tokens)'], mono: true, tone: 'muted',
          branch: { label: 'bad data', title: '400', sub: ['field errors'] } },
        { title: '2. Log in', sub: ['csrf/ → login/ → access + refresh cookie'], mono: true, tone: 'accent',
          branch: { label: 'bad creds', title: '401 / 429', sub: ['wrong password / too many'] } },
        { title: '3. Use products', sub: ['Authorization: Bearer <access>'], mono: true, tone: 'brass',
          branch: { label: 'no token', title: '401', sub: ['credentials not provided'] } },
        { title: '4. Access token expires (10 min)', sub: ['interceptor → token/refresh/ → retry'], mono: true, tone: 'accent',
          branch: { label: 'refresh fails', title: 'Log in again', sub: ['session expired'], tone: 'danger' } },
        { title: '5. Page reload', sub: ['AuthContext → POST /api/token/refresh/'], mono: true },
        { title: '6. Log out', sub: ['POST /api/logout/ → blacklist + delete cookie'], mono: true, tone: 'muted' },
      ]} />
    </Figure>
  );
}

/* 13. Django vs DRF ----------------------------------------------------- */
export function DjangoVsDrfDiagram() {
  return (
    <Figure title="Where DRF sits inside Django"
      caption="DRF does not replace Django. It adds a layer between URL routing and your code that handles content negotiation, parsing, authentication, permissions, and rendering.">
      <Flow title="Django vs DRF" boxW={300} branchW={270} stages={[
        { title: 'Django: URL routing', sub: 'path() in urls.py', tone: 'muted',
          branch: { label: 'plain Django', title: 'View returns HttpResponse', sub: ['you build HTML / JSON by hand'], tone: 'accent' } },
        { title: 'DRF: Request object', sub: 'request.data, request.user', tone: 'brass' },
        { title: 'DRF: auth + permissions', sub: 'JWTAuthentication, IsAuthenticated', tone: 'brass' },
        { title: 'Your view + serializer', sub: 'validation, model ↔ JSON' },
        { title: 'DRF: Response + renderer', sub: 'Response(data, status=…) → JSON', tone: 'brass' },
      ]} />
    </Figure>
  );
}
