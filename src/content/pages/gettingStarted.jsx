import {
  Callout, Chain, Code, Compare, H2, H3, L, LinkGrid, Mistakes, Steps, Table,
} from '../../components/docs.jsx';
import { hrefFor } from '../../lib/router.js';

const GROUP = 'Getting Started';

/* ------------------------------------------------------------------ */
function Introduction() {
  return (
    <>
      <header className="home-hero">
        <p className="eyebrow">DRF Atlas · Documentation</p>
        <h1>Build a Product Catalogue API with Django REST Framework</h1>
        <p className="lede" style={{ marginBottom: 0 }}>
          A step-by-step guide to building a REST API with Django and Django REST Framework,
          securing it with JWT authentication, and connecting it to a React frontend.
        </p>
        <div className="home-actions">
          <a className="btn primary" href={hrefFor('getting-started/installation')}>Installation</a>
          <a className="btn" href={hrefFor('core-concepts/django-vs-drf')}>Core concepts</a>
          <a className="btn" href={hrefFor('api/overview')}>API reference</a>
        </div>
      </header>

      <H2>What are we going to build?</H2>
      <p>
        In this guide, we build a full-stack <strong>Product Catalogue</strong> application. Users can create an account,
        sign in, and manage products with names, descriptions, prices, and uploaded images.
      </p>
      <p>
        The project is split into two separate applications that talk over HTTP:
      </p>
      <Compare
        left={{
          title: 'Backend (Django + DRF + SQLite)',
          body: (
            <ul>
              <li>Built with Python, Django, Django REST Framework, JWT authentication, and SQLite.</li>
              <li>Stores users and products, checks login credentials, validates incoming data, saves uploaded product images, and serves JSON over API endpoints.</li>
            </ul>
          ),
        }}
        right={{
          title: 'Frontend (React + Vite + Axios)',
          body: (
            <ul>
              <li>Built with React, Vite, JavaScript, and Axios.</li>
              <li>Runs in the browser, renders the pages and forms, manages the user’s login session, and sends HTTP requests to the Django API.</li>
            </ul>
          ),
        }}
      />

      <H2>Understanding the project</H2>
      <p>
        Think of the application as a simple store catalogue where only signed-in users can view or edit products.
        Here is what a user can do in the project:
      </p>
      <ul>
        <li><strong>Register an account:</strong> Create a new user with a username, unique email, and validated password.</li>
        <li><strong>Log in:</strong> Sign in with username and password to receive a JWT access token and an HttpOnly refresh cookie.</li>
        <li><strong>View products:</strong> Fetch all products or inspect a single product by its ID.</li>
        <li><strong>Add a product:</strong> Create a new product with name, description, price, and an image file.</li>
        <li><strong>Update a product:</strong> Replace all fields (<code>PUT</code>) or update selected fields (<code>PATCH</code>).</li>
        <li><strong>Delete a product:</strong> Remove a product from the database.</li>
        <li><strong>Upload product images:</strong> Upload JPG, JPEG, or PNG images (up to 2 MB), stored on disk under <code>media/products/</code>.</li>
      </ul>
      <Callout type="note" title="What is built vs. still unfinished">
        The <strong>Django REST Framework backend</strong> implements all seven actions above, and every endpoint can be
        tested with Thunder Client. On the <strong>React frontend</strong>, registration, login, token refresh, logout,
        the product API client (<code>productService.js</code>), and the product list/delete view (<code>Products.jsx</code>)
        are implemented. The Dashboard, Add Product, and Edit Product routes in <code>App.jsx</code> currently show
        placeholder headings and are not built as working forms yet (see <L to="frontend/products">Product Pages</L>).
      </Callout>

      <H2>How the frontend and backend work together</H2>
      <p>
        The React app runs on <code>http://localhost:5173</code> and the Django API runs on <code>http://127.0.0.1:8000</code>.
        React never reads the SQLite database directly. Instead, every action follows this request-response cycle:
      </p>
      <Chain
        label="Frontend to backend communication flow"
        items={['React frontend', 'HTTP request', 'DRF backend', 'Database', 'DRF response', 'React frontend']}
      />
      <Steps>
        <li>
          <strong>React frontend starts the request</strong>
          A user clicks a button or opens a page—for example, opening the Products page calls <code>getProducts()</code> in <code>productService.js</code>.
        </li>
        <li>
          <strong>HTTP request leaves the browser</strong>
          Axios sends an HTTP request (such as <code>GET /api/products/</code>) with any required headers, like <code>Authorization: Bearer &lt;token&gt;</code>, or form/JSON data.
        </li>
        <li>
          <strong>DRF backend checks and processes it</strong>
          Django matches the URL to a view. DRF verifies the user’s token and permissions, then passes incoming data through a serializer to check for errors.
        </li>
        <li>
          <strong>Database reads or saves data</strong>
          Through Django models, the view queries or updates rows in <code>db.sqlite3</code> (and writes any uploaded image file into <code>media/products/</code>).
        </li>
        <li>
          <strong>DRF response returns JSON</strong>
          The serializer converts the database object into JSON, and DRF sends back an HTTP status code (such as <code>200 OK</code> or <code>201 Created</code>) with the JSON body.
        </li>
        <li>
          <strong>React frontend updates the screen</strong>
          Axios hands the response data back to React, which updates component state and displays the result (or an error message if something failed).
        </li>
      </Steps>

      <H2>Technologies used</H2>
      <p>
        Each tool in this project has one clear job. Notice that <strong>Django</strong> and <strong>Django REST Framework</strong> are
        separate layers: Django runs the core web framework and database, while DRF adds the API layer on top.
      </p>
      <Table
        head={['Technology', 'What it is', 'Why we use it in this project']}
        rows={[
          ['Python', 'Programming language', 'Runs the backend code, Django views, serializers, and validation logic.'],
          ['Django', 'Python web framework', 'Handles URL routing, database models, migrations, user accounts, password hashing, settings, and the admin site.'],
          ['Django REST Framework (DRF)', 'API toolkit built on top of Django', 'Adds @api_view, Request and Response objects, serializers, JSON/multipart parsers, permissions, and throttling.'],
          ['JWT (Simple JWT)', 'Token-based authentication standard', 'Issues short-lived access tokens and rotating HttpOnly refresh cookies so protected endpoints know who is logged in.'],
          ['SQLite', 'File-based relational database', 'Stores User accounts, Product records, and blacklisted refresh tokens in db.sqlite3 with zero extra server setup.'],
          ['Pillow', 'Python image library', 'Used by Django’s ImageField to verify that uploaded product files are valid images.'],
          ['React', 'JavaScript UI library', 'Builds the interactive user interface, forms, protected routes, and shared authentication state.'],
          ['Vite', 'Frontend build tool and dev server', 'Serves the React app locally at localhost:5173 and bundles it quickly.'],
          ['JavaScript', 'Browser programming language', 'Used to write all React components, context providers, and API service functions.'],
          ['Axios', 'HTTP client library for JavaScript', 'Sends requests to the DRF backend, attaches Bearer tokens, handles cookies, and refreshes expired tokens automatically.'],
        ]}
      />

      <H2>What you will learn</H2>
      <p>By working through this documentation, you will learn how to:</p>
      <ul>
        <li>Create a Django project (<code>config/</code>) and app (<code>products/</code>), and configure settings for DRF, CORS, JWT, and media files.</li>
        <li>Understand REST APIs, HTTP methods (<code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>), status codes, and JSON.</li>
        <li>Write function-based API views with DRF’s <code>@api_view</code> decorator and wire them up in <code>urls.py</code>.</li>
        <li>Use <code>ModelSerializer</code> classes to validate incoming data and convert Django models to JSON.</li>
        <li>Implement JWT authentication with registration, login, CSRF checks, cookie-based token refresh, and logout.</li>
        <li>Protect product endpoints using <code>JWTAuthentication</code> and <code>IsAuthenticated</code> permissions.</li>
        <li>Build complete Product CRUD operations with clear success and error responses.</li>
        <li>Accept, validate, store, and serve uploaded product images using <code>multipart/form-data</code>.</li>
        <li>Test authentication and CRUD endpoints directly using Thunder Client.</li>
        <li>Connect a React + Vite frontend to the backend with environment variables and a shared Axios instance (<code>api.js</code>).</li>
        <li>Build frontend authentication (<code>authService</code>, <code>AuthContext</code>, <code>ProtectedRoute</code>, login/register pages) and connect to product endpoints.</li>
      </ul>

      <H2>How to use this documentation</H2>
      <p>
        Each chapter explains the real project files step by step—both <em>what</em> the code does and <em>why</em> it is written
        that way. Follow the sections in this order:
      </p>
      <Steps>
        <li>
          <strong><L to="getting-started/introduction">1. Introduction</L></strong>
          Understand the Product Catalogue project, the technologies involved, and how React and DRF communicate.
        </li>
        <li>
          <strong><L to="getting-started/installation">2. Installation and Setup</L></strong>
          Create your Python virtual environment, install packages, run migrations, and verify both servers start.
          Check <L to="getting-started/project-structure">Project Structure</L> to see where every file lives.
        </li>
        <li>
          <strong><L to="core-concepts/django-vs-drf">3. Core Concepts</L></strong>
          Learn how Django differs from DRF, trace the request lifecycle, and review HTTP, REST, JSON, serializers, and permissions.
        </li>
        <li>
          <strong><L to="backend/project-and-app">4. Building the Backend</L></strong>
          Create your first Django project and <code>products</code> app, configure <code>settings.py</code>, and write the <code>Product</code> model, serializer, views, and URLs.
        </li>
        <li>
          <strong><L to="authentication/settings">5. Authentication, CRUD, Images &amp; Testing</L></strong>
          Add JWT authentication, explore each <L to="crud/create">Product CRUD</L> endpoint and <L to="image-upload/fundamentals">Image Upload</L>, and test everything with <L to="testing/thunder-client-setup">Thunder Client</L>.
        </li>
        <li>
          <strong><L to="frontend/project-setup">6. Building the Frontend</L></strong>
          Set up React + Vite, configure Axios, implement login and registration, and connect to the product endpoints.
        </li>
      </Steps>

      <H2>Sections</H2>
      <LinkGrid items={[
        { to: 'getting-started/installation', title: 'Installation', text: 'Set up and run the project.' },
        { to: 'core-concepts/django-vs-drf', title: 'Core concepts', text: 'The request lifecycle, REST, HTTP, JSON, serializers and views.' },
        { to: 'backend/project-and-app', title: 'Backend 1: Django setup', text: 'Create the project and app, install packages, configure settings.' },
        { to: 'authentication/settings', title: 'Backend 2: Authentication', text: 'Registration, login, JWT tokens, refresh cookie, CSRF and logout.' },
        { to: 'backend/product-model', title: 'Backend 3: Product CRUD', text: 'Model, serializer, views, URLs, image upload and testing.' },
        { to: 'frontend/project-setup', title: 'Frontend 1: Setup and structure', text: 'Create the React + Vite app and its folders.' },
        { to: 'frontend/environment', title: 'Frontend 2: API configuration', text: 'Environment variables, Axios and api.js.' },
        { to: 'frontend/auth-service', title: 'Frontend 3: Authentication', text: 'authService, AuthContext, ProtectedRoute and the auth pages.' },
        { to: 'frontend/products', title: 'Frontend 4: Product CRUD', text: 'The product service and pages, and what is still unfinished.' },
        { to: 'api/overview', title: 'API reference', text: 'Every product endpoint in one place.' },
        { to: 'troubleshooting/http-errors', title: 'Troubleshooting', text: 'Common errors and how to fix them.' },
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Installation() {
  return (
    <>
      <H2>Requirements</H2>
      <p>
        Before writing backend code, make sure these five tools are ready on your computer. Django 6.1 requires
        <strong> Python 3.12 or newer</strong> (this documentation was tested with Python 3.14.3).
      </p>
      <Table
        head={['Tool', 'What it is', 'Why we need it', 'How to check']}
        rows={[
          [
            'Python (3.12+)',
            'Programming language runtime',
            'Django and DRF run on Python.',
            <code>python --version</code>,
          ],
          [
            'pip',
            'Python package installer (comes with Python)',
            'Installs Django, DRF, and backend libraries.',
            <code>pip --version</code>,
          ],
          [
            'VS Code',
            'Source code editor',
            'To edit Python files and manage the project.',
            <code>code --version</code>,
          ],
          [
            'Terminal / PowerShell',
            'Command-line shell (built into your OS)',
            'To create folders, activate venv, and run Django commands.',
            'Open PowerShell (Windows) or Terminal (macOS/Linux)',
          ],
          [
            'Thunder Client',
            'VS Code REST API client extension',
            'To send test HTTP requests to API endpoints.',
            'VS Code Extensions → search “Thunder Client”',
          ],
        ]}
      />
      <p>Run this in your terminal to confirm Python and pip are installed:</p>
      <Code lang="bash">{`
python --version
# Python 3.14.3
pip --version
`}</Code>
      <p>On macOS or Linux, use <code>python3 --version</code> and <code>pip3 --version</code> if <code>python</code> is not mapped to Python 3.</p>

      <H2>Create the main project folder</H2>
      <p>
        Create a dedicated workspace folder for the project and move into it. (If you already downloaded the project folder,
        just open it in your terminal instead.)
      </p>
      <Code lang="bash">{`
mkdir django_rest_crud_slide
cd django_rest_crud_slide
`}</Code>
      <p>By the end of the backend setup, this workspace folder will hold three things:</p>
      <div className="code tree">
        <div className="code-head"><span className="code-file">django_rest_crud_slide/</span><span className="code-lang">Tree</span></div>
        <pre><code>{[
          ['django_rest_crud_slide/', 'dir', '  # main workspace folder'],
          ['├── venv/', 'dir', '  # isolated Python environment'],
          ['├── requirements.txt', '', '  # pinned backend package versions'],
          ['└── backend/', 'dir', '  # Django project folder (contains manage.py)'],
        ].map(([t, cls, note], i) => (
          <span key={i} className="line"><span className={cls}>{t}</span><span className="note">{note}</span>{'\n'}</span>
        ))}</code></pre>
      </div>

      <H2>Create a virtual environment</H2>
      <p>
        A <strong>virtual environment</strong> is an isolated folder of Python packages for a single project. Using one ensures
        the packages you install for this API never conflict with other Python projects on your computer.
      </p>

      <H3>1. Create the virtual environment</H3>
      <p>Inside <code>django_rest_crud_slide/</code>, run:</p>
      <Code lang="bash" file="django_rest_crud_slide/">{`
python -m venv venv
`}</Code>
      <p>This creates a folder named <code>venv/</code>. You only run this command once per computer.</p>

      <H3>2. Activate the virtual environment</H3>
      <p>
        Activating tells your terminal to use the Python and <code>pip</code> inside <code>venv/</code> instead of the global
        system installation. Run this every time you open a new terminal:
      </p>
      <Code lang="bash" file="Windows (PowerShell)">{`
venv\\Scripts\\Activate.ps1
`}</Code>
      <Code lang="bash" file="macOS / Linux">{`
source venv/bin/activate
`}</Code>
      <p>When active, you will see <code>(venv)</code> at the beginning of your terminal prompt.</p>

      <H3>3. Deactivate the virtual environment</H3>
      <p>When you finish working or want to switch to another project, exit the virtual environment with:</p>
      <Code lang="bash" file="Windows / macOS / Linux">{`
deactivate
`}</Code>

      <H2 id="step-3-install-the-packages">Install backend packages</H2>
      <p>
        With <code>(venv)</code> active, install the five packages the backend needs in one command:
      </p>
      <Code lang="bash" file="(venv) django_rest_crud_slide/">{`
pip install django djangorestframework djangorestframework-simplejwt pillow django-cors-headers
`}</Code>
      <p>Each package handles a specific responsibility in our backend:</p>
      <Table head={['Package', 'Name used in code', 'Why we use it in this project']} rows={[
        [<code>django</code>, <code>django</code>, 'The core web framework. Provides URLs, database models and migrations, the built-in User model, password hashing, settings, and the admin site.'],
        [<code>djangorestframework</code>, <code>rest_framework</code>, <>Turns Django into a REST API. Provides <code>@api_view</code>, <code>Request</code>/<code>Response</code>, serializers, parsers, permissions, and throttling.</>],
        [<code>djangorestframework-simplejwt</code>, <code>rest_framework_simplejwt</code>, <>Creates and verifies JWT access and refresh tokens for login, and provides <code>token_blacklist</code> so logout can revoke refresh tokens.</>],
        [<code>pillow</code>, <code>PIL</code>, <>Python image library required by Django’s <code>ImageField</code> to validate uploaded product pictures.</>],
        [<code>django-cors-headers</code>, <code>corsheaders</code>, 'Adds Cross-Origin Resource Sharing (CORS) headers so browsers allow a separate frontend origin to call the API.'],
      ]} />

      <H3>Maintaining dependencies with requirements.txt</H3>
      <p>
        <code>requirements.txt</code> is a plain text file that lists every installed package along with its exact version
        (for example, <code>Django==6.1.3</code>). Maintaining it ensures another developer—or your future self—can recreate
        the exact same environment.
      </p>
      <p>Save your installed versions into <code>requirements.txt</code>:</p>
      <Code lang="bash" file="(venv) django_rest_crud_slide/">{`
pip freeze > requirements.txt
`}</Code>
      <p>This documentation was tested with these exact versions from the project’s <code>venv</code>:</p>
      <Code lang="text" file="requirements.txt">{`
asgiref==3.13.0
Django==6.1.3
django-cors-headers==4.9.0
djangorestframework==3.18.3
djangorestframework_simplejwt==5.5.1
pillow==13.0.0
PyJWT==2.15.1
sqlparse==0.6.1
tzdata==2026.6
`}</Code>
      <ul>
        <li><code>asgiref</code>, <code>sqlparse</code>, and <code>tzdata</code> are installed automatically by Django; <code>PyJWT</code> is installed by Simple JWT.</li>
        <li>To install every package listed in <code>requirements.txt</code> on another machine, activate a virtual environment and run:</li>
      </ul>
      <Code lang="bash" file="(venv) django_rest_crud_slide/">{`
pip install -r requirements.txt
`}</Code>
      <Callout type="note">
        The repository folder does not include a pre-generated <code>requirements.txt</code> yet—create it with <code>pip freeze &gt; requirements.txt</code> when you set up your environment.
      </Callout>

      <H2>Create the Django project and application</H2>
      <p>
        Next, create the <code>backend/</code> folder, initialize the Django project inside it, and create the <code>products</code> app.
      </p>
      <Callout type="note" title="Using the existing repository?">
        If you already have the <code>backend/</code> folder from the project files, simply run <code>cd backend</code> and skip ahead to <strong>Database setup</strong>.
      </Callout>

      <Steps>
        <li>
          <strong>Create the Django project</strong>
          Create a <code>backend/</code> directory, enter it, and create the project named <code>config</code>:
          <Code lang="bash" file="(venv) django_rest_crud_slide/">{`
mkdir backend
cd backend
django-admin startproject config .
`}</Code>
          The trailing dot (<code>.</code>) tells Django to place <code>manage.py</code> and <code>config/</code> directly inside <code>backend/</code> instead of creating an extra nested folder.
        </li>
        <li>
          <strong>Understand manage.py</strong>
          <code>manage.py</code> is Django’s command-line helper for this project. It points to <code>config.settings</code> so you can run database migrations, create apps, and start the server using <code>python manage.py ...</code> from inside <code>backend/</code>.
        </li>
        <li>
          <strong>Create the products application</strong>
          Inside <code>backend/</code>, create our feature app named <code>products</code>:
          <Code lang="bash" file="(venv) django_rest_crud_slide/backend/">{`
python manage.py startapp products
`}</Code>
        </li>
      </Steps>

      <H3>Project vs. application</H3>
      <ul>
        <li><strong>Django project (<code>config/</code>):</strong> Holds site-wide configuration—settings, installed apps, middleware, database setup, and root URLs. There is one project folder.</li>
        <li><strong>Django application (<code>products/</code>):</strong> Holds one feature module—its database models, views, serializers, and app-level URLs.</li>
      </ul>

      <H3>Expected backend folder structure</H3>
      <div className="code tree">
        <div className="code-head"><span className="code-file">backend/</span><span className="code-lang">Tree</span></div>
        <pre><code>{[
          ['backend/', 'dir', ''],
          ['├── manage.py', '', '  # Django command-line utility'],
          ['├── config/', 'dir', '  # project configuration package'],
          ['│   ├── __init__.py', '', ''],
          ['│   ├── settings.py', '', '  # project settings'],
          ['│   ├── urls.py', '', '  # root URL routes'],
          ['│   ├── asgi.py', '', ''],
          ['│   └── wsgi.py', '', ''],
          ['└── products/', 'dir', '  # feature application'],
          ['    ├── migrations/', 'dir', '  # database migration files'],
          ['    ├── __init__.py', '', ''],
          ['    ├── admin.py', '', ''],
          ['    ├── apps.py', '', ''],
          ['    ├── models.py', '', ''],
          ['    ├── tests.py', '', ''],
          ['    └── views.py', '', ''],
        ].map(([t, cls, note], i) => (
          <span key={i} className="line"><span className={cls}>{t}</span><span className="note">{note}</span>{'\n'}</span>
        ))}</code></pre>
      </div>
      <p>You will add <code>serializers.py</code> and <code>urls.py</code> inside <code>products/</code> later when building the API.</p>

      <H2>Basic Django settings</H2>
      <p>
        Before running the project, check the basic configuration in <code>backend/config/settings.py</code>. At this setup stage,
        you only need to understand these core settings:
      </p>
      <Table
        head={['Setting', 'What it configures']}
        rows={[
          [<code>DEBUG</code>, <>Set to <code>True</code> during local development to show detailed error pages. Turn it off in production.</>],
          [<code>ALLOWED_HOSTS</code>, <>List of allowed hostnames. When empty (<code>[]</code>) with <code>DEBUG = True</code>, Django allows <code>localhost</code> and <code>127.0.0.1</code>.</>],
          [<code>INSTALLED_APPS</code>, <>Lists every app Django loads—built-in <code>django.contrib.*</code> apps, <code>'rest_framework'</code>, and our <code>'products'</code> app.</>],
          [<code>MIDDLEWARE</code>, 'Functions that run on every request and response (security, sessions, CSRF protection, authentication).'],
          [<code>ROOT_URLCONF</code>, <>Set to <code>'config.urls'</code>, telling Django where to start matching incoming URLs.</>],
          [<code>DATABASES</code>, <>Configures SQLite to store all tables in <code>BASE_DIR / 'db.sqlite3'</code>.</>],
        ]}
      />
      <Code lang="python" file="backend/config/settings.py (core setup)">{`
DEBUG = True
ALLOWED_HOSTS = []

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'products',
]

ROOT_URLCONF = 'config.urls'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
`}</Code>
      <p>
        Additional settings for CORS, JWT tokens, throttling, and uploaded media files are covered later in
        <L to="backend/settings"> Configuring Settings</L> and <L to="authentication/settings">Authentication Settings</L>.
      </p>

      <H2>Database setup</H2>
      <p>
        Our project uses <strong>SQLite</strong>, which stores the entire database in a single local file (<code>backend/db.sqlite3</code>)
        and needs no external database server.
      </p>
      <ul>
        <li><strong>Migrations</strong> are Python files that describe changes to your database tables (such as creating a new table or adding a column).</li>
        <li><strong>Why we run them:</strong> Until migrations are applied, the tables for users, sessions, and products do not exist in <code>db.sqlite3</code>.</li>
      </ul>
      <Steps>
        <li>
          <strong>Generate migrations when models change</strong>
          Whenever you add or edit a model in <code>models.py</code>, create a migration file with:
          <Code lang="bash" file="(venv) backend/">{`
python manage.py makemigrations
`}</Code>
          (Django’s built-in apps like <code>auth</code> already come with their own migrations, and <code>products/migrations/0001_initial.py</code> is already included if you are using the existing repository.)
        </li>
        <li>
          <strong>Apply migrations to SQLite</strong>
          Create and update the actual database tables in <code>backend/db.sqlite3</code>:
          <Code lang="bash" file="(venv) backend/">{`
python manage.py migrate
`}</Code>
        </li>
        <li>
          <strong>Create an admin user (optional)</strong>
          If you want to inspect database rows at <code>http://127.0.0.1:8000/admin/</code>, create a superuser:
          <Code lang="bash" file="(venv) backend/">{`
python manage.py createsuperuser
`}</Code>
        </li>
      </Steps>

      <H2>Run the Django server</H2>
      <p>
        Inside <code>backend/</code> with <code>(venv)</code> active, start Django’s development server:
      </p>
      <Code lang="bash" file="(venv) backend/">{`
python manage.py runserver
`}</Code>
      <p>
        <code>runserver</code> starts a lightweight local web server on port <code>8000</code> and watches your Python files,
        reloading automatically whenever you save changes. You should see output like this:
      </p>
      <Code lang="text" file="Expected output">{`
Watching for file changes with StatReloader
Performing system checks...

System check identified no issues (0 silenced).
November 22, 2026 - 19:59:24
Django version 6.1.3, using settings 'config.settings'
Starting WSGI development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.

WARNING: This is a development server. Do not use it in a production setting.
`}</Code>
      <p>
        If you see <code>Starting development server at http://127.0.0.1:8000/</code> (or <code>Starting WSGI development server at http://127.0.0.1:8000/</code>)
        with no error traceback, the server is running successfully. Keep this terminal open while testing.
      </p>

      <H3>Verify in your browser</H3>
      <p>
        Open <code>http://127.0.0.1:8000/admin/</code> to confirm Django responds with the admin login screen. If you are running the
        completed backend repository, opening <code>http://127.0.0.1:8000/api/products/</code> returns:
      </p>
      <Code lang="json" file="401 Unauthorized">{`
{
  "detail": "Authentication credentials were not provided."
}
`}</Code>
      <p>
        That <code>401</code> response confirms the API is running and enforcing authentication. Next, review
        <L to="getting-started/project-structure"> Project Structure</L> or <L to="testing/thunder-client-setup">set up Thunder Client</L> to send API requests.
      </p>

      <H2>Common installation errors</H2>
      <Mistakes rows={[
        ['“python” is not recognized', 'Python is not installed or not added to your system PATH.', 'Reinstall Python and check “Add python.exe to PATH” (or use python3 on macOS/Linux).'],
        ['“pip” is not recognized', 'The pip executable is not on PATH.', <>Run commands with <code>python -m pip install ...</code> instead.</>],
        ['PowerShell: “running scripts is disabled”', 'Windows blocks running Activate.ps1 by default.', <>Run <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code> once in PowerShell.</>],
        [<code>ModuleNotFoundError: No module named 'django'</code>, 'The virtual environment is not active, or Django is not installed in it.', <>Activate <code>venv</code> and run <code>pip install django</code>.</>],
        [<code>No module named 'corsheaders'</code>, <><code>django-cors-headers</code> is missing from the active environment.</>, <>Run <code>pip install django-cors-headers</code> inside <code>(venv)</code>.</>],
        [<code>No module named 'backend.settings'</code>, <>You ran <code>manage.py</code> from the root folder instead of <code>backend/</code>.</>, <>Run <code>cd backend</code> first. (The extra <code>manage.py</code> in the root folder is unused.)</>],
        [<code>no such table: products_product</code>, 'The database tables have not been created yet.', <>Run <code>python manage.py makemigrations</code> (if needed) and <code>python manage.py migrate</code>.</>],
        ['“That port is already in use”', 'Another server is already running on port 8000.', <>Stop the other server, or start Django on another port: <code>python manage.py runserver 8001</code>.</>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function ProjectStructure() {
  return (
    <>
      <H2>Complete backend folder structure</H2>
      <p>
        Inside the main <code>django_rest_crud_slide/</code> workspace, the Django backend lives in <code>backend/</code> alongside
        the Python virtual environment (<code>venv/</code>). Here is the actual folder structure of the backend project:
      </p>
      <div className="code tree">
        <div className="code-head"><span className="code-file">django_rest_crud_slide/</span><span className="code-lang">Tree</span></div>
        <pre><code>{[
          ['django_rest_crud_slide/', 'dir', ''],
          ['├── venv/', 'dir', '  # virtual environment (created locally)'],
          ['├── manage.py', '', '  # unused stray file at workspace root'],
          ['├── frontend/', 'dir', '  # React frontend (covered in Frontend section)'],
          ['├── drf-atlas/', 'dir', '  # this documentation site'],
          ['└── backend/', 'dir', '  # Django project root'],
          ['    ├── manage.py', '', '  # [generated] Django command-line utility'],
          ['    ├── db.sqlite3', '', '  # [generated on migrate] SQLite database'],
          ['    ├── media/', 'dir', '  # [runtime] uploaded files root'],
          ['    │   └── products/', 'dir', '  # [runtime] uploaded product images'],
          ['    ├── config/', 'dir', '  # [generated] Django project package'],
          ['    │   ├── __init__.py', '', '  # [generated] marks config as a Python package'],
          ['    │   ├── settings.py', '', '  # [generated, modified] project & DRF settings'],
          ['    │   ├── urls.py', '', '  # [generated, modified] root URL router'],
          ['    │   ├── asgi.py', '', '  # [generated] ASGI deployment entry point'],
          ['    │   └── wsgi.py', '', '  # [generated] WSGI deployment entry point'],
          ['    └── products/', 'dir', '  # [generated] feature application'],
          ['        ├── migrations/', 'dir', '  # [generated] database migration history'],
          ['        │   ├── __init__.py', '', ''],
          ['        │   └── 0001_initial.py', '', '  # [generated] creates Product table'],
          ['        ├── __init__.py', '', '  # [generated] marks products as a Python package'],
          ['        ├── admin.py', '', '  # [generated, modified] registers Product in admin'],
          ['        ├── apps.py', '', '  # [generated] app configuration (ProductsConfig)'],
          ['        ├── models.py', '', '  # [generated, modified] Product database model'],
          ['        ├── serializers.py', '', '  # [created by us] JSON conversion & validation'],
          ['        ├── views.py', '', '  # [generated, modified] auth & product API views'],
          ['        ├── urls.py', '', '  # [created by us] all /api/ endpoint routes'],
          ['        └── tests.py', '', '  # [generated] empty placeholder for tests'],
        ].map(([t, cls, note], i) => (
          <span key={i} className="line"><span className={cls}>{t}</span><span className="note">{note}</span>{'\n'}</span>
        ))}</code></pre>
      </div>
      <p>
        Notice the three categories of files: <strong>generated</strong> files created by Django commands (<code>startproject</code>,
        <code> startapp</code>, <code>makemigrations</code>, <code>migrate</code>), files we <strong>create or modify</strong> ourselves
        (such as <code>serializers.py</code>, <code>products/urls.py</code>, <code>models.py</code>, and <code>views.py</code>), and
        folders created at <strong>runtime</strong> (such as <code>media/products/</code> when an image is uploaded).
      </p>

      <H3>Django project files (config/ and manage.py)</H3>
      <Table
        head={['File', 'Origin', 'Purpose']}
        rows={[
          [<code>manage.py</code>, 'Generated by startproject', 'Command-line script used to run migrations, create superusers, and start the server.'],
          [<code>config/__init__.py</code>, 'Generated (empty)', 'Tells Python that config/ is a package so its modules can be imported.'],
          [<code>config/settings.py</code>, 'Generated, modified by us', 'Stores global configuration: installed apps, middleware, database, DRF, JWT, CORS, and media paths.'],
          [<code>config/urls.py</code>, 'Generated, modified by us', 'Top-level URL table directing requests to admin/, api/, or media files in development.'],
          [<code>config/asgi.py</code>, 'Generated', 'Entry point for async (ASGI) production web servers. Rarely edited in development.'],
          [<code>config/wsgi.py</code>, 'Generated', 'Entry point for standard (WSGI) production web servers. Rarely edited in development.'],
        ]}
      />

      <H3>Products application files (products/)</H3>
      <Table
        head={['File / Folder', 'Origin', 'Purpose']}
        rows={[
          [<code>products/__init__.py</code>, 'Generated (empty)', 'Marks products/ as a Python package.'],
          [<code>products/admin.py</code>, 'Generated, modified by us', 'Registers the Product model with Django’s /admin/ dashboard.'],
          [<code>products/apps.py</code>, 'Generated', 'Holds ProductsConfig so Django can identify and load the app.'],
          [<code>products/models.py</code>, 'Generated, modified by us', 'Defines the Product database table and its fields.'],
          [<code>products/serializers.py</code>, 'Created by us', 'Converts models to JSON and validates registration and product input.'],
          [<code>products/views.py</code>, 'Generated, modified by us', 'Contains all @api_view functions for authentication and product CRUD.'],
          [<code>products/urls.py</code>, 'Created by us', 'Maps /api/ paths (such as login/ and products/) to view functions.'],
          [<code>products/tests.py</code>, 'Generated (placeholder)', 'Default location for automated tests (currently unused).'],
          [<code>products/migrations/</code>, 'Generated by makemigrations', 'Tracks database schema changes; 0001_initial.py creates the Product table.'],
        ]}
      />

      <H3>Other important items</H3>
      <Table
        head={['Item', 'Origin', 'Purpose']}
        rows={[
          [<code>db.sqlite3</code>, 'Generated on migrate', 'Single-file SQLite database storing users, products, and blacklisted JWT refresh tokens.'],
          [<><code>media/</code> &amp; <code>media/products/</code></>, 'Created at runtime', 'Disk folder where uploaded product image files are saved (configured by MEDIA_ROOT).'],
          [<code>venv/</code>, 'Created locally', 'Isolated Python virtual environment holding Django, DRF, Simple JWT, Pillow, and CORS headers.'],
          [<code>requirements.txt</code>, 'Optional (not in repo yet)', <>Dependency list generated with <code>pip freeze &gt; requirements.txt</code> to pin exact backend package versions.</>],
        ]}
      />

      <H2>Django project vs. Django application</H2>
      <p>
        Django splits a backend into a <strong>project</strong> and one or more <strong>applications</strong> so global site
        configuration never gets tangled up with feature code.
      </p>
      <Compare
        left={{
          title: 'Django project (config/)',
          body: (
            <ul>
              <li><strong>What it is:</strong> The overall container and control panel for the entire backend.</li>
              <li><strong>In our Product Catalogue:</strong> Configures SQLite, enables DRF and JWT authentication, allows CORS requests from the frontend, sets <code>MEDIA_ROOT</code>, and forwards <code>/api/</code> URLs.</li>
            </ul>
          ),
        }}
        right={{
          title: 'Django application (products/)',
          body: (
            <ul>
              <li><strong>What it is:</strong> A self-contained feature module inside the project.</li>
              <li><strong>In our Product Catalogue:</strong> Defines the <code>Product</code> model, validates user registration and product data, implements auth and CRUD views, and declares all <code>/api/</code> routes.</li>
            </ul>
          ),
        }}
      />
      <p>
        In short: <code>config/</code> configures the whole server, while <code>products/</code> implements the Product Catalogue features.
      </p>

      <H2>Understanding important files</H2>
      <p>
        Each core file has a clear role in the backend. Below is what each file is, why we need it, what it holds in this project,
        how it connects to the rest of the codebase, and when you will edit it.
      </p>

      <H3>backend/manage.py</H3>
      <ul>
        <li><strong>What it is:</strong> Django’s command-line entry point for this project.</li>
        <li><strong>Why we need it:</strong> It tells Django where your settings live before running management commands.</li>
        <li><strong>What it contains:</strong> Sets <code>DJANGO_SETTINGS_MODULE</code> to <code>'config.settings'</code> and forwards commands to Django.</li>
        <li><strong>Connected to:</strong> <code>config/settings.py</code> (and every app registered inside it).</li>
        <li><strong>When we use it:</strong> Every time you run <code>python manage.py runserver</code>, <code>makemigrations</code>, <code>migrate</code>, or <code>createsuperuser</code> inside <code>backend/</code>. (Ignore the unused <code>manage.py</code> at the workspace root.)</li>
      </ul>

      <H3>config/settings.py</H3>
      <ul>
        <li><strong>What it is:</strong> The central configuration file for the entire Django project.</li>
        <li><strong>Why we need it:</strong> Django needs to know which apps are installed, how to connect to SQLite, how DRF authenticates users, and where uploaded images are saved.</li>
        <li><strong>What it contains:</strong> <code>INSTALLED_APPS</code> (including <code>rest_framework</code>, <code>corsheaders</code>, <code>products</code>, <code>token_blacklist</code>), <code>MIDDLEWARE</code>, <code>DATABASES</code>, <code>REST_FRAMEWORK</code>, <code>SIMPLE_JWT</code>, CORS/CSRF settings, and <code>MEDIA_URL</code> / <code>MEDIA_ROOT</code>.</li>
        <li><strong>Connected to:</strong> Read at startup by <code>manage.py</code>, <code>wsgi.py</code>, and <code>products/views.py</code> (cookie settings).</li>
        <li><strong>When we work with it:</strong> When installing new packages, configuring JWT or CORS, or setting up media storage (<L to="backend/settings">Configuring Settings</L>).</li>
      </ul>

      <H3>config/urls.py and products/urls.py</H3>
      <ul>
        <li><strong>What they are:</strong> The URL routing tables that match incoming web paths to Python view functions.</li>
        <li><strong>Why we need them:</strong> When a client calls <code>/api/products/1/</code> or <code>/api/login/</code>, Django needs a map telling it which function should respond.</li>
        <li><strong>What they contain:</strong> <code>config/urls.py</code> routes <code>admin/</code> to Django Admin, forwards <code>api/</code> to <code>products.urls</code>, and serves <code>MEDIA_URL</code> in development. <code>products/urls.py</code> maps paths like <code>register/</code>, <code>login/</code>, <code>products/</code>, and <code>products/&lt;int:pk&gt;/</code> to views.</li>
        <li><strong>Connected to:</strong> <code>config/settings.py</code> (<code>ROOT_URLCONF</code>) → <code>config/urls.py</code> → <code>products/urls.py</code> → <code>products/views.py</code>.</li>
        <li><strong>When we work with them:</strong> Whenever you add, rename, or reorganize API endpoints (<L to="backend/urls">Connecting Product URLs</L>).</li>
      </ul>

      <H3>products/models.py</H3>
      <ul>
        <li><strong>What it is:</strong> The Python definition of your database tables.</li>
        <li><strong>Why we need it:</strong> Instead of writing raw SQL <code>CREATE TABLE</code> statements, you define classes that Django turns into database tables.</li>
        <li><strong>What it contains:</strong> The <code>Product</code> class with <code>name</code>, <code>description</code>, <code>price</code>, <code>image</code> (<code>upload_to='products/'</code>), and <code>created_at</code>. Users come from Django’s built-in <code>User</code> model.</li>
        <li><strong>Connected to:</strong> Generates files in <code>products/migrations/</code>, and is imported by <code>serializers.py</code>, <code>views.py</code>, and <code>admin.py</code>.</li>
        <li><strong>When we work with it:</strong> Early in feature development whenever you define or change database fields (<L to="backend/product-model">Product Model and Migrations</L>).</li>
      </ul>

      <H3>products/serializers.py</H3>
      <ul>
        <li><strong>What it is:</strong> The translation and validation layer between Python models and JSON data.</li>
        <li><strong>Why we need it:</strong> Databases store Python/SQL objects, while APIs send and receive JSON. Serializers also reject invalid input before anything reaches the database.</li>
        <li><strong>What it contains:</strong> <code>RegisterSerializer</code> (checks unique email, validates password strength, hashes passwords via <code>create_user</code>) and <code>ProductSerializer</code> (validates product fields and enforces the 2 MB / JPG-JPEG-PNG image rule).</li>
        <li><strong>Connected to:</strong> Uses <code>Product</code> from <code>models.py</code> (and Django’s <code>User</code>) and is called by <code>views.py</code>.</li>
        <li><strong>When we work with it:</strong> Whenever you expose new model fields or add input validation rules (<L to="backend/serializers">Product Serializer and Validation</L>).</li>
      </ul>

      <H3>products/views.py</H3>
      <ul>
        <li><strong>What it is:</strong> The request handlers containing the actual API logic.</li>
        <li><strong>Why we need it:</strong> Each endpoint needs code to check permissions, read request data, talk to the database via models/serializers, and return an HTTP status code and JSON body.</li>
        <li><strong>What it contains:</strong> Function-based <code>@api_view</code> endpoints for authentication (<code>get_csrf_token</code>, <code>register</code>, <code>login</code>, <code>refresh_access_token</code>, <code>logout</code>) and product CRUD (<code>create_product</code>, <code>get_products</code>, <code>get_product</code>, <code>update_product</code>, <code>delete_product</code>).</li>
        <li><strong>Connected to:</strong> Called by <code>products/urls.py</code>; uses <code>models.py</code>, <code>serializers.py</code>, and <code>settings.py</code>.</li>
        <li><strong>When we work with it:</strong> Throughout backend development when implementing authentication and CRUD endpoints (<L to="backend/views">Product API Views</L>).</li>
      </ul>

      <H3>products/admin.py</H3>
      <ul>
        <li><strong>What it is:</strong> Configuration for Django’s built-in admin web interface.</li>
        <li><strong>Why we need it:</strong> It gives you a ready-made browser dashboard at <code>/admin/</code> to inspect, add, or edit products while developing.</li>
        <li><strong>What it contains:</strong> Calls <code>admin.site.register(Product)</code> so the <code>Product</code> table appears in the admin panel.</li>
        <li><strong>Connected to:</strong> Imports <code>Product</code> from <code>products/models.py</code> and hooks into <code>django.contrib.admin</code>.</li>
        <li><strong>When we work with it:</strong> Right after creating a model if you want to manage its records in <code>/admin/</code>.</li>
      </ul>

      <H3>products/apps.py</H3>
      <ul>
        <li><strong>What it is:</strong> The metadata class describing the <code>products</code> app.</li>
        <li><strong>Why we need it:</strong> Django uses it to register and initialize the application at startup.</li>
        <li><strong>What it contains:</strong> <code>ProductsConfig(AppConfig)</code> with <code>name = 'products'</code>.</li>
        <li><strong>Connected to:</strong> Listed as <code>'products'</code> inside <code>INSTALLED_APPS</code> in <code>config/settings.py</code>.</li>
        <li><strong>When we work with it:</strong> Created automatically by <code>startapp</code> and usually left unchanged.</li>
      </ul>

      <H2>How the files work together</H2>
      <p>
        Suppose a logged-in client requests a single product with <code>GET /api/products/1/</code>. The request travels through
        the backend files in this exact sequence:
      </p>
      <Chain
        label="Files a request passes through"
        items={['config/urls.py', 'products/urls.py', 'products/views.py', 'products/models.py', 'products/serializers.py', 'DRF Response']}
      />
      <Steps>
        <li>
          <strong>config/urls.py</strong>
          Matches the <code>api/</code> prefix in <code>/api/products/1/</code> and hands the remaining path (<code>products/1/</code>) to <code>products/urls.py</code>.
        </li>
        <li>
          <strong>products/urls.py</strong>
          Matches <code>products/&lt;int:pk&gt;/</code> with <code>pk = 1</code> and calls the <code>get_product</code> view in <code>products/views.py</code>.
        </li>
        <li>
          <strong>products/views.py (get_product)</strong>
          DRF checks the <code>Authorization: Bearer &lt;token&gt;</code> header (<code>IsAuthenticated</code>), then runs <code>get_object_or_404(Product, id=pk)</code>.
        </li>
        <li>
          <strong>products/models.py (Product)</strong>
          Queries the <code>products_product</code> table in <code>db.sqlite3</code> and returns the matching <code>Product</code> object.
        </li>
        <li>
          <strong>products/serializers.py (ProductSerializer)</strong>
          Converts the Python <code>Product</code> object into JSON-ready data (<code>id</code>, <code>name</code>, <code>description</code>, <code>price</code>, <code>image</code>, <code>created_at</code>).
        </li>
        <li>
          <strong>DRF Response</strong>
          <code>get_product</code> wraps the serialized data in a DRF <code>Response</code> and sends back <code>200 OK</code> JSON to the client.
        </li>
      </Steps>

      <H2>Backend learning order</H2>
      <p>
        Now that you know what each folder and file does, here is the order you will study and build the backend:
      </p>
      <Steps>
        <li>
          <strong>Understand the project structure</strong>
          Know where configuration, apps, database files, and uploaded media live (this page).
        </li>
        <li>
          <strong>Learn project settings and app configuration</strong>
          Walk through <L to="backend/project-and-app">Creating the Project and App</L> and <L to="backend/settings">Configuring Settings</L>.
        </li>
        <li>
          <strong>Create the First DRF Program – Hello World API</strong>
          Build and test a minimal DRF endpoint in a dedicated practical lesson after Project Structure and project settings before diving into full project features.
        </li>
        <li>
          <strong>Implement authentication</strong>
          Add user registration, login, JWT access tokens, refresh cookies, CSRF protection, and logout (<L to="authentication/settings">Authentication</L>).
        </li>
        <li>
          <strong>Implement Product CRUD</strong>
          Build the <code>Product</code> model, serializer, views, and URLs (<L to="backend/product-model">Product Model</L> and <L to="crud/create">Product CRUD</L>).
        </li>
        <li>
          <strong>Implement image upload and validation</strong>
          Accept <code>multipart/form-data</code> uploads, validate image size and extension, and serve files from <code>media/</code> (<L to="image-upload/fundamentals">Image Upload</L>).
        </li>
        <li>
          <strong>Test the APIs</strong>
          Verify every endpoint, header, and error response using <L to="testing/thunder-client-setup">Thunder Client</L>.
        </li>
      </Steps>
    </>
  );
}

export default [
  { slug: 'getting-started/introduction', group: GROUP, title: 'Introduction', Body: Introduction,
    lede: 'A Developer’s Guide to Building REST APIs with Django REST Framework.' },
  { slug: 'getting-started/installation', group: GROUP, title: 'Installation and Setup', nav: 'Installation', Body: Installation,
    lede: 'Install the tools, set up a virtual environment, and run the project, one step at a time.' },
  { slug: 'getting-started/project-structure', group: GROUP, title: 'Project Structure', Body: ProjectStructure,
    lede: 'Where everything lives, and the order in which a request passes through the files.' },
];
