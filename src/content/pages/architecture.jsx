import { Chain, H2, H3, L, Table } from '../../components/docs.jsx';
import {
  ArchitectureDiagram, CrudMapDiagram, ImageUploadDiagram, RequestLifecycleDiagram,
} from '../../diagrams/index.jsx';

const GROUP = 'Architecture and Workflows';

/* ------------------------------------------------------------------ */
function Overview() {
  return (
    <>
      <H2>Project architecture</H2>
      <p><strong>Architecture</strong> means how the project is split into parts, and how the parts work together.</p>
      <ArchitectureDiagram />
      <Table head={['Part', 'Where', 'Job']} rows={[
        ['Clients', 'Thunder Client, the React frontend', 'Send requests'],
        ['Settings', <code>config/settings.py</code>, 'Configure apps, DRF and media'],
        ['URLs', <><code>config/urls.py</code>, <code>products/urls.py</code></>, 'Send each URL to the right view'],
        ['Views', <code>products/views.py</code>, 'Handle each request'],
        ['Serializers', <code>products/serializers.py</code>, 'Check and convert data'],
        ['Model', <code>products/models.py</code>, 'Describe the Product table'],
        ['Storage', <><code>db.sqlite3</code>, <code>media/</code></>, 'Store data and image files'],
      ]} />

      <H3>One request through every part</H3>
      <p>Creating a product with <code>POST /api/products/create/</code>:</p>
      <Chain label="Parts used by a create request" items={['Client', 'URLs', 'Token check', 'View', 'Serializer', 'Model', 'Database + media/', 'JSON response']} />

      <H3>Why it’s built this way</H3>
      <ul>
        <li><strong>Function-based views</strong>, so every step is visible.</li>
        <li><strong>Login required by default</strong>, so a new view is safe even if you forget to protect it.</li>
        <li><strong>Images on disk, paths in the database</strong>, because databases are slow with big files.</li>
      </ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Workflows() {
  return (
    <>
      <p>The main flows in one place, for revision. Each links to the page that explains it.</p>

      <H2>Django request lifecycle</H2>
      <p>Every request passes the same checkpoints. It stops at the first one that fails.</p>
      <RequestLifecycleDiagram />
      <p>Explained in <L to="core-concepts/django-vs-drf" s="the-request-lifecycle">The request lifecycle</L>.</p>

      <H2>Product CRUD flow</H2>
      <p>Each operation has its own URL and view.</p>
      <CrudMapDiagram />
      <p>Explained in <L to="crud/create">Product CRUD</L>.</p>

      <H2>Image upload flow</H2>
      <p>The file is checked first, and only saved if every check passes.</p>
      <ImageUploadDiagram />
      <p>Explained in <L to="image-upload/fundamentals">Image upload</L>.</p>

      <H2>Authentication flow</H2>
      <p>Registration, login, token refresh and logout across the React frontend and the backend are shown step by step in <L to="authentication/complete-flow">The Complete Flow</L>.</p>
    </>
  );
}

export default [
  { slug: 'architecture/overview', group: GROUP, title: 'Architecture', nav: 'Architecture', Body: Overview,
    lede: 'How the project’s parts fit together.' },
  { slug: 'architecture/workflows', group: GROUP, title: 'Workflows', nav: 'All workflows', Body: Workflows,
    lede: 'The request lifecycle, CRUD, image upload and authentication flows, for quick revision.' },
];
