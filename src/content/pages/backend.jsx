import {
  Callout, Chain, Code, Figure, H2, H3, L, Mistakes, Steps, Table, Method,
} from '../../components/docs.jsx';
import { Flow } from '../../diagrams/primitives.jsx';
import { CODE } from '../../lib/source.js';

const GROUP = 'Building the Backend';

/* ------------------------------------------------------------------ */
function ProjectAndApp() {
  return (
    <>
      <Callout type="impl" title="Backend learning order">
        The backend is built in three parts: <strong>1. Django setup</strong> (this part) → <strong>2. Authentication</strong> →
        <strong> 3. Product CRUD</strong>. Every product endpoint needs a logged-in user, so login is finished first.
      </Callout>
      <p>
        This page shows how the project was created from an empty folder. Run each command with your virtual environment
        active (see <L to="getting-started/installation">Installation</L>).
      </p>

      <H2>Step 1: Install the packages</H2>
      <p>Django must be installed before it can create a project, so the packages come first:</p>
      <Code lang="bash">{`
pip install django djangorestframework djangorestframework-simplejwt pillow django-cors-headers
`}</Code>
      <p>
        Why each package is needed, and the name each one uses in code, is explained in
        <L to="getting-started/installation" s="step-3-install-the-packages"> Installation, Step 3</L>. Notice that the install name and
        the name used in code are often different (for example <code>djangorestframework</code> → <code>rest_framework</code>).
      </p>

      <H2>Step 2: Create the project</H2>
      <Code lang="bash">{`
mkdir backend
cd backend
django-admin startproject config .
`}</Code>
      <p>
        This creates <code>manage.py</code> and a <code>config/</code> folder with the project settings. The <code>.</code> at the end means
        “create it here”, so you don’t get an extra nested folder.
      </p>

      <H2>Step 3: Create the app</H2>
      <Code lang="bash" file="backend/">{`
python manage.py startapp products
`}</Code>
      <p>
        This creates the <code>products/</code> folder with <code>models.py</code>, <code>views.py</code>, <code>admin.py</code> and more.
        You add two files yourself: <code>serializers.py</code> (Django doesn’t know about DRF) and <code>urls.py</code>.
      </p>
      <p>Django also creates <code>apps.py</code>:</p>
      <Code lang="python" file="backend/products/apps.py">{`
from django.apps import AppConfig


class ProductsConfig(AppConfig):
    name = 'products'
`}</Code>
      <ul>
        <li><code>AppConfig</code> is Django’s class for describing an app.</li>
        <li><code>name = 'products'</code> is the app’s name. It must match the folder and the entry in <code>INSTALLED_APPS</code>. You don’t need to change this file.</li>
      </ul>

      <H2>What’s next</H2>
      <Steps>
        <li><strong>Understand the folders</strong><L to="getting-started/project-structure">Project structure</L></li>
        <li><strong>Configure settings</strong><L to="backend/settings">Settings</L></li>
        <li><strong>Part 2: build authentication</strong>registration, login, tokens, refresh and logout. Starts at <L to="authentication/settings">Authentication settings</L>.</li>
        <li><strong>Part 3: build Product CRUD</strong>model, serializer, views, URLs and image upload. Starts at <L to="backend/product-model">Product model</L>.</li>
      </Steps>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Settings() {
  return (
    <>
      <p>
        <code>backend/config/settings.py</code> is the control panel of the project. This page covers the general settings: which
        apps and middleware are loaded, the database, and where uploaded files go. The authentication settings are configured in
        Part 2, on <L to="authentication/settings">Authentication Settings</L>.
      </p>

      <H2>INSTALLED_APPS</H2>
      <p>The list of apps Django loads. If an app isn’t listed here, Django ignores it.</p>
      <Code lang="python" file="backend/config/settings.py" code={CODE.installedApps}
        mark={["'rest_framework'", "'corsheaders'", "'products'", 'token_blacklist']} />
      <ul>
        <li>The <code>django.contrib</code> apps come with every Django project: the admin site, users and login, sessions, messages and static files.</li>
        <li><code>'rest_framework'</code>: switches on DRF.</li>
        <li><code>'corsheaders'</code>: lets the React frontend, which runs on a different address, call the API.</li>
        <li><code>'products'</code>: our app.</li>
        <li><code>'rest_framework_simplejwt.token_blacklist'</code>: keeps track of used refresh tokens. It adds two database tables (see <L to="authentication/settings">Authentication Settings</L>).</li>
      </ul>

      <H2>MIDDLEWARE</H2>
      <p>Middleware is code that runs on every request before it reaches a view, and on every response on its way out.</p>
      <Code lang="python" file="backend/config/settings.py" code={CODE.middleware} mark={['CorsMiddleware']} />
      <ul>
        <li><code>CorsMiddleware</code> was added for the frontend. It adds headers that tell the browser the React app may call the API. It must come before <code>CommonMiddleware</code>.</li>
        <li>The others come with every Django project: security headers, sessions, common URL handling, CSRF protection, attaching the logged-in user, messages, and protection against clickjacking.</li>
      </ul>

      <H2>REST_FRAMEWORK</H2>
      <p>
        <code>REST_FRAMEWORK</code> holds the default settings for every DRF view, so you don’t have to repeat them on each function.
        In our project it sets JWT authentication, “login required” by default, and the login rate limit, so it is part of
        authentication. It is explained line by line in <L to="authentication/settings" s="rest-framework">Authentication Settings</L>.
      </p>

      <H2>MEDIA_URL and MEDIA_ROOT</H2>
      <Code lang="python" file="backend/config/settings.py" code={CODE.media} />
      <ul>
        <li><code>MEDIA_ROOT</code>: the folder where uploaded images are saved (<code>backend/media/</code>). <code>BASE_DIR</code> is the <code>backend/</code> folder.</li>
        <li><code>MEDIA_URL</code>: the web address where they can be opened (<code>/media/…</code>).</li>
      </ul>
      <p>Product images are added in Part 3. More in <L to="image-upload/media-configuration">Media configuration</L>.</p>

      <H2>Database</H2>
      <Code lang="python" file="backend/config/settings.py" code={CODE.databases} />
      <p>SQLite keeps the whole database in one file, <code>backend/db.sqlite3</code>. It needs no setup.</p>

      <H2>Other settings in the file</H2>
      <ul>
        <li><code>DEBUG = True</code> shows detailed error pages and lets Django serve uploaded images. Turn it off on a real server.</li>
        <li><code>SECRET_KEY</code> is used by Django for security, and also signs the access tokens. Keep it secret.</li>
        <li><code>SIMPLE_JWT</code>, the CORS, CSRF and refresh-cookie settings at the end of the file configure authentication and the frontend connection. They are explained in <L to="authentication/settings">Authentication Settings</L>.</li>
      </ul>
      <Callout type="tip" title="Part 1 is done">
        The project and app exist and the settings are in place. Next, build login:
        <L to="authentication/settings"> Part 2: Authentication</L>.
      </Callout>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        [<code>No module named 'corsheaders'</code>, 'django-cors-headers isn’t installed in the active virtual environment.', <code>pip install django-cors-headers</code>],
        [<code>no such table: token_blacklist_outstandingtoken</code>, 'Migrations were not applied.', <code>python manage.py migrate</code>],
        ['A setting has no effect', 'A typo in a REST_FRAMEWORK key. DRF ignores unknown keys silently.', 'Compare the spelling with the code above.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function HelloWorld() {
  return (
    <>
      <Callout type="impl" title="Before you start">
        You already have the <code>config</code> project and the <code>products</code> app from
        <L to="getting-started/installation"> Installation and Setup</L>, with <code>'rest_framework'</code> and <code>'products'</code> in
        <code> INSTALLED_APPS</code>. This lesson continues from there. Nothing new needs to be installed or created with
        <code> startapp</code>.
      </Callout>

      <H2>What are we going to build?</H2>
      <p>
        Our first DRF program is a <strong>Hello World API</strong>: one URL that answers with a small piece of JSON. There is no
        database, no model and no login yet, just the smallest working API.
      </p>
      <Chain label="What we build" items={['GET /api/hello/', 'hello_world()', '{"message": "Hello, World!"}']} />
      <p>
        When you open <code>http://127.0.0.1:8000/api/hello/</code>, Django runs our view, and DRF sends back the message as JSON.
        Every endpoint in this project works the same way: a URL, a view function with <code>@api_view</code>, and a
        <code> Response</code>. Building the smallest one first lets you see that pattern on its own.
      </p>
      <p>You will touch three files:</p>
      <Table head={['File', 'What you do']} rows={[
        [<code>backend/products/views.py</code>, 'Add the hello_world view (the file already exists).'],
        [<code>backend/products/urls.py</code>, 'Create this new file and add one URL.'],
        [<code>backend/config/urls.py</code>, 'Connect the app’s URLs to the project (the file already exists).'],
      ]} />

      <H2>Step 1: Create the API view</H2>
      <p>
        Open <code>backend/products/views.py</code>. Django created it when you ran <code>startapp</code>, and right now it contains only
        this:
      </p>
      <Code lang="python" file="backend/products/views.py (existing)">{`
from django.shortcuts import render

# Create your views here.
`}</Code>
      <p>Add the two DRF imports below the existing import, and the <code>hello_world</code> function at the end of the file. The highlighted lines are new:</p>
      <Code lang="python" file="backend/products/views.py" lines
        mark={['from rest_framework', "@api_view(['GET'])", 'def hello_world', 'return Response', "'message'", '    })']}>{`
from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response

# Create your views here.


@api_view(['GET'])
def hello_world(request):
    return Response({
        'message': 'Hello, World!'
    })
`}</Code>

      <H3>The code, line by line</H3>
      <Table head={['Line', 'What it does']} rows={[
        [<code>from rest_framework.decorators import api_view</code>,
          <>Imports the <code>@api_view</code> decorator from DRF. We need it to turn a plain Python function into a DRF API view.</>],
        [<code>from rest_framework.response import Response</code>,
          <>Imports DRF’s <code>Response</code> class. We need it to send data back to the client as JSON.</>],
        [<code>@api_view(['GET'])</code>,
          <>Marks the function as a DRF API view and lists the HTTP methods it accepts. Here only <code>GET</code> (reading data) is allowed.</>],
        [<code>def hello_world(request):</code>,
          <>An ordinary Python function. Django calls it when someone visits the URL and passes in the request.</>],
        [<code>return Response({'{'} ... {'}'})</code>,
          <>Builds the reply. We give it a Python dictionary, and DRF converts it to JSON with the status <code>200 OK</code>.</>],
        [<code>'message': 'Hello, World!'</code>,
          <>The data we send: one key, <code>message</code>, with the text <code>Hello, World!</code>.</>],
      ]} />

      <H3>What does @api_view do?</H3>
      <p>A <strong>decorator</strong> is the line starting with <code>@</code> above a function. It adds extra behaviour to that function. <code>@api_view</code> adds three things:</p>
      <ul>
        <li>It turns Django’s request into a DRF <code>Request</code> object, which is easier to work with in an API.</li>
        <li>It checks the HTTP method. A request with any method not in the list (for example <code>POST</code>) is rejected with <code>405 Method Not Allowed</code> before your code runs.</li>
        <li>It lets the view return a DRF <code>Response</code>, and turns that response into JSON.</li>
      </ul>
      <Callout type="note">
        Without <code>@api_view</code>, <code>return Response(...)</code> does not work: Django doesn’t know how to send a DRF
        <code> Response</code> on its own. Every DRF view in this project uses <code>@api_view</code>, and it is always the top decorator.
      </Callout>

      <H3>What is request?</H3>
      <p>
        <code>request</code> holds everything the client sent: the method (<code>request.method</code> is <code>"GET"</code> here), the
        URL, the headers and any data. Our Hello World view doesn’t need any of it, but every view must accept it, because Django
        always passes it in. Later views read the client’s data from <code>request.data</code>.
      </p>

      <H3>What is Response?</H3>
      <p>
        <code>Response</code> is DRF’s reply object. You give it normal Python data (a dictionary or a list), and DRF turns it into JSON
        text and adds the right headers, such as <code>Content-Type: application/json</code>. If you don’t give a status code, it uses
        <code> 200 OK</code>.
      </p>

      <H3>What happens when the function is called?</H3>
      <Steps>
        <li><strong>A request arrives</strong>for <code>/api/hello/</code> with the <code>GET</code> method.</li>
        <li><strong>@api_view checks it</strong><code>GET</code> is in the list, so the request may continue.</li>
        <li><strong>Your function runs</strong>and returns a <code>Response</code> with the dictionary.</li>
        <li><strong>DRF sends JSON</strong><code>{'{"message": "Hello, World!"}'}</code> goes back with status <code>200 OK</code>.</li>
      </Steps>
      <p>
        The function doesn’t run yet, because no URL points to it. That is the next step. (Want more background first? See
        <L to="core-concepts/serializers-and-views" s="what-are-api-views"> What are API views?</L>.)
      </p>

      <H2>Step 2: Create the app URL file</H2>
      <p>
        <strong>URL routing</strong> is how Django decides which view to run for a URL. A view that isn’t listed in a URL file can never
        be reached. The rules are kept in a list called <code>urlpatterns</code>.
      </p>
      <p>
        <code>startapp</code> doesn’t create a URL file, so create a <strong>new file</strong> named <code>urls.py</code> inside
        <code> backend/products/</code>, next to <code>views.py</code>, and add:
      </p>
      <Code lang="python" file="backend/products/urls.py (new file)" lines>{`
from django.urls import path

from .views import hello_world

urlpatterns = [
    path('hello/', hello_world, name='hello_world'),
]
`}</Code>
      <ul>
        <li><code>from django.urls import path</code>: <code>path()</code> creates one URL rule.</li>
        <li><code>from .views import hello_world</code>: imports our view. The <code>.</code> means “from this app”.</li>
        <li><code>path('hello/', hello_world, name='hello_world')</code>: when the URL is <code>hello/</code>, call <code>hello_world</code>. The <code>name</code> is a label for the route.</li>
      </ul>

      <H2>Step 3: Connect the app URLs to the project</H2>
      <p>
        Django only reads one URL file on its own: the one named by <code>ROOT_URLCONF = 'config.urls'</code> in settings. So the project
        file <code>config/urls.py</code> must hand requests over to <code>products/urls.py</code>.
      </p>
      <p>Open <code>backend/config/urls.py</code>. Below the long comment that Django generated, it currently looks like this:</p>
      <Code lang="python" file="backend/config/urls.py (existing)">{`
from django.contrib import admin
from django.urls import path

urlpatterns = [
    path('admin/', admin.site.urls),
]
`}</Code>
      <p>Make two changes. Add <code>include</code> to the second import, and add the <code>api/</code> line. The highlighted lines are changed or new:</p>
      <Code lang="python" file="backend/config/urls.py" lines mark={['import path, include', "path('api/'"]}>{`
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('products.urls')),
]
`}</Code>
      <ul>
        <li><code>include</code> hands part of the URL to another URL file.</li>
        <li><code>path('api/', include('products.urls'))</code>: every URL that starts with <code>api/</code> is passed to <code>products/urls.py</code>, without the <code>api/</code> part.</li>
      </ul>
      <p>
        Together, the two files make the full address: <code>api/</code> (from <code>config/urls.py</code>) + <code>hello/</code> (from
        <code> products/urls.py</code>) = <code>/api/hello/</code>.
      </p>
      <Callout type="impl" title="In the finished project">
        These two lines are the same in the finished <code>config/urls.py</code>, so you won’t need to change them again. The authentication
        and product routes are added to <code>products/urls.py</code> later. The finished project files don’t include the
        <code> hello/</code> route, because it is only a practice endpoint. You can keep it while you learn or delete it later.
      </Callout>

      <H2>Step 4: Start the development server</H2>
      <p>Inside <code>backend/</code>, with your virtual environment active, run:</p>
      <Code lang="bash" file="(venv) backend/">{`
python manage.py runserver
`}</Code>
      <p>
        Wait for <code>Starting development server at http://127.0.0.1:8000/</code> (the exact wording varies). If you see a traceback
        instead, check the mistakes table at the end of this page. (More about <code>runserver</code> in
        <L to="getting-started/installation" s="run-the-django-server"> Run the Django server</L>.)
      </p>

      <H2>Step 5: Open the API in the browser</H2>
      <p>Open this address in your browser:</p>
      <Code lang="text">{`
http://127.0.0.1:8000/api/hello/
`}</Code>
      <p>
        You will see a page titled <strong>Hello World</strong>. This is DRF’s <strong>browsable API</strong>: when a browser asks for a
        DRF endpoint, DRF wraps the JSON in a readable HTML page. The important part is the box in the middle:
      </p>
      <Code lang="text" file="Browser: http://127.0.0.1:8000/api/hello/">{`
HTTP 200 OK
Allow: GET, OPTIONS
Content-Type: application/json
Vary: Accept

{
    "message": "Hello, World!"
}
`}</Code>
      <ul>
        <li><code>HTTP 200 OK</code>: the request worked.</li>
        <li><code>Allow: GET, OPTIONS</code>: the methods this endpoint accepts. <code>GET</code> comes from <code>@api_view(['GET'])</code>; DRF adds <code>OPTIONS</code> automatically.</li>
        <li><code>Content-Type: application/json</code>: the body is JSON.</li>
        <li>The JSON body is exactly the dictionary from our view.</li>
      </ul>
      <Callout type="tip">
        To see the plain JSON without the HTML page, open <code>http://127.0.0.1:8000/api/hello/?format=json</code>.
      </Callout>

      <H2>Step 6: Test the API with Thunder Client</H2>
      <p>
        A browser can only easily send <code>GET</code> requests. Thunder Client can send any method, and we will use it to test every
        endpoint in this project, so let’s practise with this one. (Not installed yet? See
        <L to="testing/thunder-client-setup" s="installing-thunder-client"> Installing Thunder Client</L>.)
      </p>
      <Steps>
        <li><strong>Open Thunder Client</strong>Click the Thunder Client icon in the VS Code sidebar.</li>
        <li><strong>Create a request</strong>Click <strong>New Request</strong>.</li>
        <li><strong>Select the method</strong>In the method dropdown on the left of the URL bar, choose <Method m="GET" />.</li>
        <li><strong>Enter the URL</strong>Type <code>http://127.0.0.1:8000/api/hello/</code>, including the slash at the end.</li>
        <li><strong>Send the request</strong>Click <strong>Send</strong>. You don’t need any headers or body for this request.</li>
        <li><strong>Read the response</strong>The response panel shows <strong>Status: 200 OK</strong> and this body:</li>
      </Steps>
      <Code lang="json" file="Response: 200 OK">{`
{
    "message": "Hello, World!"
}
`}</Code>

      <H3>Understanding the JSON response</H3>
      <ul>
        <li>The curly braces <code>{'{ }'}</code> are a JSON <strong>object</strong>, the JSON version of a Python dictionary.</li>
        <li><code>"message"</code> is the key and <code>"Hello, World!"</code> is its value, exactly what the view returned.</li>
        <li>JSON always uses double quotes. Our Python code used single quotes, and DRF converted them for us.</li>
      </ul>
      <Callout type="tip" title="It works when…">
        You see status <strong>200 OK</strong> and the body <code>{'{"message": "Hello, World!"}'}</code>. That means the URL routing,
        the view and DRF are all working. Your first DRF API is done.
      </Callout>
      <p>
        Try one more test: change the method to <Method m="POST" /> and click <strong>Send</strong> again. You get
        <code> 405 Method Not Allowed</code> with <code>{'{"detail": "Method \\"POST\\" not allowed."}'}</code>. That is
        <code> @api_view(['GET'])</code> rejecting a method that isn’t in its list.
      </p>

      <H2>How the request flows</H2>
      <p>Here is the short version of what happened when you clicked <strong>Send</strong>:</p>
      <Figure title="Hello World request flow"
        caption="The request is matched in two URL files, the view runs, and DRF returns the dictionary as JSON.">
        <Flow title="Hello World API request flow" stages={[
          { title: '1. Browser / Thunder Client', sub: 'GET http://127.0.0.1:8000/api/hello/', tone: 'muted' },
          { title: '2. URL configuration', sub: ['config/urls.py: "api/" → products/urls.py', 'products/urls.py: "hello/" → hello_world'], mono: true },
          { title: '3. hello_world() API view', sub: '@api_view checks that the method is GET', tone: 'brass',
            branch: { label: 'not GET', title: '405 Method Not Allowed', sub: [] } },
          { title: '4. Response()', sub: "{'message': 'Hello, World!'}", tone: 'accent' },
          { title: '5. JSON response', sub: '200 OK  {"message": "Hello, World!"}', tone: 'accent' },
        ]} />
      </Figure>
      <p>
        Real endpoints add more steps between these, such as checking the login and the data. The full journey is explained in
        <L to="core-concepts/django-vs-drf" s="understanding-the-api-request-lifecycle"> Understanding the API request lifecycle</L>.
      </p>

      <H2>If it doesn’t work</H2>
      <Mistakes rows={[
        ['404 Page not found', <>The <code>api/</code> line is missing from <code>config/urls.py</code>, or the URL is misspelled.</>, <>Compare both URL files with Steps 2 and 3. The address is <code>/api/hello/</code>.</>],
        [<code>ModuleNotFoundError: No module named 'products.urls'</code>, <><code>products/urls.py</code> doesn’t exist, or is saved in the wrong folder.</>, <>Create it inside <code>backend/products/</code>, next to <code>views.py</code>.</>],
        [<code>NameError: name 'include' is not defined</code>, <><code>include</code> wasn’t added to the import.</>, <code>from django.urls import path, include</code>],
        [<><code>NameError</code> for <code>api_view</code> or <code>Response</code></>, 'An import line is missing in views.py.', 'Add both rest_framework imports from Step 1.'],
        ['405 Method Not Allowed', <>The request used a method other than <code>GET</code>.</>, <>Select <code>GET</code> in Thunder Client.</>],
        ['The browser shows an HTML page, not plain JSON', 'This is normal: it is DRF’s browsable API.', <>Add <code>?format=json</code> to the URL, or use Thunder Client.</>],
        [<>401 <code>Authentication credentials were not provided.</code></>, 'You are using the finished project, which requires login for every view by default.', 'See the note below.'],
      ]} />
      <Callout type="warning" title="Using the finished project files?">
        <p>
          The finished project’s <code>settings.py</code> contains a <code>REST_FRAMEWORK</code> setting that makes every view require a
          logged-in user. You add it in Part 2 (see <L to="authentication/settings" s="rest-framework">Authentication Settings</L>). If you
          follow this lesson before Part 2, you won’t have it yet and you get <code>200 OK</code>.
        </p>
        <p>
          If you add <code>hello_world</code> to the finished project, it returns <code>401</code>. To make it public, add
          <code> @permission_classes([AllowAny])</code> below <code>@api_view</code>, and import <code>permission_classes</code> from
          <code> rest_framework.decorators</code> and <code>AllowAny</code> from <code>rest_framework.permissions</code>. Permissions are
          explained in the Authentication section.
        </p>
      </Callout>

      <H2>What you learned</H2>
      <ul>
        <li>Created a function-based API view, <code>hello_world</code>.</li>
        <li>Used <code>@api_view(['GET'])</code> to make it a DRF view that only accepts <code>GET</code>.</li>
        <li>Returned data with <code>Response</code>, which DRF sends as JSON.</li>
        <li>Connected the view to <code>/api/hello/</code> with <code>products/urls.py</code> and <code>config/urls.py</code>.</li>
        <li>Tested your first DRF API in the browser and in Thunder Client.</li>
      </ul>

      <H2>What’s next</H2>
      <p>
        Our Hello World API is open to everyone. In a real app, most endpoints should only answer users who are logged in. Next, in
        <strong> Part 2</strong>, you build <strong>authentication</strong>: registration, login, JWT tokens and logout. It starts at
        <L to="authentication/settings"> Authentication Settings</L>.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function ProductModel() {
  return (
    <>
      <Callout type="impl" title="Part 3 starts here">
        Authentication is finished (Part 2): users can register and log in, and every new view is protected by default. Now we
        build the product features: model → migrations → serializer → views → URLs → image upload → testing.
      </Callout>

      <H2>What is a model?</H2>
      <p>
        A <strong>model</strong> is a Python class that describes a database table. Each attribute is a column and each object is
        a row. You work with Python (<code>Product.objects.create(...)</code>) instead of writing SQL.
      </p>

      <H2>The Product model</H2>
      <Code lang="python" file="backend/products/models.py" code={CODE.model} lines />
      <p><code>from django.db import models</code> gives us <code>models.Model</code> (the base class for every model) and the field types.</p>
      <Table head={['Field', 'What it stores']} rows={[
        [<code>name</code>, 'Short text, up to 100 characters.'],
        [<code>description</code>, 'Long text, no limit.'],
        [<code>price</code>, 'An exact number with 2 decimal places (up to 10 digits).'],
        [<code>image</code>, 'The path to an uploaded image, saved in media/products/.'],
        [<code>created_at</code>, 'The date and time the product was created, filled in automatically.'],
      ]} />
      <ul>
        <li><strong>No <code>id</code> field?</strong> Django adds it automatically: 1, 2, 3… It’s the number in URLs like <code>/api/products/1/</code>.</li>
        <li><strong>Why <code>DecimalField</code> for prices?</strong> Normal floats aren’t exact (<code>0.1 + 0.2</code> gives <code>0.30000000000000004</code>). Decimals are.</li>
        <li><strong><code>auto_now_add=True</code></strong> fills in <code>created_at</code> once, when the product is created.</li>
        <li><strong><code>__str__</code></strong> shows the product’s name in the admin instead of “Product object (1)”.</li>
        <li>No field is optional, so a product always needs every field, including an image.</li>
      </ul>

      <H2>Migrations</H2>
      <p>
        Writing the class doesn’t create the table. A <strong>migration</strong> is a file that tells Django how to create or change
        tables. You need two commands:
      </p>
      <Code lang="bash" file="backend/">{`
python manage.py makemigrations
python manage.py migrate
`}</Code>
      <ul>
        <li><code>makemigrations</code> <strong>writes</strong> the migration file from your models.</li>
        <li><code>migrate</code> <strong>applies</strong> it to the database.</li>
      </ul>
      <Code lang="text" file="makemigrations output">{`
Migrations for 'products':
  products\\migrations\\0001_initial.py
    + Create model Product
`}</Code>
      <p>The file it creates looks like this. You don’t edit it by hand:</p>
      <Code lang="python" file="backend/products/migrations/0001_initial.py" code={CODE.migration} />
      <p>
        If you already ran <code>migrate</code> in Part 2, only the new line <code>Applying products.0001_initial... OK</code> appears.
        On a fresh database, <code>migrate</code> also creates Django’s own tables (users, admin) and the token blacklist tables
        in one go:
      </p>
      <Code lang="text" file="migrate output (abridged)">{`
Operations to perform:
  Apply all migrations: admin, auth, contenttypes, products, sessions, token_blacklist
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying auth.0001_initial... OK
  ...
  Applying products.0001_initial... OK
  Applying sessions.0001_initial... OK
  Applying token_blacklist.0001_initial... OK
  ...
  Applying token_blacklist.0013_alter_blacklistedtoken_options_and_more... OK
`}</Code>
      <Callout type="tip">Every time you change the model, run both commands again.</Callout>

      <H2>Showing products in the admin</H2>
      <Code lang="python" file="backend/products/admin.py" code={CODE.admin} />
      <ul>
        <li><code>from django.contrib import admin</code>: Django’s admin site.</li>
        <li><code>from .models import Product</code>: our model (<code>.</code> means “this app”).</li>
        <li><code>admin.site.register(Product)</code>: lets you see and edit products at <code>/admin/</code>. It’s a quick way to check what your API saved.</li>
      </ul>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        [<code>no such table: products_product</code>, 'Migrations were not applied.', <>Run <code>makemigrations</code>, then <code>migrate</code>.</>],
        ['“No changes detected”', <><code>'products'</code> is missing from INSTALLED_APPS.</>, 'Add it to settings.py.'],
        [<>Server won’t start: <code>fields.E210</code></>, 'ImageField needs Pillow.', <code>pip install pillow</code>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Serializers() {
  return (
    <>
      <p>
        <code>products/serializers.py</code> holds the serializers. New to serializers? Read
        <L to="core-concepts/serializers-and-views"> Serializers and API views</L> first.
      </p>

      <H2>Imports</H2>
      <Code lang="python" file="backend/products/serializers.py" code={CODE.serializerImports} />
      <ul>
        <li><code>serializers</code>: DRF’s serializer classes and errors (<code>ModelSerializer</code>, <code>ValidationError</code>).</li>
        <li><code>Product</code>: the model that <code>ProductSerializer</code> is built from.</li>
        <li><code>User</code>, <code>UniqueValidator</code>, <code>validate_password</code>, <code>DjangoValidationError</code>: used by <code>RegisterSerializer</code>.</li>
      </ul>

      <H2>RegisterSerializer</H2>
      <p>The first class in the file, <code>RegisterSerializer</code>, was written in Part 2 for the registration endpoint. It is explained in <L to="authentication/registration">Registration</L>. <code>ProductSerializer</code> is added below it.</p>

      <H2>ModelSerializer</H2>
      <p>
        <code>ProductSerializer</code> extends <code>ModelSerializer</code>. It reads a model and creates the fields automatically,
        including their rules (like “name is at most 100 characters”). You don’t have to write those rules twice.
      </p>
      <p>The inner <code>class Meta</code> says which <code>model</code> to use and which <code>fields</code> to include.</p>

      <H2>ProductSerializer</H2>
      <p>Used by all five product views. Most of it is generated; the only custom code is the image check.</p>
      <Code lang="python" file="backend/products/serializers.py" code={CODE.productSerializer} lines mark={['def validate_image', 'value.size', 'allowed_extensions =']} />
      <ul>
        <li><strong><code>fields = '__all__'</code></strong>: includes every model field.</li>
        <li><strong><code>id</code> and <code>created_at</code></strong> are <em>read-only</em>: they appear in responses, but clients can’t set them.</li>
        <li><strong><code>validate_image</code></strong>: extra rules for the image field (below).</li>
      </ul>

      <H2>Custom validation: validate_image</H2>
      <p>
        DRF automatically runs any method named <code>validate_&lt;field name&gt;</code> during <code>is_valid()</code>. So
        <code> validate_image</code> runs for the <code>image</code> field, receiving the uploaded file as <code>value</code>.
      </p>
      <p>It only runs after DRF has already confirmed the file is a real image. Then it adds two rules:</p>
      <H3>Rule 1: at most 2 MB</H3>
      <Code lang="python">{`
if value.size > 2 * 1024 * 1024:
    raise serializers.ValidationError(
        "Image size should not exceed 2 MB"
    )
`}</Code>
      <p><code>value.size</code> is in bytes. <code>2 * 1024 * 1024</code> is 2 MB.</p>
      <H3>Rule 2: only jpg, jpeg or png</H3>
      <Code lang="python">{`
allowed_extensions = ['jpg', 'jpeg', 'png']
extension = value.name.split('.')[-1].lower()
`}</Code>
      <p>This takes the text after the last dot in the file name (<code>mouse.PNG</code> → <code>png</code>) and checks it is allowed.</p>
      <p>
        Raising <code>ValidationError</code> stops the save and returns a 400 error. At the end, <code>return value</code> passes the
        file on. A validator must always return the value.
      </p>

      <H2>What the serializer returns</H2>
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
      <p>The image is a relative path because the views don’t pass the request to the serializer.</p>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['A validator never runs', <>The name doesn’t match the field (e.g. <code>validate_images</code>).</>, <>Name it <code>validate_&lt;field&gt;</code> exactly.</>],
        ['The image disappears after adding a validator', <>The validator forgot <code>return value</code>.</>, 'Always return the value.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Views() {
  return (
    <>
      <p>
        All views live in <code>products/views.py</code>. Each one is a function with <code>@api_view</code>. The authentication
        views at the top of the file were written in Part 2; the product views are added below them. This page explains what
        the product views share; each one is explained on its own CRUD page.
      </p>

      <H2>Imports</H2>
      <Code lang="python" file="backend/products/views.py" code={CODE.viewImports} />
      <H3>Used by the product views</H3>
      <ul>
        <li><code>get_object_or_404</code>: gets one row, or returns a 404 error if it doesn’t exist.</li>
        <li><code>status</code>: named HTTP status codes, like <code>status.HTTP_201_CREATED</code>.</li>
        <li><code>api_view</code>: turns a function into a DRF view and lists its allowed methods.</li>
        <li><code>permission_classes</code>: says who may call a view.</li>
        <li><code>parser_classes</code>: says which body formats a view accepts.</li>
        <li><code>MultiPartParser</code>, <code>FormParser</code>: read form data with files (used for image uploads).</li>
        <li><code>IsAuthenticated</code>: only logged-in users may call the view.</li>
        <li><code>Response</code>: sends data back to the client as JSON.</li>
        <li><code>Product</code>, <code>ProductSerializer</code>: our model and its serializer.</li>
      </ul>
      <H3>Used by the authentication views</H3>
      <p>
        <code>settings</code>, <code>authenticate</code>, <code>User</code>, <code>ObjectDoesNotExist</code>,
        <code> CsrfViewMiddleware</code>, <code>get_token</code>, <code>authentication_classes</code>,
        <code> throttle_classes</code>, <code>throttle_scope</code>, <code>AuthenticationFailed</code>,
        <code> PermissionDenied</code>, <code>AllowAny</code>, <code>ScopedRateThrottle</code>, everything from
        <code> rest_framework_simplejwt</code>, and <code>RegisterSerializer</code>. They support login, tokens and CSRF
        protection; each one is explained in <L to="authentication/csrf-and-cookies" s="authentication-imports">Authentication imports</L>.
      </p>

      <H2>What’s in the file</H2>
      <Table head={['Function', 'Method', 'Explained in']} rows={[
        [<code>create_product</code>, <Method m="POST" />, <L to="crud/create">Create</L>],
        [<code>get_products</code>, <Method m="GET" />, <L to="crud/read">Retrieve</L>],
        [<code>get_product</code>, <Method m="GET" />, <L to="crud/read">Retrieve</L>],
        [<code>update_product</code>, <><Method m="PUT" /> <Method m="PATCH" /></>, <L to="crud/update">Update</L>],
        [<code>delete_product</code>, <Method m="DELETE" />, <L to="crud/delete">Delete</L>],
      ]} />
      <p>
        The top of the file also contains the authentication helpers and views (<code>CSRFCheck</code>, <code>enforce_csrf</code>,
        the refresh-cookie helpers, <code>user_data</code>, <code>get_csrf_token</code>, <code>register</code>, <code>login</code>,
        <code> refresh_access_token</code>, <code>logout</code>), explained in the <L to="authentication/csrf-and-cookies">Authentication</L> section. All five product views require a logged-in user.
      </p>

      <H2>Anatomy of a view</H2>
      <Code lang="python" file="backend/products/views.py" code={CODE.createProduct} lines />
      <Steps>
        <li><strong>Decorators</strong><code>@api_view(['POST'])</code> allows only POST. <code>@permission_classes</code> requires login. <code>@parser_classes</code> accepts form data with files.</li>
        <li><strong>Build the serializer</strong>with the data the client sent (<code>request.data</code>).</li>
        <li><strong>Validate</strong><code>is_valid()</code> checks every field.</li>
        <li><strong>Save and respond</strong>If valid, save and return 201 with the new product.</li>
        <li><strong>Otherwise</strong>return the errors with 400.</li>
      </Steps>
      <p>Every product view returns a dictionary with a <code>"message"</code> and, when there is something to return, <code>"data"</code>.</p>

      <H2>Decorator order matters</H2>
      <p>
        <code>@api_view</code> must always be the <strong>top</strong> decorator. If another decorator is placed above it, that decorator
        is silently ignored. There’s no error; it just doesn’t work.
      </p>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['405 Method Not Allowed', 'The method isn’t listed in @api_view.', 'Use the right method for the endpoint.'],
        ['A decorator has no effect', '@api_view is not on top.', 'Move @api_view to the top.'],
        ['500 error, view returned None', 'Some path through the function has no return.', 'Make every path return a Response.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Urls() {
  return (
    <>
      <p>
        URL routing was set up in Part 2: <code>config/urls.py</code> sends every <code>api/</code> URL to <code>products/urls.py</code>
        (see <L to="authentication/urls">URL routing and authentication URLs</L>). Now we add the five product routes to the same
        <code> products/urls.py</code> file, so the product views can be reached.
      </p>

      <H2>How Django finds a product view</H2>
      <p>Example: <code>PATCH /api/products/5/update/</code></p>
      <Steps>
        <li><strong>Project URLs</strong><code>config/urls.py</code> sees <code>api/</code> and passes the rest (<code>products/5/update/</code>) to the app.</li>
        <li><strong>App URLs</strong><code>products/urls.py</code> matches <code>products/&lt;int:pk&gt;/update/</code> and captures <code>5</code>.</li>
        <li><strong>Call the view</strong>Django runs <code>update_product(request, pk=5)</code>.</li>
        <li><strong>No match</strong>Django returns a 404 page.</li>
      </Steps>

      <H2>App URLs</H2>
      <Code lang="python" file="backend/products/urls.py" code={CODE.appUrls} lines mark={["path('products/"]} />
      <ul>
        <li><code>from .views import (...)</code> imports each view function from <code>views.py</code>.</li>
        <li>Each <code>path()</code> has a URL pattern, the view to call, and a <code>name</code> (a label other code can use to refer to the URL).</li>
        <li>The first five routes are the authentication endpoints from Part 2 (see <L to="authentication/urls">Authentication URLs</L>).</li>
        <li>The last five are the product routes. <strong><code>&lt;int:pk&gt;</code></strong> captures a number from the URL and passes it to the view as <code>pk</code> (short for “primary key”, the product’s id).</li>
        <li>The product views are imported in the same <code>from .views import (...)</code> list as the authentication views.</li>
      </ul>
      <p>
        Uploaded product images are served by the <code>static(settings.MEDIA_URL, …)</code> line in <code>config/urls.py</code>, explained
        in <L to="image-upload/media-configuration" s="serving-files-during-development">Serving files during development</L>.
      </p>
      <Callout type="tip">Always end URLs with <code>/</code>. A POST to a URL without the trailing slash fails.</Callout>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['Error about APPEND_SLASH on POST', 'The URL has no trailing slash.', <>Add <code>/</code> at the end.</>],
        [<code>unexpected keyword argument</code>, <>The name in <code>&lt;int:…&gt;</code> doesn’t match the view’s parameter.</>, <>Use <code>&lt;int:pk&gt;</code> with <code>def view(request, pk)</code>.</>],
      ]} />
    </>
  );
}

export default [
  { slug: 'backend/project-and-app', group: GROUP, title: 'Creating the Project and App', nav: '1. Project, app & packages', Body: ProjectAndApp,
    lede: 'Install the packages, then create the Django project and the products app from an empty folder.' },
  { slug: 'backend/settings', group: GROUP, title: 'Configuring Settings', nav: '3. Configuring settings.py', Body: Settings,
    lede: 'The general settings: apps, middleware, database and media files.' },
  { slug: 'backend/hello-world', group: GROUP, title: 'First DRF Program – Hello World API', nav: '4. First DRF program: Hello World', Body: HelloWorld,
    lede: 'Build and test your first API: one view, one URL, and a JSON response.' },
  { slug: 'backend/product-model', group: GROUP, title: 'Product Model and Migrations', nav: '1–2. Product model & migrations', Body: ProductModel,
    lede: 'The database table behind the product API, and how to create it.' },
  { slug: 'backend/serializers', group: GROUP, title: 'Product Serializer and Validation', nav: '3. Product serializer', Body: Serializers,
    lede: 'The product serializer, and how the image is checked.' },
  { slug: 'backend/views', group: GROUP, title: 'Product API Views', nav: '4. Product API views', Body: Views,
    lede: 'The imports in views.py, and what every product view has in common.' },
  { slug: 'backend/urls', group: GROUP, title: 'Connecting Product URLs', nav: '6. Product URLs', Body: Urls,
    lede: 'Add the five product routes so Django can reach the product views.' },
];
