import {
  Callout, Chain, Code, H2, L, LinkGrid, Mistakes, Steps, Table,
} from '../../components/docs.jsx';
import { hrefFor } from '../../lib/router.js';

const GROUP = 'Getting Started';

/* ------------------------------------------------------------------ */
function Introduction() {
  return (
    <>
      <header className="home-hero">
        <p className="eyebrow">DRF Atlas · Documentation</p>
        <h1>A Developer’s Guide to Building REST APIs with Django REST Framework</h1>
        <p className="lede" style={{ marginBottom: 0 }}>
          This documentation explains the code of our Django REST Framework project, file by file.
        </p>
        <div className="home-actions">
          <a className="btn primary" href={hrefFor('getting-started/installation')}>Installation</a>
          <a className="btn" href={hrefFor('core-concepts/http')}>Core concepts</a>
          <a className="btn" href={hrefFor('api/overview')}>API reference</a>
        </div>
      </header>

      <H2>Sections</H2>
      <LinkGrid items={[
        { to: 'getting-started/installation', title: 'Installation', text: 'Set up and run the project.' },
        { to: 'core-concepts/http', title: 'Core concepts', text: 'APIs, HTTP, JSON, serializers and views.' },
        { to: 'backend/settings', title: 'Building the backend', text: 'Settings, model, serializers, views and URLs.' },
        { to: 'authentication/settings', title: 'Authentication', text: 'Registration, login, tokens and CSRF in the backend.' },
        { to: 'frontend/project-setup', title: 'Building the frontend', text: 'Create the React + Vite app step by step.' },
        { to: 'crud/create', title: 'Product CRUD', text: 'Create, read, update and delete products.' },
        { to: 'image-upload/fundamentals', title: 'Image upload', text: 'Uploading and validating product images.' },
        { to: 'api/overview', title: 'API reference', text: 'Every product endpoint in one place.' },
        { to: 'testing/thunder-client-setup', title: 'Testing', text: 'Calling the API with Thunder Client.' },
        { to: 'troubleshooting/http-errors', title: 'Troubleshooting', text: 'Common errors and how to fix them.' },
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Installation() {
  return (
    <>
      <H2>What you need</H2>
      <Table head={['Tool', 'Why you need it']} rows={[
        ['Python 3.12 or newer', 'Django runs on Python. Django 6 needs at least 3.12.'],
        ['pip', 'Installs Python packages. It comes with Python.'],
        ['VS Code + Thunder Client', 'To edit code and send test requests to the API.'],
      ]} />
      <p>Check that Python is installed:</p>
      <Code lang="bash">{`
python --version
# Python 3.14.3
`}</Code>

      <H2>Step 1: Create a virtual environment</H2>
      <p>
        A <strong>virtual environment</strong> is a private folder of packages for one project. It stops different projects from
        interfering with each other. Run this in the project folder (<code>django_rest_crud_slide/</code>):
      </p>
      <Code lang="bash" file="django_rest_crud_slide/">{`
python -m venv venv
`}</Code>
      <p>This creates a folder called <code>venv/</code>. You only do this once.</p>

      <H2>Step 2: Activate it</H2>
      <p>Activating tells the terminal to use the packages inside <code>venv/</code>. Do this every time you open a new terminal.</p>
      <Code lang="bash" file="Windows (PowerShell)">{`
venv\\Scripts\\Activate.ps1
`}</Code>
      <Code lang="bash" file="macOS / Linux">{`
source venv/bin/activate
`}</Code>
      <p>You’ll see <code>(venv)</code> at the start of the prompt when it is active.</p>

      <H2>Step 3: Install the packages</H2>
      <Code lang="bash">{`
pip install django==6.1.3 djangorestframework==3.18.3 djangorestframework-simplejwt==5.5.1 pillow==13.0.0 django-cors-headers==4.9.0
`}</Code>
      <Table head={['Package', 'What it’s for']} rows={[
        [<code>django</code>, 'The web framework.'],
        [<code>djangorestframework</code>, 'Django REST Framework: API views and serializers.'],
        [<code>djangorestframework-simplejwt</code>, 'Access tokens for logging in.'],
        [<code>pillow</code>, 'Checks that uploaded files are real images.'],
        [<code>django-cors-headers</code>, 'Allows the React frontend (a different address) to call the API.'],
      ]} />
      <p>The <code>==</code> picks the exact version this documentation was written for.</p>

      <H2>Step 4: Go to the Django project</H2>
      <Code lang="bash">{`
cd backend
`}</Code>
      <p>The <code>backend/</code> folder contains <code>manage.py</code>, the file you use to run every Django command.</p>
      <Callout type="note" title="Starting from an empty folder?">
        The project already exists in <code>backend/</code>. To create it yourself from scratch, follow
        <L to="backend/project-and-app"> Creating the project and app</L>, then come back to Step 5.
      </Callout>

      <H2>Step 5: Create the database tables</H2>
      <Code lang="bash">{`
python manage.py migrate
`}</Code>
      <p>This creates the database file <code>db.sqlite3</code> with tables for users, products and login tokens.</p>

      <H2>Step 6: Create an admin user (optional)</H2>
      <Code lang="bash">{`
python manage.py createsuperuser
`}</Code>
      <p>This lets you open the Django admin at <code>http://127.0.0.1:8000/admin/</code> to see your data.</p>

      <H2>Step 7: Run the server</H2>
      <Code lang="bash">{`
python manage.py runserver
`}</Code>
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
      <p>The API is now running at <code>http://127.0.0.1:8000</code>. Keep this terminal open.</p>

      <H2>Check that it works</H2>
      <p>Open <code>http://127.0.0.1:8000/api/products/</code> in your browser. You should see:</p>
      <Code lang="json" file="401 Unauthorized">{`
{
  "detail": "Authentication credentials were not provided."
}
`}</Code>
      <p>This error is good news. It means the API is running and is correctly asking you to log in first.</p>
      <p>Next, <L to="testing/thunder-client-setup">set up Thunder Client</L> to log in and send real requests.</p>

      <H2>Common setup mistakes</H2>
      <Mistakes rows={[
        [<code>No module named 'django'</code>, 'The virtual environment is not active.', <>Activate <code>venv</code> again.</>],
        [<code>No module named 'corsheaders'</code>, <><code>django-cors-headers</code> is not installed.</>, <><code>pip install django-cors-headers</code></>],
        ['PowerShell: “running scripts is disabled”', 'Windows blocks the activate script.', <>Run <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code> once.</>],
        [<code>No module named 'backend.settings'</code>, <>You ran <code>manage.py</code> from the wrong folder.</>, <>Run <code>cd backend</code> first. (The extra <code>manage.py</code> in the root folder doesn’t work.)</>],
        [<code>no such table: products_product</code>, 'The database tables were not created.', <>Run <code>python manage.py migrate</code>.</>],
        ['“That port is already in use”', 'Another server is already running.', <>Stop it, or use <code>python manage.py runserver 8001</code>.</>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function ProjectStructure() {
  return (
    <>
      <H2>Project vs app</H2>
      <p>Django splits code into two kinds of folders:</p>
      <ul>
        <li>The <strong>project</strong> (<code>config/</code>) holds the settings for the whole site. There is only one.</li>
        <li>An <strong>app</strong> (<code>products/</code>) holds one feature: its models, views and URLs.</li>
      </ul>
      <p>Easy way to remember: the project <em>configures</em>, the apps <em>do the work</em>.</p>

      <H2>Folder layout</H2>
      <div className="code tree">
        <div className="code-head"><span className="code-file">django_rest_crud_slide/</span><span className="code-lang">Tree</span></div>
        <pre><code>{[
          ['django_rest_crud_slide/', 'dir', ''],
          ['├── manage.py', '', '  # stray file, points to backend.settings (unused)'],
          ['├── venv/', 'dir', '  # virtual environment'],
          ['├── frontend/', 'dir', '  # React frontend (separate project)'],
          ['├── drf-atlas/', 'dir', '  # this documentation site'],
          ['└── backend/', 'dir', '  # the Django project root'],
          ['    ├── manage.py', '', '  # use this one'],
          ['    ├── db.sqlite3', '', '  # SQLite database'],
          ['    ├── media/', 'dir', ''],
          ['    │   └── products/', 'dir', '  # uploaded images (MEDIA_ROOT/products)'],
          ['    ├── config/', 'dir', '  # project package'],
          ['    │   ├── settings.py', '', '  # apps, DRF, JWT and media settings'],
          ['    │   ├── urls.py', '', '  # root URLconf: admin/, api/, media'],
          ['    │   ├── asgi.py', '', ''],
          ['    │   └── wsgi.py', '', ''],
          ['    └── products/', 'dir', '  # the app'],
          ['        ├── models.py', '', '  # Product model'],
          ['        ├── serializers.py', '', '  # RegisterSerializer, ProductSerializer'],
          ['        ├── views.py', '', '  # all @api_view functions'],
          ['        ├── urls.py', '', '  # every /api/ route'],
          ['        ├── admin.py', '', '  # registers Product in the admin'],
          ['        ├── apps.py', '', ''],
          ['        ├── tests.py', '', '  # empty placeholder'],
          ['        └── migrations/0001_initial.py', '', ''],
        ].map(([t, cls, note], i) => (
          <span key={i} className="line"><span className={cls}>{t}</span><span className="note">{note}</span>{'\n'}</span>
        ))}</code></pre>
      </div>

      <H2>The files you’ll work with</H2>
      <Table head={['File', 'What it does']} rows={[
        [<code>config/settings.py</code>, <>Project settings: installed apps, DRF settings and media files. <L to="backend/settings">More</L></>],
        [<code>config/urls.py</code>, 'Sends every URL starting with api/ to the products app.'],
        [<code>products/models.py</code>, <>The <code>Product</code> database table. <L to="backend/product-model">More</L></>],
        [<code>products/serializers.py</code>, <>Checks data and converts it to JSON. <L to="backend/serializers">More</L></>],
        [<code>products/views.py</code>, <>The code that runs for each endpoint. <L to="backend/views">More</L></>],
        [<code>products/urls.py</code>, <>Connects each URL to a view. <L to="backend/urls">More</L></>],
      ]} />
      <p>Users come from Django’s built-in <code>User</code> model, so there is no custom user model.</p>

      <H2>How the files work together</H2>
      <p>When a client asks for <code>GET /api/products/1/</code>, the request passes through the files in this order:</p>
      <Chain label="Files a request passes through" items={['config/urls.py', 'products/urls.py', 'products/views.py', 'products/models.py', 'products/serializers.py', 'JSON response']} />
      <Steps>
        <li><strong>URLs</strong>The two <code>urls.py</code> files find the right view: <code>get_product</code>.</li>
        <li><strong>View</strong>The view loads product 1 using the <code>Product</code> model.</li>
        <li><strong>Serializer</strong>Turns the product into JSON.</li>
        <li><strong>Response</strong>The view sends the JSON back to the client.</li>
      </Steps>
      <p>Each page in <L to="backend/project-and-app">Building the Backend</L> explains one of these files.</p>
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
