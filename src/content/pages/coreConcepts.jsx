import {
  Callout, Chain, Code, Compare, Figure, H2, H3, L, Method, Steps, Table, Status,
} from '../../components/docs.jsx';
import { DjangoVsDrfDiagram, RequestLifecycleDiagram } from '../../diagrams/index.jsx';
import { Flow } from '../../diagrams/primitives.jsx';
import { CODE, AUTH, FRONT } from '../../lib/source.js';

const GROUP = 'Core Concepts';

/** "Why this step is needed" line used by the lifecycle steps. */
const Why = ({ children }) => <p><strong>Why this step is needed:</strong> {children}</p>;

/* ------------------------------------------------------------------ */
function DjangoVsDrf() {
  return (
    <>
      <H2>Django vs Django REST Framework</H2>
      <p>DRF is not a replacement for Django. It is an add-on built on top of it.</p>
      <ul>
        <li><strong>Django</strong> handles URLs, the database, users, and settings. On its own, Django can also return JSON (for example with <code>JsonResponse</code>) and build APIs without DRF, though it is primarily designed around returning HTML pages.</li>
        <li><strong>DRF</strong> adds dedicated API tools—serializers, API views, authentication, permissions, and browsable API support—so building and maintaining REST APIs takes much less repetitive code.</li>
      </ul>
      <Compare
        left={{ title: 'Django provides', body: <ul><li>URL routing</li><li>Models and the database</li><li>Users and password hashing</li><li>Settings and admin</li></ul> }}
        right={{ title: 'DRF adds', body: <ul><li><code>@api_view</code>, <code>Request</code>, <code>Response</code></li><li>Serializers and validation</li><li>Parsers (JSON, forms, files)</li><li>Authentication, permissions, and browsable API</li></ul> }}
      />
      <p>
        We use DRF in our Product Catalogue because request data is parsed automatically, serializers validate and format data,
        authentication runs before the view, and errors come back as clean JSON.
      </p>

      <H2>How DRF fits into Django</H2>
      <p>
        When a request arrives, Django still handles server startup, middleware, and URL routing first. DRF steps in right
        before your view runs to inspect the request, check authentication and permissions, and convert your response into JSON.
      </p>
      <DjangoVsDrfDiagram />

      <H2>Understanding the API request lifecycle</H2>
      <p>
        The <strong>request lifecycle</strong> is the journey of one request from the browser, through Django and DRF, and back
        to the screen. Below is one real request from our project: the <strong>Products page</strong> in React asking Django for
        the list of products.
      </p>
      <Chain label="The journey of GET /api/products/" items={[
        'Products.jsx', 'api.js (Axios)', 'Django (runserver)', 'Middleware', 'config/urls.py', 'products/urls.py',
        '@api_view checks', 'get_products view', 'Model + database', 'ProductSerializer', 'Response (JSON)', 'Back to React',
      ]} />

      <H3>Step 1: The frontend sends the request</H3>
      <p>
        When the Products page loads, <code>Products.jsx</code> calls <code>getProducts()</code> from <code>productService.js</code>,
        which calls <code>api.get('products/')</code>. Our shared Axios instance (<code>api.js</code>) adds the backend base URL
        and attaches the <code>Authorization: Bearer &lt;access token&gt;</code> header:
      </p>
      <Code lang="http" file="What the browser sends">{`
GET /api/products/ HTTP/1.1
Host: localhost:8000
Origin: http://localhost:5173
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
`}</Code>
      <Why>React runs in the browser and cannot read SQLite directly, so it asks the backend for data over HTTP.</Why>

      <H3>Step 2: Django receives the request</H3>
      <p>
        <code>python manage.py runserver</code> listens on port 8000. When the HTTP text arrives, Django turns it into a Python
        <code> HttpRequest</code> object with attributes such as <code>request.method</code>, <code>request.path</code>,
        <code> request.headers</code>, and <code>request.COOKIES</code>.
      </p>
      <Why>Python views work with a structured <code>HttpRequest</code> object instead of parsing raw network text.</Why>

      <H3>Step 3: Middleware runs</H3>
      <p>
        Before any view runs, the request passes through each class listed in <code>MIDDLEWARE</code> in order:
      </p>
      <Code lang="python" file="backend/config/settings.py" code={CODE.middleware} mark={['CorsMiddleware', 'CsrfViewMiddleware']} />
      <ul>
        <li><code>CorsMiddleware</code> checks the <code>Origin</code> header (<code>http://localhost:5173</code>) and adds CORS headers to the response so the browser allows React to read it.</li>
        <li><code>CsrfViewMiddleware</code> skips our API views because DRF marks <code>@api_view</code> functions exempt (cookie-based auth views enforce CSRF manually in <L to="authentication/csrf-and-cookies">CSRF and Cookie Helpers</L>).</li>
        <li>The remaining middleware handles security headers, sessions, URL normalization, and clickjacking protection.</li>
      </ul>
      <Callout type="note" title="Why the browser sometimes sends an OPTIONS preflight request">
        React runs on <code>http://localhost:5173</code> and Django runs on <code>http://localhost:8000</code>—two different origins.
        When a cross-origin request includes a custom header like <code>Authorization</code> (or uses methods like <code>PUT</code>,
        <code>PATCH</code>, or <code>DELETE</code>), the browser first sends a small <code>OPTIONS</code> <strong>preflight</strong> request
        asking the server for permission. <code>CorsMiddleware</code> checks <code>CORS_ALLOWED_ORIGINS</code> and answers that
        <code> OPTIONS</code> request directly. Only after the browser receives an allowed preflight response does it send the actual
        <code> GET</code>, <code>POST</code>, <code>PUT</code>, or <code>DELETE</code> request.
      </Callout>
      <Why>Shared checks that apply to every request live in one place instead of inside every view.</Why>

      <H3>Step 4: URL routing finds the view</H3>
      <p>
        Django matches <code>/api/products/</code> starting from <code>ROOT_URLCONF = 'config.urls'</code>:
      </p>
      <Steps>
        <li><strong>config/urls.py</strong><code>path('api/', include('products.urls'))</code> matches <code>api/</code> and passes <code>products/</code> to the app’s URL file.</li>
        <li><strong>products/urls.py</strong><code>path('products/', get_products, …)</code> matches, pointing Django to <code>get_products(request)</code>.</li>
        <li><strong>No match?</strong>Django stops and returns <Status code={404} />.</li>
      </Steps>
      <Why>Routing maps each URL path to the Python function that handles it (see <L to="authentication/urls">URL routing</L>).</Why>

      <H3>Step 5: @api_view runs DRF’s checks</H3>
      <p>
        <code>get_products</code> is decorated with <code>@api_view(['GET'])</code>. Before your function body executes, DRF wraps
        <code>HttpRequest</code> in a DRF <code>Request</code> and runs its security and method checks:
      </p>
      <Steps>
        <li><strong>Authentication</strong><code>JWTAuthentication</code> reads the <code>Authorization</code> header and sets <code>request.user</code>. Invalid or expired token → <Status code={401} />.</li>
        <li><strong>Permission</strong><code>IsAuthenticated</code> requires a logged-in user. Missing token → <Status code={401} />.</li>
        <li><strong>Throttling</strong>Only login has a rate limit in our project (too many attempts → <Status code={429} />).</li>
        <li><strong>Method</strong>Only <code>GET</code> is listed here, so sending <code>POST</code> returns <Status code={405} />.</li>
      </Steps>
      <Why>Authentication and permissions run automatically before any view code touches the database.</Why>

      <H3>Step 6: The view runs and talks to the database</H3>
      <Code lang="python" file="backend/products/views.py" code={CODE.getProducts} lines mark={['Product.objects.all()', 'ProductSerializer(products, many=True)', 'return Response(']} />
      <p>
        <code>Product.objects.all()</code> uses the Django model to query every row in the products table and return Python
        <code> Product</code> objects.
      </p>
      <Why>The view contains the logic specific to this endpoint: which data to fetch or change.</Why>

      <H3>Step 7: The serializer converts the data</H3>
      <p>
        <code>ProductSerializer(products, many=True)</code> converts each <code>Product</code> object into plain JSON-friendly
        fields inside <code>serializer.data</code>. For requests that send data (like creating a product), the serializer works in
        reverse to validate input before saving.
      </p>
      <Why>Python model objects cannot travel directly over HTTP; serializers bridge models and JSON (see <L to="core-concepts/serializers-and-views">Serializers and API Views</L>).</Why>

      <H3>Step 8: The response is built</H3>
      <p>
        <code>Response({'{'}"message": …, "data": serializer.data{'}'}, status=status.HTTP_200_OK)</code> renders the dictionary into
        JSON and sets <code>Content-Type: application/json</code>. On the way back out, <code>CorsMiddleware</code> adds the CORS headers:
      </p>
      <Code lang="http" file="What Django sends back">{`
HTTP/1.1 200 OK
Content-Type: application/json
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Credentials: true

{"message": "Products retrieved successfully", "data": [{"id": 1, "name": "Wireless Mouse", ...}]}
`}</Code>
      <Why>JSON and HTTP status codes give any client a predictable response format.</Why>

      <H3>Step 9: React receives the response</H3>
      <p>
        Notice how the two frontend files work together with Django’s <code>{'{ message, data }'}</code> response:
      </p>
      <ol>
        <li>
          In <code>productService.js</code>, <code>getProducts()</code> calls <code>api.get('products/')</code> and returns
          Axios’s <code>response.data</code>—which is Django’s JSON body (<code>{'{ message: "...", data: [...] }'}</code>).
        </li>
        <li>
          In <code>Products.jsx</code>, <code>const response = await getProducts()</code> receives that JSON body, and
          <code> setProducts(response.data)</code> extracts the array inside Django’s <code>"data"</code> field so React can render the product list.
        </li>
      </ol>
      <Code lang="javascript" file="frontend/src/services/productService.js (getProducts)">{`
export const getProducts = async () => {
  const response = await api.get('products/');
  return response.data;
};
`}</Code>
      <Code lang="jsx" file="frontend/src/pages/Products.jsx" code={FRONT.productsState} mark={['getProducts()', 'setProducts(response.data)']} />
      <Why>Unwrapping Axios’s response in the service layer and storing the product array in React state keeps components clean and updates the UI.</Why>

      <Callout type="tip" title="If the access token has expired">
        At step 5, DRF returns <Status code={401} />. Axios’s response interceptor in <code>api.js</code> catches that 401,
        requests a fresh token from <code>/api/token/refresh/</code>, and retries the request automatically (explained in
        <L to="frontend/refresh-logout" s="response-interceptor-recovering-from-errors"> Response interceptor</L>).
      </Callout>

      <H2>How DRF handles a request</H2>
      <p>
        Here is another view from our project—fetching one product by ID—showing how compact a DRF view becomes:
      </p>
      <Code lang="python" file="backend/products/views.py" code={CODE.getProduct} mark={['@api_view', '@permission_classes', 'Response(']} />
      <p>Five DRF building blocks make this short function work:</p>
      <ul>
        <li><strong><code>@api_view(['GET'])</code>:</strong> Wraps the function as a DRF API view and rejects unsupported HTTP methods with <Status code={405} />.</li>
        <li><strong><code>Request</code>:</strong> Replaces Django’s basic <code>HttpRequest</code> with DRF’s <code>request</code>, giving you parsed <code>request.data</code> and authenticated <code>request.user</code>.</li>
        <li><strong>Authentication:</strong> Our default <code>JWTAuthentication</code> reads the Bearer token from the header before the view runs.</li>
        <li><strong>Permissions:</strong> <code>@permission_classes([IsAuthenticated])</code> blocks unauthenticated requests with <Status code={401} />.</li>
        <li><strong><code>Response</code>:</strong> Converts the Python dictionary from <code>ProductSerializer</code> into JSON and attaches the HTTP status code.</li>
      </ul>

      <H2 id="the-request-lifecycle">Request lifecycle diagram and common HTTP errors</H2>
      <p>
        For quick revision, here is the full checkpoint order every request passes through and the status code returned when a checkpoint fails:
      </p>
      <RequestLifecycleDiagram />
      <Steps>
        <li><strong>Find the view</strong>URL does not match any route → <Status code={404} />.</li>
        <li><strong>Check the token</strong>Invalid or expired JWT → <Status code={401} />.</li>
        <li><strong>Check permission</strong>No token on a protected endpoint → <Status code={401} />.</li>
        <li><strong>Check the method</strong>HTTP method not listed in <code>@api_view</code> → <Status code={405} />.</li>
        <li><strong>Read the body</strong>Wrong format (for example, JSON sent to a multipart image upload endpoint) → <Status code={415} />.</li>
        <li><strong>Validate the data</strong>Serializer validation fails → <Status code={400} />.</li>
        <li><strong>Save and respond</strong>All checks pass → <Status code={200} /> or <Status code={201} /> with JSON.</li>
      </Steps>

      <H2>Debugging API requests</H2>
      <p>
        Because a request stops at the <strong>first</strong> checkpoint that fails, the HTTP status code tells you immediately where
        to look:
      </p>
      <ul>
        <li>If you get <Status code={401} />, your view function and serializer never ran—check that you sent a valid <code>Authorization: Bearer &lt;token&gt;</code> header.</li>
        <li>If you get <Status code={405} />, check that your HTTP method matches the view’s <code>@api_view([...])</code> list.</li>
        <li>If you get <Status code={415} />, check your request <code>Content-Type</code> (for example, use <code>multipart/form-data</code> instead of JSON when uploading a product image).</li>
        <li>If you get <Status code={400} />, the request reached the serializer—read the returned field errors to see what failed validation.</li>
      </ul>
      <p>
        See <L to="troubleshooting/http-errors">HTTP Errors</L> for a full error guide, or test endpoints step by step in{' '}
        <L to="testing/thunder-client-setup">Thunder Client</L>.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function HttpBasics() {
  return (
    <>
      <H2>What is an API?</H2>
      <p>
        An <strong>API</strong> (Application Programming Interface) is a defined way for one program to talk to another. A web API
        listens for requests over the network and returns structured <strong>data</strong> (usually JSON) instead of HTML web pages.
      </p>
      <p>
        In our <strong>Product Catalogue</strong> project, the React frontend runs in the browser and the Django backend runs on the
        server. React cannot query <code>db.sqlite3</code> or call Python functions directly—so frontend and backend communicate through
        an API. The program that sends a request is the <strong>client</strong> (React or Thunder Client), and the program that
        answers is the <strong>server</strong> (our Django + DRF backend).
      </p>
      <Chain label="Request and response" items={['Client sends a request', 'Django + DRF process it', 'Server sends a JSON response']} />
      <p>Here is a real example from our project: a client requests product number 1.</p>
      <Code lang="http" file="A request and its response">{`
GET /api/products/1/ HTTP/1.1
Host: 127.0.0.1:8000
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

HTTP/1.1 200 OK
Content-Type: application/json

{"message": "Product retrieved successfully", "data": {"id": 1, "name": "Wireless Mouse", ...}}
`}</Code>
      <ul>
        <li><code>GET</code> tells the server what to do (read data), and <code>/api/products/1/</code> names which product to fetch.</li>
        <li><code>Authorization</code> carries the JWT access token proving the user is signed in.</li>
        <li><code>200 OK</code> tells the client the request succeeded, and the last line returns the product data as JSON.</li>
      </ul>

      <H2>What is REST?</H2>
      <p>
        <strong>REST</strong> stands for <strong>Representational State Transfer</strong>. It is not a library or framework you install—it
        is a simple set of design conventions that makes web APIs predictable and easy to use.
      </p>
      <p>An API is called <strong>RESTful</strong> when it follows a few practical rules:</p>
      <ul>
        <li><strong>Resources and endpoints:</strong> Data is treated as <em>resources</em> (such as products), and each resource lives at a clear URL called an <em>endpoint</em> (such as <code>/api/products/</code> or <code>/api/products/1/</code>).</li>
        <li><strong>Standard HTTP methods:</strong> The HTTP method—not the URL alone—describes the action (read, create, update, or delete).</li>
        <li><strong>JSON + status codes:</strong> The server responds with a consistent data format (JSON) and an HTTP status code telling you what happened.</li>
        <li><strong>Stateless requests:</strong> The server does not remember previous requests in memory, so every protected request must include its own authentication token.</li>
      </ul>

      <H3>Why URLs look like /api/products/</H3>
      <ul>
        <li><code>/api/</code> separates our JSON API endpoints from other Django paths like <code>/admin/</code> and <code>/media/</code>.</li>
        <li><code>/products/</code> uses a clear plural noun for the collection of all products, and <code>/products/1/</code> points to one specific product by its ID.</li>
        <li>Because the endpoints follow one consistent pattern, any client—React, Thunder Client, or a mobile app—can use the same API.</li>
      </ul>
      <Table head={['Goal in Product Catalogue', 'Method', 'Endpoint URL']} rows={[
        ['List all products', <Method m="GET" />, <code>/api/products/</code>],
        ['View product 1', <Method m="GET" />, <code>/api/products/1/</code>],
        ['Create a new product', <Method m="POST" />, <code>/api/products/create/</code>],
        ['Update product 1', <><Method m="PUT" /> <Method m="PATCH" /></>, <code>/api/products/1/update/</code>],
        ['Delete product 1', <Method m="DELETE" />, <code>/api/products/1/delete/</code>],
      ]} />
      <Callout type="note">
        Strict REST often uses a single URL for multiple actions (for example, sending <code>PUT</code> or <code>DELETE</code> directly
        to <code>/api/products/1/</code>). This project uses explicit paths like <code>create/</code>, <code>update/</code>, and
        <code> delete/</code> so each Django view function has its own clear URL while you learn.
      </Callout>

      <H2>What is JSON?</H2>
      <p>
        <strong>JSON</strong> (JavaScript Object Notation) is a lightweight plain-text format for representing structured data. APIs
        use JSON because plain text travels easily over HTTP, people can read it quickly, and both Python (DRF) and JavaScript
        (React / Axios) convert between JSON and native objects automatically.
      </p>

      <H3>Objects, arrays, keys, and values</H3>
      <ul>
        <li><strong>Object (<code>{'{ ... }'}</code>):</strong> A collection of <code>"key": value</code> pairs wrapped in curly braces. Keys are always double-quoted strings.</li>
        <li><strong>Array (<code>[ ... ]</code>):</strong> An ordered list of items wrapped in square brackets—such as a list of product objects.</li>
        <li><strong>Values:</strong> Can be strings (<code>"Wireless Mouse"</code>), numbers (<code>1</code>), booleans (<code>true</code> / <code>false</code>), <code>null</code>, nested objects, or arrays.</li>
      </ul>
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
      <p>JSON looks similar to a Python dictionary, with four important syntax differences:</p>
      <Table head={['', 'Python', 'JSON']} rows={[
        ['Strings & keys', <><code>'Mouse'</code> or <code>"Mouse"</code></>, <>double quotes only: <code>"Mouse"</code></>],
        ['Booleans', <><code>True</code>, <code>False</code></>, <><code>true</code>, <code>false</code></>],
        ['Empty value', <code>None</code>, <code>null</code>],
        ['Trailing comma', 'allowed', 'not allowed'],
      ]} />
      <H3>Things to notice in the product above</H3>
      <ul>
        <li><code>price</code> is sent as a string (<code>"25.99"</code>) so decimal precision is preserved.</li>
        <li><code>created_at</code> is formatted as an ISO-8601 UTC timestamp (ending in <code>Z</code>).</li>
        <li><code>image</code> is a relative path under <code>/media/</code>; the frontend prefixes the backend server address to display it.</li>
      </ul>

      <H3>JSON request data vs. JSON response data</H3>
      <Compare
        left={{
          title: 'JSON request data (Client → Server)',
          body: (
            <>
              <p>Data the client sends when creating an account or logging in, for example to <code>POST /api/login/</code>:</p>
              <Code lang="json" file="Request body">{`
{
  "username": "atlas_dev",
  "password": "my_password"
}
`}</Code>
              <p><em>Exception:</em> Creating or updating a product sends <code>multipart/form-data</code> instead of JSON because JSON cannot carry image files (see <L to="image-upload/fundamentals">Image upload</L>).</p>
            </>
          ),
        }}
        right={{
          title: 'JSON response data (Server → Client)',
          body: (
            <>
              <p>Data DRF sends back. Our product endpoints return an object containing a <code>"message"</code> and a <code>"data"</code> object or array:</p>
              <Code lang="json" file="Response body (GET /api/products/)">{`
{
  "message": "Products retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Wireless Mouse",
      "price": "25.99"
    }
  ]
}
`}</Code>
            </>
          ),
        }}
      />

      <H2>What is HTTP?</H2>
      <p>
        <strong>HTTP</strong> (HyperText Transfer Protocol) is the set of rules clients and servers use to exchange messages across
        the web. Every HTTP exchange consists of one <strong>request</strong> from the client (such as React/Axios) followed by one
        <strong> response</strong> from the server (Django/DRF).
      </p>
      <Table head={['An HTTP request contains…', 'Example from our project']} rows={[
        ['Method (what action to perform)', <code>POST</code>],
        ['URL (which endpoint to call)', <code>/api/login/</code>],
        ['Headers (metadata about the request)', <><code>Content-Type: application/json</code>, <code>X-CSRFToken: …</code></>],
        ['Body (optional data sent to the server)', <code>{'{"username": "atlas_dev", "password": "…"}'}</code>],
      ]} />
      <Table head={['An HTTP response contains…', 'Example from our project']} rows={[
        ['Status code (did it succeed or fail?)', <Status code={200} />],
        ['Headers (metadata from the server)', <><code>Content-Type: application/json</code>, <code>Set-Cookie: refresh_token=…</code></>],
        ['Body (the returned JSON payload)', <code>{'{"message": "Login successful", "access": "eyJ…", "user": {…}}'}</code>],
      ]} />
      <p>
        Because HTTP is <strong>stateless</strong>, the server treats each request independently. That is why every protected product
        request must send the <code>Authorization: Bearer &lt;token&gt;</code> header again.
      </p>

      <H3>HTTP methods</H3>
      <p>The <strong>HTTP method</strong> tells the backend what operation you want to perform on the target URL:</p>
      <Table head={['Method', 'Meaning', 'When used in our project']} rows={[
        [<Method m="GET" />, 'Read data without modifying anything', <>Fetching all products (<code>/api/products/</code>), viewing one product (<code>/api/products/1/</code>), getting a CSRF token (<code>/api/csrf/</code>)</>],
        [<Method m="POST" />, 'Create a resource or run an action', <>Creating a product (<code>/api/products/create/</code>), registering, logging in, refreshing tokens, logging out</>],
        [<Method m="PUT" />, 'Replace all editable fields of a resource', <>Full product update at <code>/api/products/1/update/</code> (name, description, price, and image must all be provided)</>],
        [<Method m="PATCH" />, 'Partially update selected fields', <>Partial product update at <code>/api/products/1/update/</code> (for example, changing only the price)</>],
        [<Method m="DELETE" />, 'Remove a resource', <>Deleting a product at <code>/api/products/1/delete/</code></>],
      ]} />
      <p>
        Login uses <code>POST</code> rather than <code>GET</code> so credentials stay in the request body instead of the URL. See{' '}
        <L to="crud/update">Update using PUT and PATCH</L> for the full difference between <code>PUT</code> and <code>PATCH</code>.
      </p>

      <H2>HTTP status codes</H2>
      <p>Every HTTP response begins with a three-digit <strong>status code</strong>:</p>
      <ul>
        <li><strong>2xx (Success):</strong> The server understood and completed the request.</li>
        <li><strong>4xx (Client error):</strong> Something in the request was missing, invalid, or not permitted.</li>
        <li><strong>5xx (Server error):</strong> Something crashed on the backend (check the <code>runserver</code> terminal).</li>
      </ul>
      <Table head={['Code', 'Name', 'Meaning & example in our project']} rows={[
        [<Status code={200} />, 'OK', <>Request succeeded—returned by <code>GET</code> product list/detail, <code>PUT</code>/<code>PATCH</code> update, <code>DELETE</code> product, login, token refresh, and logout.</>],
        [<Status code={201} />, 'Created', <>New resource saved—returned when <code>POST /api/register/</code> creates a user or <code>POST /api/products/create/</code> creates a product.</>],
        [<Status code={204} />, 'No Content', <>Succeeded with no response body (often used for <code>DELETE</code> in REST APIs; our <code>delete_product</code> returns <code>200 OK</code> because it includes a JSON message).</>],
        [<Status code={400} />, 'Bad Request', <>Submitted data failed validation—for example, missing product fields, an image over 2 MB, or a weak password in <code>RegisterSerializer</code>.</>],
        [<Status code={401} />, 'Unauthorized', <>Authentication failed—missing, invalid, or expired Bearer token on a product route, or wrong username/password on <code>/api/login/</code>.</>],
        [<Status code={403} />, 'Forbidden', <>Request blocked by a security or permission check—for example, <code>enforce_csrf</code> rejects <code>login</code>, <code>token/refresh</code>, or <code>logout</code> if the CSRF token is missing or invalid.</>],
        [<Status code={404} />, 'Not Found', <>URL path does not exist, or <code>get_object_or_404(Product, id=pk)</code> finds no product with that ID.</>],
        [<Status code={405} />, 'Method Not Allowed', <>HTTP method is not allowed on that URL—for example, sending <code>POST</code> to <code>/api/products/</code> (which only accepts <code>GET</code>).</>],
        [<Status code={415} />, 'Unsupported Media Type', <>Request body format is wrong—for example, sending JSON instead of <code>multipart/form-data</code> to <code>/api/products/create/</code>.</>],
        [<Status code={500} />, 'Internal Server Error', 'Unhandled Python error on the Django server. Check the backend terminal traceback to see what crashed.'],
      ]} />
      <p>
        In our views, DRF provides readable constants such as <code>status.HTTP_201_CREATED</code> instead of raw numbers. See{' '}
        <L to="troubleshooting/http-errors">HTTP Errors</L> for how to fix common error responses.
      </p>

      <H2>How REST, HTTP and JSON work together</H2>
      <p>Each concept plays a distinct role in every API call:</p>
      <Table head={['Concept', 'Question it answers', 'In our Product Catalogue']} rows={[
        [<strong>REST</strong>, 'How are URLs and actions structured?', <>Endpoints name resources (<code>/api/products/</code>) and HTTP methods name operations.</>],
        [<strong>HTTP</strong>, 'How does the message travel?', 'Carries the method, URL, headers, optional body, and status code between React and Django.'],
        [<strong>JSON</strong>, 'How is the data formatted?', 'Structured text inside request/response bodies that both Python and JavaScript understand.'],
      ]} />
      <p>
        <strong>Practical example:</strong> React opens the Products page and requests the product list from Django REST Framework:
      </p>
      <Steps>
        <li>
          <strong>REST defines the target and action</strong>
          Reading the product collection maps to the <code>GET</code> method on the <code>/api/products/</code> resource endpoint.
        </li>
        <li>
          <strong>HTTP sends the request</strong>
          <code>Products.jsx</code> calls <code>getProducts()</code> in <code>productService.js</code>, and Axios sends an HTTP
          <code> GET /api/products/</code> request with the <code>Authorization: Bearer &lt;access&gt;</code> header.
        </li>
        <li>
          <strong>Django + DRF send an HTTP response with JSON</strong>
          The <code>get_products</code> view checks the token, fetches all <code>Product</code> rows, serializes them with
          <code> ProductSerializer</code>, and returns an HTTP <Status code={200} /> response containing JSON:
          <code> {'{"message": "Products retrieved successfully", "data": [...]}'}</code>.
        </li>
        <li>
          <strong>React reads the JSON data</strong>
          Axios parses the JSON text into a JavaScript object. <code>getProducts()</code> returns <code>response.data</code> (the
          <code> {'{ message, data }'}</code> object), and <code>Products.jsx</code> calls <code>setProducts(response.data)</code> to
          store the product array and display the products on the page.
        </li>
      </Steps>
    </>
  );
}

/* ------------------------------------------------------------------ */
function SerializersAndViews() {
  return (
    <>
      <p>
        Every API endpoint relies on two building blocks: a <strong>serializer</strong> that checks and converts data, and an
        <strong> API view</strong> that handles the request and returns a response.
      </p>

      <H2>What is a Serializer?</H2>
      <p>
        A <strong>serializer</strong> converts data between Django model objects and JSON-ready Python structures, and validates
        incoming request data before it is saved to the database.
      </p>
      <p>
        We need serializers because <code>Product.objects.get(id=1)</code> returns a Python object containing types like
        <code> Decimal</code> (<code>price</code>), <code>datetime</code> (<code>created_at</code>), and an
        <code> ImageField</code> file—none of which JSON can send directly. Serializers work in two directions:
        <strong> serialization</strong> turns a model into JSON-ready data (<code>serializer.data</code>), while
        <strong> deserialization</strong> validates incoming <code>request.data</code> so it can be saved safely.
      </p>
      <Compare
        left={{
          title: 'Product model instance (Python)',
          body: (
            <Code lang="python" file="Product.objects.get(id=1)">{`
product.id          # 1
product.name        # 'Wireless Mouse'
product.price       # Decimal('25.99')
product.image       # <ImageFieldFile: products/mouse.png>
product.created_at  # datetime(2026, 11, 21, 14, 40, ...)
`}</Code>
          ),
        }}
        right={{
          title: 'Serialized JSON-ready output',
          body: (
            <Code lang="json" file="ProductSerializer(product).data">{`
{
  "id": 1,
  "name": "Wireless Mouse",
  "description": "Ergonomic 2.4 GHz wireless mouse",
  "price": "25.99",
  "image": "/media/products/mouse.png",
  "created_at": "2026-11-21T14:40:12.481203Z"
}
`}</Code>
          ),
        }}
      />

      <H2>Understanding ModelSerializer</H2>
      <p>
        <code>ModelSerializer</code> is a DRF shortcut that builds serializer fields and default save behavior directly from a
        Django model, so you do not have to re-declare every column manually. Here is our project’s <code>ProductSerializer</code>:
      </p>
      <Code lang="python" file="backend/products/serializers.py" lines mark={['class Meta:', 'model = Product', "fields = '__all__'", 'def validate_image']}>{`
from rest_framework import serializers
from .models import Product


class ProductSerializer(serializers.ModelSerializer):

    class Meta:
        model = Product
        fields = '__all__'

    def validate_image(self, value):

        # Check image size (maximum 2 MB)
        if value.size > 2 * 1024 * 1024:
            raise serializers.ValidationError(
                "Image size should not exceed 2 MB"
            )

        # Check image extension
        allowed_extensions = ['jpg', 'jpeg', 'png']

        extension = value.name.split('.')[-1].lower()

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only JPG, JPEG and PNG images are allowed"
            )

        return value
`}</Code>
      <ul>
        <li><strong><code>class Meta</code>:</strong> Connects the serializer to a Django model.</li>
        <li><strong><code>model = Product</code>:</strong> Reads field definitions (<code>name</code>, <code>description</code>, <code>price</code>, <code>image</code>, <code>created_at</code>) from <code>products/models.py</code>.</li>
        <li><strong><code>fields = '__all__'</code>:</strong> Exposes every model field; auto-generated fields (<code>id</code>, <code>created_at</code>) are read-only.</li>
        <li><strong><code>validate_image()</code>:</strong> Adds our project’s image rules (maximum 2 MB, only <code>jpg</code>, <code>jpeg</code>, or <code>png</code>).</li>
      </ul>

      <H2>Serializer validation</H2>
      <p>Before saving incoming data to SQLite, views use four essential serializer methods and attributes:</p>
      <ul>
        <li><strong><code>serializer.is_valid()</code>:</strong> Runs model field checks and <code>validate_image()</code>, returning <code>True</code> or <code>False</code>.</li>
        <li><strong><code>serializer.validated_data</code>:</strong> Available after <code>is_valid()</code> passes; holds cleaned Python values (for example, <code>price</code> as a <code>Decimal</code>).</li>
        <li><strong><code>serializer.errors</code>:</strong> Available when <code>is_valid()</code> returns <code>False</code>; holds field error messages (for example, <code>{'{"image": ["Image size should not exceed 2 MB"]}'}</code>).</li>
        <li><strong><code>serializer.save()</code>:</strong> Writes the record to the database—creating a new row when given <code>data=request.data</code>, or updating when also given an existing <code>product</code> instance.</li>
      </ul>
      <Code lang="python" file="How views.py validates and saves a product">{`
serializer = ProductSerializer(data=request.data)

if serializer.is_valid():
    serializer.save()  # inserts a new Product using serializer.validated_data
    return Response({"message": "Product created successfully", "data": serializer.data}, status=status.HTTP_201_CREATED)

return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
`}</Code>
      <p>See <L to="backend/serializers">Product Serializer and Validation</L> for full details on our project serializers.</p>

      <H2>What are API views?</H2>
      <p>
        An <strong>API view</strong> is the Python function that receives a request for an endpoint, calls the serializer and
        database, and returns an HTTP response. Unlike a normal Django view—which receives <code>HttpRequest</code>, reads
        <code> request.POST</code> or raw JSON manually, and returns HTML <code>HttpResponse</code>—a DRF function-based view uses:
      </p>
      <ul>
        <li><strong><code>@api_view([...])</code>:</strong> Marks the function as a DRF view and restricts it to the allowed HTTP methods (returning <Status code={405} /> for anything else).</li>
        <li><strong><code>request.data</code>:</strong> Provides the incoming JSON or form/file data already parsed.</li>
        <li><strong><code>Response(data, status=...)</code>:</strong> Converts the returned dictionary to JSON and sets the HTTP status code.</li>
      </ul>
      <Code lang="python" file="backend/products/views.py (create_product)" lines mark={['@api_view', 'request.data', 'Response(']}>{`
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .serializers import ProductSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def create_product(request):

    serializer = ProductSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response(
            {
                "message": "Product created successfully",
                "data": serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
`}</Code>

      <H2>How serializers and API views work together</H2>
      <p>
        When React sends a <code>POST /api/products/create/</code> request, the view controls the request flow and the serializer
        handles validation and formatting:
      </p>
      <Figure
        title="Create product flow (create_product + ProductSerializer)"
        caption="The view passes request.data to ProductSerializer. Invalid requests stop at is_valid() with 400 Bad Request."
      >
        <Flow
          title="Create product serializer and view flow"
          boxW={330}
          branchW={210}
          stages={[
            { title: '1. POST /api/products/create/', sub: 'Client sends product fields & image', tone: 'muted' },
            { title: '2. create_product view', sub: 'Passes request.data to ProductSerializer', tone: 'accent' },
            {
              title: '3. serializer.is_valid()',
              sub: 'Checks field rules & validate_image()',
              tone: 'brass',
              branch: { label: 'invalid', title: '400 Bad Request', sub: ['serializer.errors'] },
            },
            { title: '4. serializer.save()', sub: 'Saves Product row to SQLite & image to media/' },
            { title: '5. DRF Response', sub: '201 Created { message, data: serializer.data }', tone: 'accent' },
          ]}
        />
      </Figure>
      <p>
        For <code>GET /api/products/</code>, the flow works in reverse: <code>get_products</code> loads
        <code> Product.objects.all()</code>, passes the queryset to <code>ProductSerializer(products, many=True)</code> to convert
        each product into JSON-ready dictionaries, and returns <code>Response(..., status=status.HTTP_200_OK)</code>.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function AuthVsAuthz() {
  return (
    <>
      <H2>What is Authentication?</H2>
      <p>
        <strong>Authentication</strong> means proving <em>who you are</em>. Without authentication, the API cannot tell users
        apart—anyone on the internet could read, create, edit, or delete products anonymously.
      </p>
      <p>
        In our project, you authenticate once at <code>POST /api/login/</code>, where Django’s <code>authenticate()</code> checks
        your username and password against the database. Once verified, the backend uses <strong>JWT (JSON Web Token)
        authentication</strong>—signed tokens that let every later API request identify the user without server-side sessions:
      </p>
      <ul>
        <li><strong>Access token:</strong> A short-lived JWT (10 minutes in our settings) returned in JSON at login. React keeps it in memory and sends it in the <code>Authorization: Bearer &lt;token&gt;</code> header so <code>JWTAuthentication</code> sets <code>request.user</code>.</li>
        <li><strong>Refresh token:</strong> A longer-lived JWT (1 day) stored in an <code>HttpOnly</code> cookie, used only at <code>POST /api/token/refresh/</code> to get a fresh access token when the current one expires.</li>
      </ul>

      <H2>What is Authorization?</H2>
      <p>
        <strong>Authorization</strong> means deciding <em>what you are allowed to do</em> after the backend knows who you are.
        Authentication alone is not enough because knowing a user’s identity does not automatically define which endpoints or
        actions they are permitted to use.
      </p>
      <p>
        In DRF, authorization is enforced by <strong>permission classes</strong>. Our project configures defaults for every view in
        <code> backend/config/settings.py</code>:
      </p>
      <Code lang="python" file="backend/config/settings.py" code={CODE.restFramework} mark={['JWTAuthentication', 'IsAuthenticated']} />
      <ul>
        <li><strong><code>JWTAuthentication</code>:</strong> Identifies the user from the Bearer access token.</li>
        <li><strong><code>IsAuthenticated</code>:</strong> Grants access only when <code>request.user</code> is a logged-in user, protecting every product endpoint by default. (Note: any logged-in user can currently manage all products; see <L to="best-practices/improvements" s="permissions">Permissions</L>.)</li>
      </ul>
      <p>
        Public endpoints like <code>/api/login/</code> and <code>/api/register/</code> turn these defaults off with
        <code> @authentication_classes([])</code> and <code>@permission_classes([AllowAny])</code> so users who are not logged in yet
        can sign in or create an account.
      </p>

      <H2>Authentication vs Authorization</H2>
      <p>
        An everyday example is checking into a hotel: the front desk verifies your ID and hands you a key card
        (<strong>authentication</strong>—<em>who are you?</em>), and the door lock checks whether that key card may open a given
        room (<strong>authorization</strong>—<em>what are you allowed to do?</em>).
      </p>
      <Table
        head={['', 'Authentication', 'Authorization']}
        rows={[
          ['Question', 'Who are you?', 'What are you allowed to do?'],
          ['When it runs', 'First, before permission checks', 'Right after authentication identifies the user'],
          ['Everyday example', 'Showing your ID at a hotel front desk', 'Your key card opening your room (and not others)'],
          ['In Product Catalogue', <>Verifying username/password at <code>/api/login/</code> or checking the Bearer JWT on each request</>, <><code>IsAuthenticated</code> allowing only logged-in users to access <code>/api/products/</code> routes (<code>AllowAny</code> on login/register)</>],
          ['If it fails', <><Status code={401} /> (invalid password, missing or expired token)</>, <><Status code={401} /> when not logged in, or <Status code={403} /> when a logged-in user is denied</>],
        ]}
      />

      <H2>How they work together</H2>
      <p>Here is how authentication and authorization work together when a user signs in and calls a protected endpoint like <code>GET /api/products/</code>:</p>
      <Chain
        label="Auth and permission flow"
        items={['POST /api/login/', 'Verify credentials', 'Return JWT tokens', 'GET /api/products/ + Bearer', 'JWTAuthentication', 'IsAuthenticated', '200 OK JSON']}
      />
      <Steps>
        <li><strong>User sends login credentials:</strong> React posts <code>username</code> and <code>password</code> to <code>POST /api/login/</code>.</li>
        <li><strong>Backend verifies credentials:</strong> <code>authenticate()</code> checks the password against Django’s <code>User</code> table.</li>
        <li><strong>Backend returns JWT tokens:</strong> The login view returns the access token in JSON and sets the refresh token in an <code>HttpOnly</code> cookie.</li>
        <li><strong>Frontend sends the access token:</strong> React requests <code>GET /api/products/</code> with <code>Authorization: Bearer &lt;access&gt;</code>.</li>
        <li><strong>DRF authenticates the token:</strong> <code>JWTAuthentication</code> validates the signature and expiry, attaching the user to <code>request.user</code>.</li>
        <li><strong>Permission checks access:</strong> <code>IsAuthenticated</code> confirms a valid user is attached to the request.</li>
        <li><strong>API returns response or error:</strong> If checks pass, <code>get_products</code> returns <Status code={200} /> JSON; if missing or invalid, DRF stops and returns an error.</li>
      </Steps>

      <H2>Common HTTP responses</H2>
      <ul>
        <li>
          <strong><Status code={401} /> Unauthorized:</strong> Authentication is missing, invalid, or expired—for example, calling
          <code> /api/products/</code> without a Bearer token, sending an expired access token, or entering a wrong password at
          <code> /api/login/</code>.
        </li>
        <li>
          <strong><Status code={403} /> Forbidden:</strong> The server understood the request, but access is not permitted. In our
          project, you see <code>403</code> when a CSRF check fails on <code>login/</code>, <code>token/refresh/</code>, or
          <code> logout/</code> (or in apps with stricter permission rules when a logged-in user lacks permission for a resource).
        </li>
      </ul>
      <p>
        The full JWT setup—including token rotation, cookies, and CSRF checks—is explained step by step in{' '}
        <L to="authentication/settings">Authentication Settings</L>.
      </p>
    </>
  );
}

export default [
  { slug: 'core-concepts/django-vs-drf', group: GROUP, title: 'Django, DRF and the Request Lifecycle', nav: 'Django vs DRF & lifecycle', Body: DjangoVsDrf,
    lede: 'What DRF adds to Django, and the full journey of a request from the React app through Django and back.' },
  { slug: 'core-concepts/http', group: GROUP, title: 'REST, HTTP and JSON', nav: 'REST, HTTP & JSON', Body: HttpBasics,
    lede: 'The basic vocabulary of every API call: REST, HTTP, methods, status codes and JSON, and how they work together.' },
  { slug: 'core-concepts/serializers-and-views', group: GROUP, title: 'Serializers and API Views', Body: SerializersAndViews,
    lede: 'The two building blocks of every endpoint: serializers check and convert data, views handle the request.' },
  { slug: 'core-concepts/auth-vs-authz', group: GROUP, title: 'Authentication vs Authorization', Body: AuthVsAuthz,
    lede: 'Who you are versus what you may do, why we need both, and how the project sets them up.' },
];
