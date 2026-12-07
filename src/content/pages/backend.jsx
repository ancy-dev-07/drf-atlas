import {
  Callout, Code, H2, H3, L, Mistakes, Steps, Table, Method,
} from '../../components/docs.jsx';
import { CODE } from '../../lib/source.js';

const GROUP = 'Building the Backend';

/* ------------------------------------------------------------------ */
function ProjectAndApp() {
  return (
    <>
      <p>
        This page shows how the project was created from an empty folder. Run each command with your virtual environment
        active (see <L to="getting-started/installation">Installation</L>).
      </p>

      <H2>Step 1: Install the packages</H2>
      <Code lang="bash">{`
pip install django djangorestframework djangorestframework-simplejwt pillow django-cors-headers
`}</Code>
      <Table head={['Package', 'Name used in code', 'What it’s for']} rows={[
        [<code>django</code>, <code>django</code>, 'The web framework.'],
        [<code>djangorestframework</code>, <code>rest_framework</code>, 'API views and serializers.'],
        [<code>djangorestframework-simplejwt</code>, <code>rest_framework_simplejwt</code>, 'Access tokens for logging in.'],
        [<code>pillow</code>, <code>PIL</code>, 'Image checking (needed by ImageField).'],
        [<code>django-cors-headers</code>, <code>corsheaders</code>, 'Lets the React frontend call the API.'],
      ]} />
      <p>Notice that the install name and the name used in code are often different.</p>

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
        <li><strong>Configure settings</strong><L to="backend/settings">Settings</L></li>
        <li><strong>Create the model</strong><L to="backend/product-model">Product model</L></li>
        <li><strong>Write serializers</strong><L to="backend/serializers">Serializers</L></li>
        <li><strong>Write views</strong><L to="backend/views">Views</L></li>
        <li><strong>Connect URLs</strong><L to="backend/urls">URL routing</L></li>
      </Steps>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Settings() {
  return (
    <>
      <p><code>backend/config/settings.py</code> is the control panel of the project. This page covers the settings the product API depends on.</p>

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
      <p>Default settings for every DRF view, so you don’t have to repeat them on each function.</p>
      <Code lang="python" file="backend/config/settings.py" code={CODE.restFramework} lines />
      <ul>
        <li><strong><code>JWTAuthentication</code></strong>: DRF finds the user from the access token in the <code>Authorization: Bearer …</code> header.</li>
        <li><strong><code>IsAuthenticated</code></strong>: every view requires login unless it says otherwise. All product views use this, so a new view is protected by default.</li>
        <li><strong><code>DEFAULT_THROTTLE_RATES</code></strong>: limits login attempts. It is used only by the login view.</li>
      </ul>

      <H2>MEDIA_URL and MEDIA_ROOT</H2>
      <Code lang="python" file="backend/config/settings.py" code={CODE.media} />
      <ul>
        <li><code>MEDIA_ROOT</code>: the folder where uploaded images are saved (<code>backend/media/</code>). <code>BASE_DIR</code> is the <code>backend/</code> folder.</li>
        <li><code>MEDIA_URL</code>: the web address where they can be opened (<code>/media/…</code>).</li>
      </ul>
      <p>More in <L to="image-upload/media-configuration">Media configuration</L>.</p>

      <H2>Database</H2>
      <Code lang="python" file="backend/config/settings.py" code={CODE.databases} />
      <p>SQLite keeps the whole database in one file, <code>backend/db.sqlite3</code>. It needs no setup.</p>

      <H2>Other settings in the file</H2>
      <ul>
        <li><code>DEBUG = True</code> shows detailed error pages and lets Django serve uploaded images. Turn it off on a real server.</li>
        <li><code>SECRET_KEY</code> is used by Django for security, and also signs the access tokens. Keep it secret.</li>
        <li><code>SIMPLE_JWT</code>, the CORS, CSRF and refresh-cookie settings at the end of the file configure authentication and the frontend connection. They are explained in <L to="authentication/settings">Authentication Settings</L>.</li>
      </ul>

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
function ProductModel() {
  return (
    <>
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
      <p><code>migrate</code> also creates Django’s own tables (users, admin) and the token blacklist tables:</p>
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
      <p>The first class in the file, <code>RegisterSerializer</code>, is used by the registration endpoint. It is explained in <L to="authentication/registration">Registration</L>.</p>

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
      <Callout type="note">
        Just above this class, the file repeats <code>from rest_framework import serializers</code> and
        <code> from .models import Product</code>, and keeps an older version of <code>ProductSerializer</code> as comments.
        The repeated imports do nothing harmful, and the commented code is ignored.
      </Callout>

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
        All views live in <code>products/views.py</code>. Each one is a function with <code>@api_view</code>. This page
        explains what the product views share; each one is explained on its own CRUD page.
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
      <H2>What is URL routing?</H2>
      <p>
        When a request arrives, Django must decide which view handles it. <strong>URL routing</strong> is the list of rules for that:
        “if the URL looks like this, call that function”. The list is called <code>urlpatterns</code>.
      </p>
      <p>This project has two URL files: one for the whole project, one for the products app.</p>

      <H2>How Django finds a view</H2>
      <p>Example: <code>PATCH /api/products/5/update/</code></p>
      <Steps>
        <li><strong>Project URLs</strong><code>config/urls.py</code> sees <code>api/</code> and passes the rest (<code>products/5/update/</code>) to the app.</li>
        <li><strong>App URLs</strong><code>products/urls.py</code> matches <code>products/&lt;int:pk&gt;/update/</code> and captures <code>5</code>.</li>
        <li><strong>Call the view</strong>Django runs <code>update_product(request, pk=5)</code>.</li>
        <li><strong>No match</strong>Django returns a 404 page.</li>
      </Steps>

      <H2>Project URLs</H2>
      <Code lang="python" file="backend/config/urls.py" code={CODE.rootUrls} lines mark={["path('api/'", 'static(']} />
      <ul>
        <li><code>admin</code>: Django’s admin site. <code>path</code> creates a URL rule; <code>include</code> hands a URL prefix to another URL file.</li>
        <li><code>settings</code>, <code>static</code>: used to serve uploaded images.</li>
        <li><code>path('admin/', …)</code>: the Django admin.</li>
        <li><code>path('api/', include('products.urls'))</code>: every URL starting with <code>api/</code> goes to the products app.</li>
        <li><code>if settings.DEBUG: urlpatterns += static(…)</code>: serves files from <code>MEDIA_ROOT</code> at <code>/media/…</code>, only while <code>DEBUG</code> is on.</li>
      </ul>

      <H2>App URLs</H2>
      <Code lang="python" file="backend/products/urls.py" code={CODE.appUrls} lines mark={["path('products/"]} />
      <ul>
        <li><code>from .views import (...)</code> imports each view function from <code>views.py</code>.</li>
        <li>Each <code>path()</code> has a URL pattern, the view to call, and a <code>name</code> (a label other code can use to refer to the URL).</li>
        <li>The first five routes are the authentication endpoints (see <L to="authentication/urls">Authentication URLs</L>).</li>
        <li>The last five are the product routes. <strong><code>&lt;int:pk&gt;</code></strong> captures a number from the URL and passes it to the view as <code>pk</code> (short for “primary key”, the product’s id).</li>
      </ul>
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
  { slug: 'backend/project-and-app', group: GROUP, title: 'Creating the Project and App', nav: 'Project, app & packages', Body: ProjectAndApp,
    lede: 'Create the Django project and the products app from an empty folder.' },
  { slug: 'backend/settings', group: GROUP, title: 'Configuring Settings', Body: Settings,
    lede: 'The settings the product API depends on, and what each one does.' },
  { slug: 'backend/product-model', group: GROUP, title: 'Product Model and Migrations', nav: 'Product model & migrations', Body: ProductModel,
    lede: 'The database table behind the API, and how to create it.' },
  { slug: 'backend/serializers', group: GROUP, title: 'Serializers and Validation', nav: 'Serializers & validation', Body: Serializers,
    lede: 'The product serializer, and how the image is checked.' },
  { slug: 'backend/views', group: GROUP, title: 'Function-Based Views', Body: Views,
    lede: 'The imports in views.py, and what every product view has in common.' },
  { slug: 'backend/urls', group: GROUP, title: 'URL Routing', Body: Urls,
    lede: 'How Django connects a URL to the right view.' },
];
