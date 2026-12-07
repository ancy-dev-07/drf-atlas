import {
  Callout, Chain, Code, Compare, H2, H3, L, Method, Mistakes, Steps, Table, Status,
} from '../../components/docs.jsx';
import { DjangoVsDrfDiagram, RequestLifecycleDiagram } from '../../diagrams/index.jsx';
import { CODE } from '../../lib/source.js';

const GROUP = 'Core Concepts';

/* ------------------------------------------------------------------ */
function DjangoVsDrf() {
  return (
    <>
      <H2>Django vs Django REST Framework</H2>
      <p>DRF is not a replacement for Django. It is an add-on.</p>
      <ul>
        <li><strong>Django</strong> handles URLs, the database, users and settings. On its own, it is built to return HTML pages.</li>
        <li><strong>DRF</strong> adds the tools an API needs: reading JSON, converting data to JSON, checking tokens, and returning JSON errors.</li>
      </ul>
      <Compare
        left={{ title: 'Django provides', body: <ul><li>URL routing</li><li>Models and the database</li><li>Users and password hashing</li><li>Settings and admin</li></ul> }}
        right={{ title: 'DRF adds', body: <ul><li><code>@api_view</code>, <code>Request</code>, <code>Response</code></li><li>Serializers</li><li>Parsers (JSON, forms, files)</li><li>Authentication and permissions</li></ul> }}
      />
      <p>
        We use DRF because it saves us from writing the same code in every view: request data is already parsed,
        serializers check the data, and errors are returned as JSON automatically.
      </p>
      <DjangoVsDrfDiagram />

      <H2>How DRF handles a request</H2>
      <p>
        In this project, DRF is switched on for a view by one line: the <code>@api_view</code> decorator. (A <em>decorator</em> is a
        line starting with <code>@</code> that adds behaviour to the function below it.)
      </p>
      <Code lang="python" file="backend/products/views.py" code={CODE.getProduct} mark={['@api_view', '@permission_classes']} />
      <p>Before this function runs, DRF has already:</p>
      <ol>
        <li><strong>Checked the token</strong>, to find out who the user is.</li>
        <li><strong>Checked permissions</strong>: <code>IsAuthenticated</code> means only logged-in users get through.</li>
        <li><strong>Checked the method</strong>: only <code>GET</code> is allowed here. Anything else gets <Status code={405} />.</li>
      </ol>
      <p>
        That’s why the function body is so short. It only does the part unique to this endpoint: find the product, convert it,
        return it. If the product doesn’t exist, <code>get_object_or_404</code> makes DRF return a JSON 404 error.
      </p>

      <H2>The request lifecycle</H2>
      <p>The <strong>lifecycle</strong> is the journey of one request through the project. Every request passes the same checkpoints, in the same order:</p>
      <RequestLifecycleDiagram />
      <Steps>
        <li><strong>Find the view</strong>Django matches the URL. No match → 404.</li>
        <li><strong>Check the token</strong>A broken or expired token → 401.</li>
        <li><strong>Check permission</strong>No token at all on a protected endpoint → 401.</li>
        <li><strong>Check the method</strong>Method not allowed → 405.</li>
        <li><strong>Read the body</strong>Wrong format (e.g. JSON where a file upload is expected) → 415.</li>
        <li><strong>Validate the data</strong>Invalid fields → 400.</li>
        <li><strong>Save and respond</strong>Success → 200 or 201 with JSON.</li>
      </Steps>
      <Callout type="tip" title="Use this to debug">
        A request stops at the first checkpoint that fails. If you get a 401, your data was never even looked at. Fix the
        token first, then check the next error.
      </Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
function HttpBasics() {
  return (
    <>
      <H2>What is an API?</H2>
      <p>
        An <strong>API</strong> (Application Programming Interface) is a way for one program to talk to another. A web API
        receives requests over the internet and answers with <strong>data</strong>, usually JSON, instead of web pages.
      </p>
      <p>The program that sends a request is the <strong>client</strong>. The program that answers is the <strong>server</strong> (our Django project).</p>
      <Chain label="Request and response" items={['Client sends a request', 'Django runs the code', 'Server sends a response']} />
      <p>Here is a real example: a client asks for product number 1.</p>
      <Code lang="http" file="A request and its response">{`
GET /api/products/1/ HTTP/1.1
Host: 127.0.0.1:8000
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

HTTP/1.1 200 OK
Content-Type: application/json

{"message": "Product retrieved successfully", "data": {"id": 1, "name": "Wireless Mouse", ...}}
`}</Code>
      <ul>
        <li><code>GET</code> means “I want to read something”. <code>/api/products/1/</code> says what: product 1.</li>
        <li><code>Authorization</code> carries the access token that proves the user is logged in.</li>
        <li><code>200 OK</code> means the request worked.</li>
        <li>The last line is the data, in JSON.</li>
      </ul>

      <H2>What is REST?</H2>
      <p>
        <strong>REST</strong> is a common style for designing APIs. It’s not something you install. It’s a set of habits that makes
        APIs predictable:
      </p>
      <ul>
        <li>The <strong>URL</strong> says <em>which thing</em> you want (e.g. <code>/api/products/1/</code>).</li>
        <li>The <strong>method</strong> says <em>what to do</em> with it (read, create, update, delete).</li>
        <li>The server answers with <strong>JSON</strong> and a <strong>status code</strong>.</li>
        <li>Each request carries everything the server needs. The server doesn’t remember you between requests, which is why every protected request sends a token.</li>
      </ul>
      <Table head={['You want to…', 'Method', 'URL']} rows={[
        ['See every product', <Method m="GET" />, <code>/api/products/</code>],
        ['See product 1', <Method m="GET" />, <code>/api/products/1/</code>],
        ['Add a new product', <Method m="POST" />, <code>/api/products/create/</code>],
        ['Change product 1', <><Method m="PUT" /> <Method m="PATCH" /></>, <code>/api/products/1/update/</code>],
        ['Remove product 1', <Method m="DELETE" />, <code>/api/products/1/delete/</code>],
      ]} />
      <Callout type="note">
        Strict REST would use one URL for all of these (e.g. <code>PUT /api/products/1/</code>). This project adds words like
        <code> create/</code> and <code>update/</code> so each view has its own URL. That’s easier to follow while learning.
      </Callout>

      <H2>HTTP methods</H2>
      <p>The <strong>method</strong> is the first word of every request. It tells the server what you want to do.</p>
      <Table head={['Method', 'Meaning', 'Used in this project for']} rows={[
        [<Method m="GET" />, 'Read data', 'Listing products, viewing one product'],
        [<Method m="POST" />, 'Create something, or perform an action', 'Create product, login'],
        [<Method m="PUT" />, 'Replace all fields', 'Updating a product completely'],
        [<Method m="PATCH" />, 'Change some fields', 'Updating part of a product'],
        [<Method m="DELETE" />, 'Remove data', 'Deleting a product'],
      ]} />
      <p>
        Login uses POST because it sends a password in the body. GET requests put data in
        the URL, where it can end up in logs. The difference between PUT and PATCH is explained in
        <L to="crud/update"> Update using PUT and PATCH</L>.
      </p>

      <H2>HTTP status codes</H2>
      <p>Every response has a three-digit <strong>status code</strong> that says how things went. The first digit tells you the most:</p>
      <ul>
        <li><strong>2xx</strong>: it worked.</li>
        <li><strong>4xx</strong>: your request was wrong (missing token, bad data, wrong URL). Fix the request.</li>
        <li><strong>5xx</strong>: the server crashed. Check the terminal running <code>runserver</code>.</li>
      </ul>
      <p>These are the codes the product endpoints return:</p>
      <Table head={['Code', 'Name', 'When you see it']} rows={[
        [<Status code={200} />, 'OK', 'List, view, update or delete worked'],
        [<Status code={201} />, 'Created', 'Create product worked'],
        [<Status code={400} />, 'Bad Request', 'The data you sent is invalid'],
        [<Status code={401} />, 'Unauthorized', 'No access token, or an invalid or expired one'],
        [<Status code={404} />, 'Not Found', 'The URL or the product doesn’t exist'],
        [<Status code={405} />, 'Method Not Allowed', 'Wrong method for this URL'],
        [<Status code={415} />, 'Unsupported Media Type', 'Wrong body format (e.g. JSON instead of a form)'],
        [<Status code={500} />, 'Internal Server Error', 'The code crashed'],
      ]} />
      <p>
        In the views, codes are written as named constants like <code>status.HTTP_201_CREATED</code>, which are easier to read than
        bare numbers. What to do about each error is in <L to="troubleshooting/http-errors">Troubleshooting</L>.
      </p>

      <H2>JSON</H2>
      <p>
        <strong>JSON</strong> is the text format APIs use to send data. Every language (JavaScript, Swift, Python…) can read it, so
        any client can use the API.
      </p>
      <Code lang="json" file="A product as JSON">{`
{
  "id": 1,
  "name": "Wireless Mouse",
  "description": "Ergonomic 2.4 GHz wireless mouse",
  "price": "25.99",
  "image": "/media/products/mouse.png",
  "created_at": "2026-11-21T14:40:12.481203Z"
}
`}</Code>
      <p>JSON looks like a Python dictionary, with a few differences:</p>
      <Table head={['', 'Python', 'JSON']} rows={[
        ['Strings', <><code>'Mouse'</code> or <code>"Mouse"</code></>, <>double quotes only: <code>"Mouse"</code></>],
        ['True / false', <><code>True</code>, <code>False</code></>, <><code>true</code>, <code>false</code></>],
        ['Nothing', <code>None</code>, <code>null</code>],
        ['Trailing comma', 'allowed', 'not allowed'],
      ]} />
      <H3>Things to notice in the product above</H3>
      <ul>
        <li><code>price</code> is text (<code>"25.99"</code>), so no precision is lost.</li>
        <li><code>created_at</code> is a date in UTC (the <code>Z</code> at the end).</li>
        <li><code>image</code> is a path; add <code>http://127.0.0.1:8000</code> in front to open it.</li>
      </ul>
      <p>
        Most endpoints receive JSON. Creating and updating products is different: they receive a <strong>form with a file</strong>,
        because JSON can’t carry an image. See <L to="image-upload/fundamentals">Image upload</L>.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function SerializersAndViews() {
  return (
    <>
      <p>Every endpoint is built from two pieces: a <strong>serializer</strong> that checks and converts data, and a <strong>view</strong> that handles the request.</p>

      <H2>Serializers</H2>
      <H3>What is a serializer?</H3>
      <p>A serializer is a class that converts data between JSON and Python objects, and checks incoming data before it is saved.</p>
      <Callout type="analogy">
        Think of a serializer as a shop assistant at the order desk. They check every incoming order before it goes to the
        warehouse, and write a clear receipt for every order going out.
      </Callout>

      <H3>Why do we need one?</H3>
      <p>
        <code>Product.objects.get(id=1)</code> gives you a Python object. JSON can’t hold Python objects, only simple values like text
        and numbers. Some field values are also not JSON-friendly: the price is a <code>Decimal</code> and the date is a
        <code> datetime</code>. The serializer decides how each one becomes JSON.
      </p>

      <H3>How does it work?</H3>
      <p>A serializer works in two directions.</p>
      <p><strong>Going out (serialization):</strong> object → JSON.</p>
      <Chain label="Serialization" items={['Product object', 'ProductSerializer(product)', 'serializer.data', 'JSON']} />
      <p><strong>Coming in (deserialization):</strong> JSON → checked data → saved object.</p>
      <Chain label="Deserialization" items={['request.data', 'ProductSerializer(data=…)', 'is_valid()', 'save()', 'Product row']} />

      <H3>is_valid() and validated_data</H3>
      <p>
        <strong>Validation</strong> means checking the rules: required fields are present, the name is at most 100 characters, the
        price is a number, the image is a real picture.
      </p>
      <p>
        <code>serializer.is_valid()</code> runs every check and returns <code>True</code> or <code>False</code>. If it passes,
        <code> serializer.validated_data</code> holds the cleaned values:
      </p>
      <Code lang="text" file="Illustration: validated_data after a valid create request">{`
{
    'name': 'Wireless Mouse',
    'description': 'Ergonomic 2.4 GHz wireless mouse',
    'price': Decimal('25.99'),
    'image': <InMemoryUploadedFile: mouse.png (image/png)>
}
`}</Code>
      <p>
        The price is now a <code>Decimal</code>, and <code>id</code> and <code>created_at</code> are missing because clients can’t set
        them. If validation fails, <code>serializer.errors</code> holds the messages instead, for example
        <code> {'{"price": ["A valid number is required."]}'}</code>.
      </p>

      <H3>save(): create() or update()</H3>
      <p><code>serializer.save()</code> writes to the database. Which one it does depends on how you created the serializer:</p>
      <Code lang="python" file="The three ways views.py constructs serializers">{`
# 1. Create: only incoming data  →  save() calls create()
ProductSerializer(data=request.data)

# 2. Read: only an instance (or a queryset with many=True)  →  use .data
ProductSerializer(product)
ProductSerializer(products, many=True)

# 3. Update: instance + data  →  save() calls update()
ProductSerializer(product, data=request.data, partial=partial)
`}</Code>
      <ul>
        <li><strong>Only data</strong> → <code>save()</code> creates a new product.</li>
        <li><strong>An existing product + data</strong> → <code>save()</code> updates that product.</li>
        <li><strong>Only a product</strong> → nothing to save; read <code>serializer.data</code> to get JSON.</li>
      </ul>
      <p>The project’s actual serializers are explained in <L to="backend/serializers">Serializers and validation</L>.</p>

      <H2>API views</H2>
      <H3>What is an API view?</H3>
      <p>
        An <strong>API view</strong> is the function that runs when a request reaches a URL. It is like a manager: it asks the
        serializer to check the data, saves it, and sends back a response.
      </p>
      <Code lang="python" file="backend/products/views.py" code={CODE.createProduct} mark={['@api_view', '@permission_classes', '@parser_classes']} />

      <H3>The important parts</H3>
      <ul>
        <li><strong><code>@api_view(['POST'])</code></strong> turns the function into a DRF view and allows only POST.</li>
        <li><strong><code>@permission_classes</code></strong> says who may call it (here: logged-in users).</li>
        <li><strong><code>@parser_classes</code></strong> says which body formats it accepts (here: forms with files).</li>
        <li><strong><code>request.data</code></strong> is the data the client sent, already parsed. No need to read raw JSON yourself.</li>
        <li><strong><code>Response(data, status=…)</code></strong> sends data back as JSON with a status code.</li>
      </ul>

      <H3>The pattern every write view follows</H3>
      <Steps>
        <li><strong>Build a serializer</strong>with <code>request.data</code>.</li>
        <li><strong>Validate</strong>with <code>is_valid()</code>.</li>
        <li><strong>Save</strong>with <code>save()</code>.</li>
        <li><strong>Respond</strong>with the data and 201, or with the errors and 400.</li>
      </Steps>
      <Callout type="impl" title="Why function-based views?">
        DRF also has shortcut classes (generic views, ViewSets) that hide these steps. This project writes each step by hand so
        you can see exactly what happens. The views are explained one by one in <L to="backend/views">Function-based views</L>.
      </Callout>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        [<code>You must call `.is_valid()` before calling `.save()`</code>, 'save() was called before checking the data.', 'Call is_valid() first.'],
        [<>Error on <code>request.data</code></>, <>The function is missing <code>@api_view</code>.</>, <>Add <code>@api_view([...])</code> as the top decorator.</>],
        ['A list endpoint crashes', <>A list was passed without <code>many=True</code>.</>, <code>ProductSerializer(products, many=True)</code>],
        ['An update creates a new product', 'The existing product wasn’t passed to the serializer.', <code>ProductSerializer(product, data=…)</code>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function AuthVsAuthz() {
  return (
    <>
      <H2>Two different questions</H2>
      <Compare
        left={{ title: 'Authentication: who are you?', body: <p>Checking identity. Here, DRF reads the token and finds the user. If it fails: <strong>401</strong>.</p> }}
        right={{ title: 'Authorization: what may you do?', body: <p>Checking access. Permission rules decide if this user may continue. If they fail: <strong>403</strong> (or 401 if you aren’t logged in).</p> }}
      />
      <Callout type="analogy">
        At a hotel, the front desk checks your ID and gives you a key card. That’s authentication. The key card opens your
        room but not other rooms. That’s authorization.
      </Callout>

      <H2>How this project sets them up</H2>
      <p>The defaults are in <code>settings.py</code> and apply to every view:</p>
      <Code lang="python" file="backend/config/settings.py" code={CODE.restFramework} mark={['JWTAuthentication', 'IsAuthenticated']} />
      <ul>
        <li><code>JWTAuthentication</code>: find the user from the access token in the <code>Authorization</code> header.</li>
        <li><code>IsAuthenticated</code>: by default, only logged-in users are allowed.</li>
        <li><code>DEFAULT_THROTTLE_RATES</code>: a limit on login attempts, used by the login view.</li>
      </ul>
      <p>
        Every product endpoint uses these defaults, so all of them need a valid access token. The authentication endpoints
        (<code>/api/csrf/</code>, <code>/api/register/</code>, <code>/api/login/</code>, <code>/api/token/refresh/</code>,
        <code>/api/logout/</code>) are open to everyone and protected in other ways; see <L to="authentication/settings" s="rest-framework">Authentication Settings</L>.
      </p>

      <H2>What’s not covered yet</H2>
      <p>
        <code>IsAuthenticated</code> only checks that you are logged in. Any logged-in user can edit or delete <em>any</em> product.
        See <L to="best-practices/improvements" s="permissions">Permissions</L> for how to change that.
      </p>
    </>
  );
}

export default [
  { slug: 'core-concepts/django-vs-drf', group: GROUP, title: 'Django, DRF and the Request Lifecycle', nav: 'Django vs DRF & lifecycle', Body: DjangoVsDrf,
    lede: 'What DRF adds to Django, and the checkpoints every request passes through.' },
  { slug: 'core-concepts/http', group: GROUP, title: 'REST, HTTP and JSON', nav: 'REST, HTTP & JSON', Body: HttpBasics,
    lede: 'The basic vocabulary of every API call: REST, methods, status codes and JSON.' },
  { slug: 'core-concepts/serializers-and-views', group: GROUP, title: 'Serializers and API Views', Body: SerializersAndViews,
    lede: 'The two building blocks of every endpoint: serializers check and convert data, views handle the request.' },
  { slug: 'core-concepts/auth-vs-authz', group: GROUP, title: 'Authentication vs Authorization', Body: AuthVsAuthz,
    lede: 'Who you are versus what you may do, and how the project sets up both.' },
];
