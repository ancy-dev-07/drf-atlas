import { Callout, Code, H2, L, Steps } from '../../components/docs.jsx';

const GROUP = 'Troubleshooting';

/**
 * A consistent problem block: what it means → typical response → causes → fixes.
 * Sub-headings are plain h4s so they don't repeat in the table of contents.
 */
function P(props) {
  const base = props.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return (
    <>
      <H2 id={base}>{props.title}</H2>
      {props.meaning && <p><strong>What it means:</strong> {props.meaning}</p>}
      {props.children}
      {props.response && <Code lang={props.lang || 'json'} file={props.file || 'Typical response'} code={props.response} />}
      <h4>Common causes</h4>
      <ul>{props.causes.map((c, i) => <li key={i}>{c}</li>)}</ul>
      <h4>How to fix it</h4>
      <ul>{props.fixes.map((f, i) => <li key={i}>{f}</li>)}</ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
function HttpErrors() {
  return (
    <>
      <H2>How to debug any error</H2>
      <p>Error messages are the API telling you what’s wrong. Follow these steps:</p>
      <Steps>
        <li><strong>Read the status code</strong>It tells you which <L to="core-concepts/django-vs-drf" s="the-request-lifecycle">checkpoint</L> failed.</li>
        <li><strong>Read the body</strong>It usually names the exact problem.</li>
        <li><strong>Check what you sent</strong>Method, URL (with trailing slash), Auth tab, Body type (JSON or Form).</li>
        <li><strong>For a 500, read the terminal</strong>The <code>runserver</code> window shows the Python error.</li>
      </Steps>

      <P title="400 Bad Request"
        meaning="The data you sent breaks a rule."
        file="400 · serializer validation"
        response={`{
  "price": [
    "Ensure that there are no more than 2 decimal places."
  ],
  "image": [
    "No file was submitted."
  ]
}`}
        causes={[
          'A field is missing or invalid. Each key in the response names a field that failed.',
          'Broken JSON: single quotes or a trailing comma.',
          'A Content-Type header was typed by hand for a file upload.',
        ]}
        fixes={[
          'Fix the fields named in the response.',
          'Use double quotes in JSON and remove trailing commas.',
          'For PUT, send all four fields, including the image.',
          'Remove any Content-Type header you added yourself.',
        ]}
      />

      <P title="401 Unauthorized"
        meaning="The server doesn’t know who you are: no token, or a token that doesn’t work."
        file="401 · no token"
        response={`{
  "detail": "Authentication credentials were not provided."
}`}
        causes={[
          'No token was sent, or the header is missing the word “Bearer”.',
          <>The token expired or was cut off. The response says which in <code>messages</code>.</>,
        ]}
        fixes={[
          'Log in again and paste the new access token into Auth → Bearer.',
        ]}
      />

      <P title="403 Forbidden"
        meaning="The server knows who you are, but won’t let you do this."
        causes={[
          'The product endpoints never return 403: their only rule is “be logged in”, and failing it gives 401.',
          <>On <code>/api/login/</code>, a 403 “CSRF Failed” means the <code>X-CSRFToken</code> header is missing or wrong (see <L to="testing/thunder-client-setup" s="setting-bearer-authentication">Setting Bearer authentication</L>).</>,
          'You would also see 403 if you add stricter permissions later, such as “only the owner can edit”.',
        ]}
        fixes={[
          'Check that the URL is an API endpoint, with a trailing slash.',
          'If you added permissions, check that the user meets them.',
        ]}
      />

      <P title="404 Not Found"
        meaning="What you asked for doesn’t exist: either the URL, or the product."
        file="404 · DRF view"
        response={`{
  "detail": "No Product matches the given query."
}`}
        causes={[
          <><strong>JSON 404:</strong> the URL is right, but no product has that id.</>,
          <><strong>HTML 404 page:</strong> the URL is wrong, e.g. a typo, or <code>/api/token/</code> instead of <code>/api/login/</code>.</>,
          <><code>/media/…</code> 404: <code>DEBUG</code> is off, or the file doesn’t exist.</>,
        ]}
        fixes={[
          <>Run <code>GET /api/products/</code> to see which ids exist.</>,
          <>Compare your URL with the <L to="api/overview">endpoint list</L>.</>,
        ]}
      />

      <P title="415 Unsupported Media Type"
        meaning="You sent the body in a format this endpoint can’t read."
        response={`{
  "detail": "Unsupported media type \\"application/json\\" in request."
}`}
        causes={['JSON was sent to create or update a product. Those only accept forms.']}
        fixes={['Use Body → Form in Thunder Client, -F in curl, or FormData in JavaScript.']}
      />

      <H2>Other codes</H2>
      <ul>
        <li><strong>405 Method Not Allowed:</strong> wrong method, e.g. <code>GET /api/products/create/</code> → <code>{'{"detail": "Method \\"GET\\" not allowed."}'}</code>.</li>
        <li><strong>500 Internal Server Error:</strong> the code crashed. Check the <code>runserver</code> terminal.</li>
      </ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
function CommonProblems() {
  return (
    <>
      <p>Specific problems you’re likely to meet, in the order you’ll probably meet them.</p>

      <P title="Invalid credentials"
        meaning="Login didn’t accept the username and password."
        file="POST /api/login/ · 401"
        response={`{
  "detail": "No active account found with the given credentials"
}`}
        causes={[
          'Wrong username or password (both are case-sensitive).',
          'The user doesn’t exist in this database.',
        ]}
        fixes={['Register again, or create a user with python manage.py createsuperuser.']}
      />

      <P title="Too many login attempts"
        meaning="Login allows at most 5 attempts per minute from one computer."
        file="POST /api/login/ · 429"
        response={`{
  "detail": "Request was throttled. Expected available in 55 seconds."
}`}
        causes={['More than 5 login attempts within one minute (successful ones count too).']}
        fixes={['Wait the number of seconds shown, then try again.']}
      />

      <P title="Expired access token"
        meaning="Your access token’s 10 minutes are over. This is normal."
        file="Any protected endpoint · 401"
        response={`{
  "detail": "Given token not valid for any token type",
  "code": "token_not_valid",
  "messages": [
    {
      "token_class": "AccessToken",
      "token_type": "access",
      "message": "Token is expired"
    }
  ]
}`}
        causes={['More than 10 minutes have passed since the token was created.']}
        fixes={['Log in again and paste the new access token into Auth → Bearer.']}
      />

      <P title="Missing Bearer token"
        meaning="Your request had no token the server could find."
        file="401"
        response={`{
  "detail": "Authentication credentials were not provided."
}`}
        causes={[
          'The Auth tab is set to “No Auth”.',
          <>The header is <code>Authorization: eyJ…</code> without the word <code>Bearer</code>. The server ignores it.</>,
          <>The header is <code>Bearer</code> with no token: you get <code>"Authorization header must contain two space-delimited values"</code>.</>,
        ]}
        fixes={['Use Auth → Bearer and paste only the token.']}
      />

      <P title="Multipart upload problems"
        meaning="The create or update request isn’t in the form format the server expects."
        causes={[
          'Body is set to JSON → 415.',
          <>The file field isn’t named <code>image</code>, or was added as text → <code>{'"image": ["No file was submitted."]'}</code>.</>,
          'A field name is misspelled (e.g. “Price”) → “This field is required.”',
        ]}
        fixes={[
          'Body → Form, Files on, image as a file.',
          'Use lower-case names: name, description, price, image.',
        ]}
      />

      <P title="Image validation errors"
        meaning="The file arrived but broke an image rule."
        file="400"
        response={`{
  "image": [
    "Upload a valid image. The file you uploaded was either not an image or a corrupted image."
  ]
}`}
        causes={[
          <><code>Upload a valid image…</code>: it isn’t a real image.</>,
          <><code>Image size should not exceed 2 MB</code>: it’s too big.</>,
          <><code>Only JPG, JPEG and PNG images are allowed</code>: wrong file type.</>,
        ]}
        fixes={['Use a PNG or JPEG under 2 MB.']}
      />

      <P title="Migration errors" lang="text"
        meaning="The database tables don’t match the code."
        file="Typical errors"
        response={`django.db.utils.OperationalError: no such table: products_product
django.db.utils.OperationalError: no such table: token_blacklist_outstandingtoken`}
        causes={[
          'Migrations haven’t been applied.',
          'You added a required field to a model that already has data.',
        ]}
        fixes={[
          <>Run <code>python manage.py migrate</code> in <code>backend/</code>.</>,
          'For a new required field, give it a default value when Django asks.',
        ]}
      >
        <p>Remember: <code>makemigrations</code> writes the change, <code>migrate</code> applies it. You need both.</p>
      </P>

      <P title="Commands fail from the repository root" lang="text"
        meaning="manage.py was run from the wrong folder."
        response={`ModuleNotFoundError: No module named 'backend.settings'`}
        causes={['The manage.py in the root folder points to settings that don’t exist.']}
        fixes={[<>Run <code>cd backend</code> first.</>]}
      />

      <Callout type="tip">For any 500 error, the last line of the error in the <code>runserver</code> terminal tells you what went wrong.</Callout>
    </>
  );
}

export default [
  { slug: 'troubleshooting/http-errors', group: GROUP, title: 'HTTP Errors', nav: '400 · 401 · 403 · 404 · 415', Body: HttpErrors,
    lede: 'How to debug any error, and what each status code means.' },
  { slug: 'troubleshooting/common-problems', group: GROUP, title: 'Common Problems', Body: CommonProblems,
    lede: 'Quick fixes for the problems you’re most likely to hit.' },
];
