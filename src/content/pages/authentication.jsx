import { Callout, Code, H2, H3, L, Method, Mistakes, Status, Steps, Table } from '../../components/docs.jsx';
import { CODE, AUTH } from '../../lib/source.js';
import {
  CompleteWorkflowDiagram, JwtFlowDiagram, LogoutFlowDiagram, RefreshFlowDiagram,
} from '../../diagrams/index.jsx';

const GROUP = 'Authentication';
const SETTINGS = 'backend/config/settings.py';
const VIEWS = 'backend/products/views.py';

/* ------------------------------------------------------------------ */
function Settings() {
  return (
    <>
      <Callout type="impl" title="Part 2: Authentication, complete this first">
        Part 1 created the project. Before any product code is written, we build the whole login system in this order:
        settings → registration serializer and view → CSRF helpers → login → JWT tokens → refresh → logout → URLs →
        protecting endpoints → testing. Product CRUD (Part 3) starts only after that.
      </Callout>
      <p>This page explains every setting in <code>{SETTINGS}</code> that authentication uses, in the order they appear in the file.</p>

      <H2>Installed apps and middleware</H2>
      <p>Three entries in <code>INSTALLED_APPS</code> and <code>MIDDLEWARE</code> matter for authentication:</p>
      <ul>
        <li><code>'django.contrib.auth'</code>: Django’s user system. It gives us the <code>User</code> model, password hashing and <code>authenticate()</code>.</li>
        <li><code>'rest_framework_simplejwt.token_blacklist'</code>: adds two tables. <code>OutstandingToken</code> records every refresh token that is created; <code>BlacklistedToken</code> records the ones that may no longer be used. Run <code>python manage.py migrate</code> to create them.</li>
        <li><code>'django.middleware.csrf.CsrfViewMiddleware'</code>: sets the <code>csrftoken</code> cookie when <code>/api/csrf/</code> asks for a token. Our CSRF check also reuses its code (see <L to="authentication/csrf-and-cookies">CSRF and Cookie Helpers</L>).</li>
      </ul>
      <p><code>corsheaders</code> and <code>CorsMiddleware</code> are explained in <L to="backend/settings">Configuring Settings</L>; their options are below under CORS.</p>

      <H2>Password validators</H2>
      <Code lang="python" file={SETTINGS} code={AUTH.passwordValidators} />
      <p>These four rules come with Django. Our <code>RegisterSerializer</code> runs them on every new password:</p>
      <Table head={['Validator', 'Rejects a password that is…']} rows={[
        [<code>UserAttributeSimilarityValidator</code>, 'too similar to the username or email'],
        [<code>MinimumLengthValidator</code>, 'shorter than 8 characters'],
        [<code>CommonPasswordValidator</code>, 'on a list of common passwords, like “password123”'],
        [<code>NumericPasswordValidator</code>, 'made only of numbers'],
      ]} />

      <H2>REST_FRAMEWORK</H2>
      <Code lang="python" file={SETTINGS} code={CODE.restFramework} lines />
      <ul>
        <li>
          <strong><code>DEFAULT_AUTHENTICATION_CLASSES</code></strong>: how DRF finds out <em>who</em> sent a request.
          <code> JWTAuthentication</code> reads the <code>Authorization: Bearer &lt;token&gt;</code> header, checks the access token and
          loads the matching user into <code>request.user</code>. If there is no header, the user stays anonymous.
        </li>
        <li>
          <strong><code>DEFAULT_PERMISSION_CLASSES</code></strong>: who is <em>allowed</em> in. <code>IsAuthenticated</code> refuses
          anonymous users with 401. Because it is the default, every view is protected unless it says otherwise. The authentication
          views say otherwise with <code>@permission_classes([AllowAny])</code>.
        </li>
        <li>
          <strong><code>DEFAULT_THROTTLE_RATES</code></strong>: <code>'login': '5/minute'</code> allows 5 login requests per minute from
          one IP address. It only affects views that use <code>ScopedRateThrottle</code> with the scope <code>'login'</code>, which is
          only the login view. Request number 6 gets <Status code={429} />.
        </li>
      </ul>

      <H2>SIMPLE_JWT</H2>
      <p>Simple JWT is the package that creates and checks the tokens. First the file imports <code>timedelta</code>, a Python type for a length of time:</p>
      <Code lang="python" file={SETTINGS} code={AUTH.timedelta} />
      <Code lang="python" file={SETTINGS} code={AUTH.simpleJwt} lines />
      <ul>
        <li><strong><code>ACCESS_TOKEN_LIFETIME</code></strong> (10 minutes): the token sent with every product request. It is short so a stolen one stops working quickly.</li>
        <li><strong><code>REFRESH_TOKEN_LIFETIME</code></strong> (1 day): the token used only to get new access tokens. After 1 day the user must log in again.</li>
        <li><strong><code>ROTATE_REFRESH_TOKENS</code></strong>: every refresh returns a <em>new</em> refresh token as well as a new access token.</li>
        <li><strong><code>BLACKLIST_AFTER_ROTATION</code></strong>: the old refresh token is added to the blacklist, so each refresh token works only once.</li>
      </ul>
      <p>Simple JWT signs the tokens with Django’s <code>SECRET_KEY</code>. That is why the server can trust a token without storing it.</p>

      <H2>CORS</H2>
      <p>The React app (<code>localhost:5173</code>) and the API (<code>localhost:8000</code>) have different ports, so the browser treats them as different <em>origins</em> and blocks the calls unless the API allows them.</p>
      <Code lang="python" file={SETTINGS} code={AUTH.cors} />
      <ul>
        <li><code>CORS_ALLOWED_ORIGINS</code>: only the React dev server may call the API from a browser.</li>
        <li><code>CORS_ALLOW_CREDENTIALS = True</code>: lets the browser send and receive cookies on these calls. Without it, the refresh and CSRF cookies would never reach Django.</li>
      </ul>
      <Callout type="warning">
        Open the frontend at <code>http://localhost:5173</code>, not <code>127.0.0.1</code>. The browser treats <code>localhost</code> and
        <code> 127.0.0.1</code> as different sites, and the <code>Lax</code> cookies would not be sent.
      </Callout>

      <H2>CSRF</H2>
      <p>
        <strong>CSRF</strong> (cross-site request forgery) is when another website makes your browser send a request to our API. The browser would
        add our cookies automatically, so login, refresh and logout check a CSRF token as well.
      </p>
      <Code lang="python" file={SETTINGS} code={AUTH.csrf} />
      <ul>
        <li><code>CSRF_TRUSTED_ORIGINS</code>: POST requests coming from <code>http://localhost:5173</code> pass the origin check.</li>
        <li><code>CSRF_COOKIE_SAMESITE = 'Lax'</code>: the <code>csrftoken</code> cookie is not sent with requests started by other sites.</li>
        <li><code>CSRF_COOKIE_SECURE = False</code>: the cookie also works over plain <code>http://</code> during development.</li>
      </ul>

      <H2>Refresh-token cookie</H2>
      <p>These are not built-in Django settings. They are our own names, and the cookie helpers in <code>views.py</code> read them with <code>settings.REFRESH_COOKIE_…</code>.</p>
      <Code lang="python" file={SETTINGS} code={AUTH.refreshCookie} />
      <Table head={['Setting', 'Value', 'Why']} rows={[
        [<code>REFRESH_COOKIE_NAME</code>, <code>'refresh_token'</code>, 'The cookie’s name.'],
        [<code>REFRESH_COOKIE_HTTPONLY</code>, <code>True</code>, 'JavaScript cannot read the cookie, so a script injected into the page cannot steal the refresh token.'],
        [<code>REFRESH_COOKIE_SECURE</code>, <code>False</code>, 'Works over http:// in development.'],
        [<code>REFRESH_COOKIE_SAMESITE</code>, <code>'Lax'</code>, 'Not sent with requests started by other sites.'],
        [<code>REFRESH_COOKIE_PATH</code>, <code>'/api/'</code>, 'Sent only to URLs that start with /api/.'],
        [<code>REFRESH_COOKIE_MAX_AGE</code>, '86400 (seconds)', 'Taken from REFRESH_TOKEN_LIFETIME, so the cookie and the token expire together.'],
      ]} />

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        [<code>no such table: token_blacklist_outstandingtoken</code>, 'The blacklist app’s migrations were not applied.', <code>python manage.py migrate</code>],
        ['CORS error in the browser console', 'The frontend runs on another port, or on 127.0.0.1.', 'Open http://localhost:5173.'],
        ['403 “CSRF Failed: Origin checking failed”', <>The frontend’s address is not in <code>CSRF_TRUSTED_ORIGINS</code>.</>, 'Use http://localhost:5173.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Registration() {
  return (
    <>
      <p>Registration uses <code>RegisterSerializer</code> in <code>serializers.py</code> and the <code>register</code> view in <code>views.py</code>.</p>

      <H2>Serializer imports</H2>
      <Code lang="python" file="backend/products/serializers.py" code={CODE.serializerImports} mark={['UniqueValidator', 'User', 'validate_password', 'DjangoValidationError']} />
      <ul>
        <li><code>serializers</code>: DRF’s <code>ModelSerializer</code>, field types like <code>EmailField</code> and <code>CharField</code>, and <code>ValidationError</code>.</li>
        <li><code>UniqueValidator</code>: rejects a value that already exists in the database. We use it to make email unique.</li>
        <li><code>User</code>: Django’s built-in user model. Registration creates rows in its table.</li>
        <li><code>validate_password</code>: runs the four <L to="authentication/settings" s="password-validators">password validators</L> from settings.</li>
        <li><code>ValidationError as DjangoValidationError</code>: the error <code>validate_password</code> raises. It is renamed so it isn’t confused with DRF’s <code>serializers.ValidationError</code>.</li>
      </ul>

      <H2>RegisterSerializer</H2>
      <Code lang="python" file="backend/products/serializers.py" code={AUTH.registerSerializer} lines />

      <H3>ModelSerializer and Meta</H3>
      <p>
        <code>ModelSerializer</code> builds fields from a model, so we don’t write them by hand. <code>class Meta</code> tells it which model
        to use (<code>User</code>) and which fields to include:
      </p>
      <Table head={['Field', 'Where it comes from', 'Rules']} rows={[
        [<code>id</code>, 'User model', 'Read-only. Django sets it; it is only sent back in the response.'],
        [<code>username</code>, 'User model', 'Required, at most 150 characters, unique, only letters, digits and @ . + - _'],
        [<code>email</code>, 'Declared in the class', 'Required, a valid email address, unique (ignoring upper/lower case).'],
        [<code>password</code>, 'Declared in the class', <>Required and <code>write_only</code>.</>],
      ]} />

      <H3>Why email is declared again</H3>
      <p>
        On Django’s <code>User</code> model, email is optional and not unique. Declaring <code>email = serializers.EmailField(required=True, …)</code>
        overrides the automatic field. <code>UniqueValidator</code> with <code>lookup='iexact'</code> searches for the email ignoring case, so
        <code> Ana@x.com</code> and <code>ana@x.com</code> count as the same.
      </p>

      <H3>write_only</H3>
      <p>
        <code>password = serializers.CharField(write_only=True)</code> means the password can be <em>sent to</em> the API but is never
        <em> sent back</em>. <code>serializer.data</code> leaves it out.
      </p>

      <H3>validate(): password rules</H3>
      <p>
        <code>validate(self, attrs)</code> runs after every single field has passed its own checks. <code>attrs</code> is a dictionary of
        the clean values.
      </p>
      <Steps>
        <li><strong>Build a temporary user</strong><code>User(username=…, email=…)</code> is not saved. It lets the similarity validator compare the password with the username and email.</li>
        <li><strong>Run Django’s validators</strong><code>validate_password()</code> raises <code>DjangoValidationError</code> if any rule fails.</li>
        <li><strong>Turn it into a DRF error</strong><code>raise serializers.ValidationError({'{'}'password': […]{'}'})</code> puts the messages under the <code>password</code> key, like any other field error.</li>
        <li><strong>Return attrs</strong>If nothing failed, the data is returned unchanged.</li>
      </Steps>

      <H3>create(): saving the user securely</H3>
      <p>
        <code>serializer.save()</code> calls <code>create()</code>. We override it to use <code>User.objects.create_user()</code>, which
        <strong> hashes</strong> the password before saving. Only the hash is stored, never the password itself.
      </p>
      <Callout type="warning">
        Without this method, <code>ModelSerializer</code> would save the password as plain text. Login would then fail, because
        <code> authenticate()</code> compares hashes.
      </Callout>

      <H2>How serializer validation works</H2>
      <Steps>
        <li><strong>Field checks</strong><code>is_valid()</code> checks each field: required, format, length, uniqueness.</li>
        <li><strong>validate()</strong>Runs only if every field passed.</li>
        <li><strong>Result</strong><code>is_valid()</code> returns <code>True</code>, or <code>False</code> with all messages in <code>serializer.errors</code>.</li>
        <li><strong>Save</strong>Only after a successful <code>is_valid()</code> may the view call <code>save()</code>, which calls <code>create()</code>.</li>
      </Steps>

      <H2>The register view</H2>
      <Code lang="python" file={VIEWS} code={AUTH.register} lines />
      <ul>
        <li><code>@api_view(['POST'])</code>: only POST is allowed.</li>
        <li><code>@authentication_classes([])</code>: DRF does not read any token here. An old <code>Authorization</code> header can’t block registration.</li>
        <li><code>@permission_classes([AllowAny])</code>: anyone may call it, which overrides the <code>IsAuthenticated</code> default.</li>
        <li><code>RegisterSerializer(data=request.data)</code>: puts the JSON body into the serializer.</li>
        <li>Valid: <code>save()</code> creates the user, and the view returns <Status code={201} /> with <code>serializer.data</code> (id, username, email; no password).</li>
        <li>Invalid: <Status code={400} /> with <code>serializer.errors</code>.</li>
      </ul>
      <p>Registration does <strong>not</strong> log the user in and returns no tokens. The user logs in afterwards.</p>
      <Code lang="json" file="POST /api/register/ · 400">{`
{
  "email": [
    "A user with that email already exists."
  ],
  "password": [
    "This password is too short. It must contain at least 8 characters."
  ]
}
`}</Code>
    </>
  );
}

/* ------------------------------------------------------------------ */
function CsrfAndCookies() {
  return (
    <>
      <p>
        The top of <code>views.py</code> holds the imports and the small helpers that the authentication views share. This page explains
        them; the views themselves are on <L to="authentication/login-refresh-logout">Login, Refresh and Logout</L>.
      </p>

      <H2>Authentication imports</H2>
      <Code lang="python" file={VIEWS} code={CODE.viewImports} />
      <p>The product imports are explained in <L to="backend/views">Function-Based Views</L>. These are used by authentication:</p>
      <Table head={['Import', 'Used in', 'Why']} rows={[
        [<code>settings</code>, 'cookie helpers, refresh, logout', <>Reads our <code>REFRESH_COOKIE_…</code> settings.</>],
        [<code>authenticate</code>, 'login', 'Checks a username and password. Returns the user, or None.'],
        [<code>User</code>, 'refresh', 'Loads the user to send back with the new access token.'],
        [<code>ObjectDoesNotExist</code>, 'refresh', 'Caught if the token’s user no longer exists.'],
        [<code>CsrfViewMiddleware</code>, <code>CSRFCheck</code>, 'Django’s CSRF checking code, reused by our own check.'],
        [<code>get_token</code>, 'get_csrf_token', 'Creates a CSRF token and makes Django set the csrftoken cookie.'],
        [<><code>status</code>, <code>Response</code>, <code>api_view</code>, <code>permission_classes</code></>, 'every view', 'Status codes, JSON responses, allowed methods, permissions.'],
        [<code>authentication_classes</code>, 'all auth views', <><code>([])</code> switches token checking off for that view.</>],
        [<><code>throttle_classes</code>, <code>throttle_scope</code></>, 'login', 'Attach the rate limit to the login view.'],
        [<code>ScopedRateThrottle</code>, 'login', <>Applies the rate named by <code>throttle_scope</code> (<code>'login'</code>).</>],
        [<code>AllowAny</code>, 'all auth views', 'Lets anonymous users call the view.'],
        [<code>AuthenticationFailed</code>, 'refresh', 'Caught if the token’s user is not active.'],
        [<code>PermissionDenied</code>, <code>enforce_csrf</code>, 'Raised to send a 403 response.'],
        [<code>TokenError</code>, 'refresh, logout', 'Raised by Simple JWT for an invalid, expired or blacklisted token.'],
        [<code>TokenRefreshSerializer</code>, 'refresh', 'Simple JWT’s own code for checking a refresh token and making new tokens.'],
        [<code>AccessToken</code>, 'refresh', 'Reads the user id inside the new access token.'],
        [<code>RefreshToken</code>, 'login, logout', 'Creates a token pair for a user; blacklists a refresh token.'],
        [<code>RegisterSerializer</code>, 'register', <>See <L to="authentication/registration">Registration</L>.</>],
      ]} />

      <H2>Why we check CSRF ourselves</H2>
      <p>
        DRF marks every <code>@api_view</code> function as exempt from Django’s CSRF middleware. Product views don’t need CSRF, because
        they use the <code>Authorization</code> header, which a browser never adds by itself. But login, refresh and logout use the
        refresh <em>cookie</em>, which the browser <em>does</em> add by itself. So those three views run the CSRF check manually.
      </p>

      <H3>CSRFCheck</H3>
      <Code lang="python" file={VIEWS} code={AUTH.csrfCheck} />
      <p>
        A subclass of Django’s CSRF middleware. Normally, a failed check returns an HTML 403 page. Our version overrides
        <code> _reject</code> to return only the reason as text, so we can send it as JSON.
      </p>

      <H3>enforce_csrf</H3>
      <Code lang="python" file={VIEWS} code={AUTH.enforceCsrf} lines />
      <Steps>
        <li><strong>Create the checker</strong><code>CSRFCheck(lambda req: None)</code>: middleware needs a “next step” function; this one does nothing.</li>
        <li><strong>Read the cookie</strong><code>process_request</code> reads the <code>csrftoken</code> cookie.</li>
        <li><strong>Run the check</strong><code>process_view</code> checks the <code>Origin</code> header against <code>CSRF_TRUSTED_ORIGINS</code>, then compares the cookie with the <code>X-CSRFToken</code> header. It returns <code>None</code> when everything matches, otherwise the reason.</li>
        <li><strong>Refuse</strong>If there is a reason, <code>PermissionDenied</code> becomes <Status code={403} /> with <code>{'{"detail": "CSRF Failed: …"}'}</code>.</li>
      </Steps>

      <H2>get_csrf_token view</H2>
      <Code lang="python" file={VIEWS} code={AUTH.getCsrfToken} />
      <p>
        <code>GET /api/csrf/</code>. <code>get_token(request)</code> creates a CSRF token and tells <code>CsrfViewMiddleware</code> to set the
        <code> csrftoken</code> cookie on the response. The same token is returned in JSON, so the frontend can put it in the
        <code> X-CSRFToken</code> header. The frontend calls this before login, refresh and logout.
      </p>

      <H2>Refresh-cookie helpers</H2>
      <Code lang="python" file={VIEWS} code={AUTH.setRefreshCookie} />
      <p><code>set_refresh_cookie</code> stores the refresh token in a cookie using the <L to="authentication/settings" s="refresh-token-cookie">refresh-cookie settings</L>. Login and refresh use it.</p>
      <Code lang="python" file={VIEWS} code={AUTH.deleteRefreshCookie} />
      <p><code>delete_refresh_cookie</code> removes the cookie at logout. The browser only deletes a cookie if the <code>path</code> matches the one it was set with, so the same settings are used.</p>

      <H2>user_data</H2>
      <Code lang="python" file={VIEWS} code={AUTH.userData} />
      <p>Builds the user information sent to the frontend after login and refresh: id, username and email, never the password.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function LoginRefreshLogout() {
  return (
    <>
      <p>
        All three views use <code>@authentication_classes([])</code> and <code>@permission_classes([AllowAny])</code>. Anyone can call them,
        and an expired access token in the header can never block them. They are protected by the CSRF check instead (see
        <L to="authentication/csrf-and-cookies"> CSRF and Cookie Helpers</L>).
      </p>

      <H2>login</H2>
      <Code lang="python" file={VIEWS} code={AUTH.login} lines />
      <Steps>
        <li><strong>Rate limit</strong><code>@throttle_classes([ScopedRateThrottle])</code> with <code>@throttle_scope('login')</code> applies the <code>5/minute</code> limit. It runs before the function body; request 6 in a minute gets <Status code={429} />.</li>
        <li><strong>CSRF check</strong><code>enforce_csrf(request)</code>, or <Status code={403} />.</li>
        <li><strong>Read the body</strong><code>request.data.get(…)</code> gets username and password. If either is missing: <Status code={400} /> <code>{'{"error": "Username and password are required"}'}</code>.</li>
        <li><strong>Check the password</strong><code>authenticate()</code> hashes the given password and compares it with the stored hash. It returns <code>None</code> if the username or password is wrong, or the user is inactive: <Status code={401} /> <code>{'{"error": "Invalid username or password"}'}</code>.</li>
        <li><strong>Create the tokens</strong><code>RefreshToken.for_user(user)</code> creates a refresh token containing the user’s id (and records it in <code>OutstandingToken</code>). <code>refresh.access_token</code> creates the matching access token.</li>
        <li><strong>Return</strong>The access token and user go in the JSON body. <code>set_refresh_cookie</code> puts the refresh token in the HttpOnly cookie. The refresh token is <em>not</em> in the body.</li>
      </Steps>
      <Code lang="json" file="POST /api/login/ · 200">{`
{
  "message": "Login successful",
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…",
  "user": {
    "id": 1,
    "username": "atlas_dev",
    "email": "dev@example.com"
  }
}
`}</Code>
      <p><code>str(refresh.access_token)</code> and <code>str(refresh)</code> turn the token objects into the text form (<code>eyJ…</code>) that can be sent.</p>

      <H2>JWT access and refresh tokens</H2>
      <H3>What is a JWT?</H3>
      <p>
        A <strong>JWT</strong> (JSON Web Token) is a piece of text in three parts separated by dots: a header, a
        <strong> payload</strong> (the data) and a <strong>signature</strong>. Simple JWT signs the token with Django’s
        <code> SECRET_KEY</code>. If anyone changes even one letter of the payload, the signature no longer matches and Django
        rejects the token. That is why the server can trust a token without looking it up in the database.
      </p>
      <p>The payload of the tokens <code>RefreshToken.for_user(user)</code> creates contains:</p>
      <Table head={['Claim', 'Meaning']} rows={[
        [<code>token_type</code>, <><code>"access"</code> or <code>"refresh"</code>. An access token can’t be used as a refresh token, and the other way round.</>],
        [<code>user_id</code>, 'The id of the user who logged in. This is how Django knows who sent a request.'],
        [<code>exp</code>, <>When the token expires (10 minutes or 1 day, from <code>SIMPLE_JWT</code>).</>],
        [<code>iat</code>, 'When the token was issued.'],
        [<code>jti</code>, 'A unique id for the token. The blacklist uses it to remember used refresh tokens.'],
      ]} />
      <Callout type="warning">The payload is only encoded, not encrypted. Anyone holding a token can read it, so never put a password or secret data in it.</Callout>

      <H3>Two tokens, two jobs</H3>
      <Table head={['', 'Access token', 'Refresh token']} rows={[
        ['Job', 'Proves who you are on every product request', 'Gets a new access token when the old one expires'],
        ['Lifetime', '10 minutes', '1 day'],
        ['Sent by login in', <>the JSON body (<code>"access"</code>)</>, <>an <strong>HttpOnly cookie</strong> (<code>refresh_token</code>)</>],
        ['Kept by the frontend in', <>a variable in <code>api.js</code> (memory only)</>, 'the browser’s cookie store; JavaScript cannot read it'],
        ['Sent back to Django as', <>the header <code>Authorization: Bearer &lt;access&gt;</code></>, <>the cookie, automatically by the browser, only to <code>/api/</code> URLs</>],
        ['Checked by', <><code>JWTAuthentication</code> on product views</>, <><code>refresh_access_token</code> and <code>logout</code></>],
      ]} />
      <H3>Why our project splits them this way</H3>
      <ul>
        <li><strong>The access token is short-lived and kept in memory.</strong> If it leaks, it stops working within 10 minutes. It is never saved to <code>localStorage</code>, where any script on the page could read it.</li>
        <li><strong>The refresh token is long-lived, so it is hidden in an HttpOnly cookie.</strong> JavaScript, including any malicious script, cannot read it. The browser sends it by itself.</li>
        <li><strong>Because the browser sends the cookie by itself,</strong> another website could try to trigger a refresh or logout. That is why these views check a CSRF token (see <L to="authentication/csrf-and-cookies">CSRF and Cookie Helpers</L>).</li>
      </ul>

      <H2>refresh_access_token</H2>
      <Code lang="python" file={VIEWS} code={AUTH.refresh} lines />
      <Steps>
        <li><strong>CSRF check</strong><code>enforce_csrf(request)</code>.</li>
        <li><strong>Read the cookie</strong><code>request.COOKIES.get(…)</code>. There is no body: the browser sends the cookie by itself. No cookie: <Status code={401} /> with <code>"code": "refresh_token_missing"</code>.</li>
        <li><strong>Check it</strong><code>TokenRefreshSerializer</code> checks the signature, the expiry and the blacklist. Because rotation is on, it also blacklists the old refresh token and creates a new one.</li>
        <li><strong>Handle failure</strong>Any <code>TokenError</code>, <code>AuthenticationFailed</code> or <code>ObjectDoesNotExist</code> gives <Status code={401} /> with <code>"code": "refresh_token_invalid"</code>. The cookie is not deleted here; the code comment explains why (two refreshes at once).</li>
        <li><strong>Find the user</strong><code>AccessToken(new_access)["user_id"]</code> reads the user id from the new access token, and <code>User.objects.get</code> loads the user.</li>
        <li><strong>Return</strong>The new access token and user in JSON, and the new refresh token in the cookie (replacing the old one).</li>
      </Steps>
      <p>The <code>code</code> values let the frontend tell “not logged in” apart from “token already used”.</p>

      <H2>logout</H2>
      <Code lang="python" file={VIEWS} code={AUTH.logout} lines />
      <Steps>
        <li><strong>CSRF check</strong><code>enforce_csrf(request)</code>.</li>
        <li><strong>Blacklist</strong>If the refresh cookie exists, <code>RefreshToken(…).blacklist()</code> adds it to <code>BlacklistedToken</code>, so it can never be used again. A <code>TokenError</code> (already expired or blacklisted) is ignored: there is nothing to revoke.</li>
        <li><strong>Delete the cookie</strong><code>delete_refresh_cookie(response)</code>.</li>
        <li><strong>Return</strong><Status code={200} /> <code>{'{"message": "Logout successful"}'}</code>.</li>
      </Steps>
      <Callout type="note">
        Logout blacklists the refresh token, not the access token. An access token that was already issued stays valid until its 10
        minutes end. The frontend forgets it at logout, so it is not sent again.
      </Callout>
      <p>
        The views exist, but no URL reaches them yet. Next: <L to="authentication/urls">URL routing and authentication URLs</L>.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Urls() {
  return (
    <>
      <H2>What is URL routing?</H2>
      <p>
        When a request arrives, Django must decide which view handles it. <strong>URL routing</strong> is the list of rules for that:
        “if the URL looks like this, call that function”. The list is called <code>urlpatterns</code>.
      </p>
      <p>
        This project has two URL files: one for the whole project (<code>config/urls.py</code>), one for the products app
        (<code>products/urls.py</code>). The authentication views are the first views we connect.
      </p>

      <H2>How Django finds a view</H2>
      <p>Example: <code>POST /api/login/</code></p>
      <Steps>
        <li><strong>Project URLs</strong><code>config/urls.py</code> (named by <code>ROOT_URLCONF</code> in settings) sees <code>api/</code> and passes the rest (<code>login/</code>) to the app.</li>
        <li><strong>App URLs</strong><code>products/urls.py</code> matches <code>login/</code>.</li>
        <li><strong>Call the view</strong>Django runs <code>login(request)</code>.</li>
        <li><strong>No match</strong>Django returns a 404 page.</li>
      </Steps>

      <H2>Project URLs</H2>
      <Code lang="python" file="backend/config/urls.py" code={CODE.rootUrls} lines mark={["path('api/'", 'static(']} />
      <ul>
        <li><code>admin</code>: Django’s admin site. <code>path</code> creates a URL rule; <code>include</code> hands a URL prefix to another URL file.</li>
        <li><code>settings</code>, <code>static</code>: used to serve uploaded images.</li>
        <li><code>path('admin/', …)</code>: the Django admin.</li>
        <li><code>path('api/', include('products.urls'))</code>: every URL starting with <code>api/</code> goes to the products app.</li>
        <li><code>if settings.DEBUG: urlpatterns += static(…)</code>: serves files from <code>MEDIA_ROOT</code> at <code>/media/…</code>, only while <code>DEBUG</code> is on. Product images use this in Part 3.</li>
      </ul>

      <H2>Authentication routes</H2>
      <p>
        <code>products/urls.py</code> holds every <code>/api/</code> route. The final file is shown below: the five authentication routes
        come first, and the five product routes are added below them in <L to="backend/urls">Part 3</L>.
      </p>
      <Code lang="python" file="backend/products/urls.py" code={CODE.appUrls} lines mark={["path('csrf/", "path('register/", "path('login/", "path('token/refresh/", "path('logout/"]} />
      <ul>
        <li>The five authentication views are imported from <code>views.py</code> together with the product views.</li>
        <li>Each <code>path()</code> connects a URL to a view function. The <code>name</code> is a label for the route.</li>
        <li><code>config/urls.py</code> includes this file under <code>api/</code>, so every route starts with <code>/api/</code> (see <L to="authentication/urls" s="project-urls">Project URLs</L> above).</li>
        <li>Always end URLs with <code>/</code>. A POST to a URL without the trailing slash fails.</li>
      </ul>

      <H2>Endpoint summary</H2>
      <Table head={['URL', 'Method', 'View', 'CSRF header', 'Success']} rows={[
        [<code>/api/csrf/</code>, <Method m="GET" />, <code>get_csrf_token</code>, 'No', <><Status code={200} /> csrfToken + cookie</>],
        [<code>/api/register/</code>, <Method m="POST" />, <code>register</code>, 'No', <><Status code={201} /> message + user</>],
        [<code>/api/login/</code>, <Method m="POST" />, <code>login</code>, 'Yes', <><Status code={200} /> access + user, refresh cookie</>],
        [<code>/api/token/refresh/</code>, <Method m="POST" />, <code>refresh_access_token</code>, 'Yes', <><Status code={200} /> access + user, new cookie</>],
        [<code>/api/logout/</code>, <Method m="POST" />, <code>logout</code>, 'Yes', <><Status code={200} /> message, cookie deleted</>],
      ]} />
      <p>None of these routes need an access token. Every product route does.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function ProtectingAndTesting() {
  return (
    <>
      <p>
        Login now creates tokens. This page explains how DRF uses the access token to protect endpoints, and how to test every
        authentication endpoint before any product code exists.
      </p>

      <H2>JWT authentication and permissions</H2>
      <p>Two settings in <L to="authentication/settings" s="rest-framework">REST_FRAMEWORK</L> do the work for every view:</p>
      <Table head={['Setting', 'Job', 'Answers']} rows={[
        [<code>DEFAULT_AUTHENTICATION_CLASSES</code>, <><code>JWTAuthentication</code> turns the access token into <code>request.user</code>.</>, 'Who is this?'],
        [<code>DEFAULT_PERMISSION_CLASSES</code>, <><code>IsAuthenticated</code> lets the request in only if there is a user.</>, 'May they continue?'],
      ]} />

      <H2>How product endpoints check the access token</H2>
      <p>
        The product views have <code>@permission_classes([IsAuthenticated])</code> and use the default
        <code> JWTAuthentication</code>. Before a product view runs, DRF does this:
      </p>
      <Steps>
        <li><strong>Read the header</strong><code>JWTAuthentication</code> looks for <code>Authorization: Bearer &lt;token&gt;</code>. No header: the user is anonymous.</li>
        <li><strong>Check the token</strong>It checks the signature (made with <code>SECRET_KEY</code>), the expiry, and that it is an <em>access</em> token. If not: <Status code={401} /> <code>"Given token not valid for any token type"</code>.</li>
        <li><strong>Load the user</strong>It reads <code>user_id</code> from the token and puts that user in <code>request.user</code>.</li>
        <li><strong>Check permission</strong><code>IsAuthenticated</code> lets the request through only if there is a user. Anonymous: <Status code={401} /> <code>"Authentication credentials were not provided."</code></li>
      </Steps>
      <p>The server stores no session for this. The signed token is the proof.</p>

      <H2>Protecting API endpoints</H2>
      <p>Our project uses three tools to decide which endpoints are open and which are protected:</p>
      <Table head={['Tool', 'Effect', 'Used on']} rows={[
        [<>The default <code>IsAuthenticated</code> in settings</>, 'Every view requires login, unless the view says otherwise. A new view you forget to configure is protected, not open.', 'Every view'],
        [<code>@permission_classes([IsAuthenticated])</code>, 'The same rule, written on the view itself, so the reader can see it without opening settings.py.', 'The five product views (Part 3)'],
        [<><code>@permission_classes([AllowAny])</code> + <code>@authentication_classes([])</code></>, <>Opens the view to everyone and skips token checking, so an expired <code>Authorization</code> header can’t block it.</>, <><code>get_csrf_token</code>, <code>register</code>, <code>login</code>, <code>refresh_access_token</code>, <code>logout</code></>],
      ]} />
      <p>An open view looks like this:</p>
      <Code lang="python" file={VIEWS} code={AUTH.getCsrfToken} mark={['@authentication_classes([])', '@permission_classes([AllowAny])']} />
      <p>A protected view looks like this. Every product view in Part 3 follows the same pattern:</p>
      <Code lang="python" file={VIEWS} code={CODE.getProducts} mark={['@permission_classes([IsAuthenticated])']} />
      <Callout type="note">
        Opening a view to everyone doesn’t mean it is unprotected. Login has a rate limit and a CSRF check, refresh and logout
        have a CSRF check, and registration validates every field.
      </Callout>

      <H2>Testing the authentication APIs</H2>
      <p>
        Test the authentication endpoints with Thunder Client before writing any product code. If you haven’t installed it, follow
        <L to="testing/thunder-client-setup"> Thunder Client setup</L> first. Thunder Client keeps the cookies it receives
        (<code>csrftoken</code> and <code>refresh_token</code>) and sends them back, just like a browser.
      </p>
      <p>
        For every <code>POST</code> except register, add the header <code>X-CSRFToken</code> with the <code>csrfToken</code> value from
        test 1. Run the tests in order:
      </p>
      <Table head={['#', 'Request', 'What to send', 'Expect']} rows={[
        ['1', <><Method m="GET" /> <code>/api/csrf/</code></>, '—', <><Status code={200} /> <code>{'{"csrfToken": "…"}'}</code></>],
        ['2', <><Method m="POST" /> <code>/api/register/</code></>, <>JSON: <code>username</code>, <code>email</code>, <code>password</code></>, <><Status code={201} /> “User registered successfully” and the user (no password)</>],
        ['3', <><Method m="POST" /> <code>/api/register/</code></>, 'The same JSON again', <><Status code={400} /> “A user with that username already exists.” and the same for email</>],
        ['4', <><Method m="POST" /> <code>/api/register/</code></>, <>A new user with password <code>12345678</code></>, <><Status code={400} /> “This password is too common.” “This password is entirely numeric.”</>],
        ['5', <><Method m="POST" /> <code>/api/login/</code></>, <>JSON: username, password, <em>without</em> the <code>X-CSRFToken</code> header</>, <><Status code={403} /> “CSRF Failed: CSRF token missing.”</>],
        ['6', <><Method m="POST" /> <code>/api/login/</code></>, 'Wrong password', <><Status code={401} /> “Invalid username or password”</>],
        ['7', <><Method m="POST" /> <code>/api/login/</code></>, 'Correct username and password', <><Status code={200} /> <code>message</code>, <code>access</code>, <code>user</code>; the Cookies tab shows <code>refresh_token</code></>],
        ['8', <><Method m="POST" /> <code>/api/token/refresh/</code></>, 'No body', <><Status code={200} /> a new <code>access</code> and <code>user</code>; <code>refresh_token</code> is replaced</>],
        ['9', <><Method m="POST" /> <code>/api/logout/</code></>, 'No body', <><Status code={200} /> “Logout successful”; the <code>refresh_token</code> cookie is removed</>],
        ['10', <><Method m="POST" /> <code>/api/token/refresh/</code></>, 'No body, after logout', <><Status code={401} /> <code>"code": "refresh_token_missing"</code></>],
        ['11', <><Method m="POST" /> <code>/api/login/</code></>, 'Send it 6 times within one minute', <><Status code={429} /> “Request was throttled…”</>],
      ]} />
      <ul>
        <li>Test 8 proves rotation: the refresh token in the cookie changes every time.</li>
        <li>The rate limit counts <em>every</em> login request from your IP address, including the failed ones in tests 5 and 6, so test 11 may trigger sooner.</li>
        <li>Copy the <code>access</code> value from test 7: you will paste it as a Bearer token when you test the product endpoints in Part 3.</li>
      </ul>
      <p>
        There is no protected endpoint to test yet. When Part 3 adds the product views, the tests for missing, broken and expired
        access tokens are in <L to="testing/testing-the-api" s="testing-unauthorized-requests">Testing unauthorized requests</L>.
      </p>
      <Callout type="tip" title="Part 2 is done">
        Authentication is complete. Next: <L to="backend/product-model">Part 3: Product CRUD</L>.
      </Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
function CompleteFlow() {
  return (
    <>
      <p>
        You have now built every frontend authentication file. This page shows how they all work together with the Django
        backend, following one user through the whole system. Each step names the frontend code, the request, and the backend
        code. Details are on the pages linked.
      </p>
      <Table head={['Frontend file', 'Its part in the flow']} rows={[
        [<code>api.js</code>, 'Sends every request, adds the access token and CSRF token, refreshes an expired token.'],
        [<code>authService.js</code>, 'One function per authentication endpoint.'],
        [<code>AuthContext.jsx</code>, 'Keeps the logged-in user and offers login, register and logout to every component.'],
        [<code>ProtectedRoute.jsx</code>, 'Sends visitors who are not logged in to /login.'],
        [<><code>Register.jsx</code>, <code>Login.jsx</code></>, 'The forms. They call the context and show errors.'],
        [<code>Navbar.jsx</code>, 'Shows who is logged in and the Log out button.'],
      ]} />
      <CompleteWorkflowDiagram />

      <H2>1–3. Registration</H2>
      <Steps>
        <li><strong>The user submits the form</strong><code>Register.jsx</code> checks the fields, then <code>register()</code> → <code>registerUser()</code> sends <code>POST /api/register/</code> with JSON <code>{'{ username, email, password }'}</code>.</li>
        <li><strong>The backend validates</strong>The <code>register</code> view runs <code>RegisterSerializer</code>: field rules, unique email, then the password validators. Errors return <Status code={400} />, and <code>Register.jsx</code> shows them under each field.</li>
        <li><strong>The user is created</strong><code>create_user()</code> hashes the password and saves the user. <Status code={201} />. The frontend goes to <code>/login</code> with “Account created. Please log in.”</li>
      </Steps>
      <p>Details: <L to="authentication/registration">Registration</L>, <L to="frontend/register-login" s="register-jsx">Register.jsx</L>.</p>

      <H2>4–6. Login</H2>
      <JwtFlowDiagram />
      <Steps>
        <li><strong>The user logs in</strong><code>Login.jsx</code> calls <code>login()</code> in <code>AuthContext</code>. It first sends <code>GET /api/csrf/</code>; Django sets the <code>csrftoken</code> cookie and returns the token, which <code>api.js</code> keeps in memory. Then <code>POST /api/login/</code> with the username and password, and the <code>X-CSRFToken</code> header.</li>
        <li><strong>The backend creates the tokens</strong>The <code>login</code> view checks the rate limit and CSRF, runs <code>authenticate()</code>, and creates a refresh and access token with <code>RefreshToken.for_user()</code>.</li>
        <li><strong>The frontend receives them</strong>The access token arrives in JSON; <code>loginUser()</code> stores it in the <code>accessToken</code> variable in <code>api.js</code>. The refresh token arrives as an HttpOnly cookie; the browser keeps it and JavaScript never sees it. <code>AuthContext</code> stores the user, and the app goes to <code>/dashboard</code>.</li>
      </Steps>

      <H2>7–8. Using protected endpoints</H2>
      <Steps>
        <li><strong>The frontend sends the access token</strong>The request interceptor in <code>api.js</code> adds <code>Authorization: Bearer &lt;access&gt;</code> to every request.</li>
        <li><strong>The backend verifies it</strong><code>JWTAuthentication</code> checks the signature and expiry and loads the user; <code>IsAuthenticated</code> lets the request in. See <L to="authentication/protecting-and-testing" s="how-product-endpoints-check-the-access-token">How product endpoints check the access token</L>.</li>
      </Steps>

      <H2>9. When the access token expires</H2>
      <RefreshFlowDiagram />
      <Steps>
        <li><strong>A request fails</strong>After 10 minutes the backend answers <Status code={401} />.</li>
        <li><strong>The interceptor refreshes</strong>The response interceptor calls <code>POST /api/token/refresh/</code>. The browser sends the refresh cookie; <code>api.js</code> adds <code>X-CSRFToken</code>.</li>
        <li><strong>The backend rotates</strong><code>refresh_access_token</code> checks the cookie, blacklists the old refresh token, and returns a new access token in JSON and a new refresh token in the cookie.</li>
        <li><strong>The request is retried</strong>with the new access token. The user notices nothing.</li>
      </Steps>
      <p>
        <strong>Page reload:</strong> reloading clears the memory, so the access token is gone. <code>AuthContext</code> calls the same refresh
        endpoint on startup, and the user stays logged in as long as the refresh cookie is valid.
      </p>

      <H2>Logout</H2>
      <LogoutFlowDiagram />
      <p>
        The Navbar’s button calls <code>logout()</code> → <code>logoutUser()</code> → <code>POST /api/logout/</code>. Django blacklists the refresh
        token and deletes the cookie. Then the frontend clears the access token and the user, and goes to <code>/login</code>.
      </p>

      <H2>10. When authentication fails</H2>
      <Table head={['Situation', 'Backend answer', 'What the frontend does']} rows={[
        ['Registration data breaks a rule', <><Status code={400} /> field errors</>, 'Shows each message under its field.'],
        ['Wrong username or password', <><Status code={401} /> “Invalid username or password”</>, 'Shows the message on the login form.'],
        ['More than 5 logins in a minute', <><Status code={429} /> “Request was throttled…”</>, 'Shows the message on the login form.'],
        ['CSRF token missing or old', <><Status code={403} /> “CSRF Failed: …”</>, 'Gets a new CSRF token and retries once.'],
        ['Access token missing, expired or invalid', <Status code={401} />, 'Refreshes once and retries the request.'],
        ['Refresh cookie missing, expired or already used', <><Status code={401} /> <code>refresh_token_…</code></>, <>Clears the session and shows “Your session has expired. Please log in again.” <code>ProtectedRoute</code> then redirects to <code>/login</code>.</>],
        ['Logout request fails', 'Network error or error status', 'Stays logged in and shows “Could not log out: …”.'],
        ['Backend not running', 'No response', <>Shows <code>SERVER_UNREACHABLE_MESSAGE</code>.</>],
      ]} />
    </>
  );
}

export default [
  { slug: 'authentication/settings', group: GROUP, title: 'Authentication Settings', nav: '1. Authentication settings', Body: Settings,
    lede: 'Every setting in settings.py that registration, login and tokens depend on.' },
  { slug: 'authentication/registration', group: GROUP, title: 'Registration', nav: '2–3. Registration serializer & view', Body: Registration,
    lede: 'How RegisterSerializer validates a new user and saves the password securely, and how the register view uses it.' },
  { slug: 'authentication/csrf-and-cookies', group: GROUP, title: 'CSRF and Cookie Helpers', nav: '4. CSRF & cookie helpers', Body: CsrfAndCookies,
    lede: 'The imports and helper functions at the top of views.py that the authentication views share.' },
  { slug: 'authentication/login-refresh-logout', group: GROUP, title: 'Login, JWT Tokens, Refresh and Logout', nav: '5–8. Login, JWT, refresh & logout', Body: LoginRefreshLogout,
    lede: 'How the views create, renew and revoke the JWT access and refresh tokens, and why the refresh token lives in an HttpOnly cookie.' },
  { slug: 'authentication/urls', group: GROUP, title: 'URL Routing and Authentication URLs', nav: '9. URL routing & auth URLs', Body: Urls,
    lede: 'How Django connects a URL to the right view, and which URL reaches which authentication view.' },
  { slug: 'authentication/protecting-and-testing', group: GROUP, title: 'Protecting Endpoints and Testing Authentication', nav: '10–12. Protecting & testing', Body: ProtectingAndTesting,
    lede: 'How JWT authentication and permissions protect endpoints, and how to test every authentication API.' },
  { slug: 'authentication/complete-flow', group: GROUP, title: 'The Complete Authentication Flow', nav: 'G. Complete authentication flow', Body: CompleteFlow,
    lede: 'How all the frontend authentication files work together with the Django backend: registration, login, protected requests, refresh, logout and failures.' },
];
