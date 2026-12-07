import { Callout, Code, H2, H3, L, Table } from '../../components/docs.jsx';

const GROUP = 'Best Practices and Improvements';

const Impl = ({ children }) => <Callout type="impl" title="Implemented">{children}</Callout>;
const Next = ({ children, title }) => <Callout type="future" title={title || 'Suggested improvement'}>{children}</Callout>;

/* ------------------------------------------------------------------ */
function Security() {
  return (
    <>
      <p>
        For each topic: the <strong>risk</strong>, what the project <strong>already does</strong>, and what you could <strong>add</strong>.
        Code in “Suggested improvement” boxes is <strong>not</strong> part of the project.
      </p>

      <H2>Input validation</H2>
      <p>
        <strong>The risk:</strong> clients can send wrong data, by mistake or on purpose. Always check data on the server, because
        anyone can skip your frontend and call the API directly.
      </p>
      <Impl>
        <ul>
          <li>All incoming data goes through serializers, which apply the model’s rules automatically.</li>
          <li>Images are checked for content, size and file type.</li>
          <li>Clients can’t set <code>id</code> or <code>created_at</code>.</li>
        </ul>
      </Impl>
      <Next>
        <ul>
          <li>List fields by name instead of <code>'__all__'</code>, so new model fields aren’t exposed by accident.</li>
          <li>Reject negative prices (today <code>-5.00</code> is accepted):</li>
        </ul>
        <Code lang="python">{`
def validate_price(self, value):
    if value <= 0:
        raise serializers.ValidationError("Price must be greater than zero")
    return value
`}</Code>
      </Next>

      <H2>File upload security</H2>
      <p>
        <strong>The risk:</strong> uploads let strangers put files on your server: fake images, or huge files that fill the disk.
      </p>
      <Impl>Real-image check, 2 MB limit, jpg/jpeg/png only, and existing files are never overwritten.</Impl>
      <Next>
        <ul>
          <li>Give uploaded files random names instead of the user’s file name:</li>
        </ul>
        <Code lang="python" file="models.py — suggested">{`
import uuid
from pathlib import Path

def product_image_path(instance, filename):
    return f"products/{uuid.uuid4().hex}{Path(filename).suffix.lower()}"

image = models.ImageField(upload_to=product_image_path)
`}</Code>
      </Next>

      <H2>Environment variables</H2>
      <p>
        <strong>The risk:</strong> <code>settings.py</code> contains <code>SECRET_KEY</code>. If you push it to GitHub, anyone can read it.
      </p>
      <p>
        An <strong>environment variable</strong> is a value stored outside your code, on your computer or server. Your code reads it
        when it starts, so secrets never appear in the repository:
      </p>
      <Code lang="python" file="settings.py — suggested">{`
import os

SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
DEBUG = os.environ.get("DJANGO_DEBUG", "False") == "True"
ALLOWED_HOSTS = os.environ.get("DJANGO_ALLOWED_HOSTS", "").split(",")
`}</Code>
      <Code lang="bash" file=".env (never commit this file)">{`
DJANGO_SECRET_KEY=change-me-to-a-long-random-string
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost
`}</Code>
      <p>Packages like <code>python-dotenv</code> can load a <code>.env</code> file for you.</p>
      <Callout type="warning">Because <code>SECRET_KEY</code> signs the JWTs, anyone who knows it can forge a token for any user. Treat it like a database password.</Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Improvements() {
  return (
    <>
      <H2>Known limitations of the current code</H2>
      <p>
        These issues were found by running the project. The code samples on this site show the project exactly as it is, so the
        fixes are listed here instead.
      </p>
      <Table head={['Area', 'Behaviour today', 'Suggested fix']} rows={[
        ['Products', 'Any authenticated user can edit or delete any product', <>Owner field + check (see <L to="best-practices/improvements" s="permissions">Permissions</L>)</>],
        ['Products', 'List unordered and unpaginated', 'order_by + pagination'],
        ['Images', 'Replaced/deleted images stay on disk', 'Delete old file in update/delete, or django-cleanup'],
        ['Images', 'Relative image URLs', <>Pass <code>context={'{'}'request': request{'}'}</code> to serializers</>],
        ['Repo', <>Root <code>manage.py</code> points to non-existent <code>backend.settings</code></>, 'Delete it'],
        ['Repo', 'No requirements.txt, empty tests.py', 'pip freeze > requirements.txt; add tests'],
      ]} />
      <H2>Pagination</H2>
      <p>
        <strong>What:</strong> splitting a long list into pages of, say, 10 products. <strong>Why:</strong> right now the list endpoint
        returns every product at once, which gets slow as the catalogue grows.
      </p>
      <Code lang="python" file="views.py — suggested">{`
from rest_framework.pagination import PageNumberPagination

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_products(request):
    products = Product.objects.order_by('-created_at')   # pagination needs a stable order

    paginator = PageNumberPagination()
    paginator.page_size = 10
    page = paginator.paginate_queryset(products, request)

    serializer = ProductSerializer(page, many=True, context={'request': request})
    return paginator.get_paginated_response(serializer.data)
`}</Code>
      <Code lang="json" file="GET /api/products/?page=2">{`
{
  "count": 23,
  "next": "http://127.0.0.1:8000/api/products/?page=3",
  "previous": "http://127.0.0.1:8000/api/products/",
  "results": [ ... ]
}
`}</Code>
      <p>Note that the response shape changes, so clients need updating too.</p>

      <H2>Filtering</H2>
      <p>
        <strong>What:</strong> returning only matching products, e.g. <code>/api/products/?min_price=20</code>. The part after
        <code> ?</code> is a <em>query parameter</em>; read it with <code>request.query_params</code>:
      </p>
      <Code lang="python" file="views.py — suggested">{`
from decimal import Decimal, InvalidOperation

products = Product.objects.all()

min_price = request.query_params.get('min_price')
if min_price:
    try:
        products = products.filter(price__gte=Decimal(min_price))
    except InvalidOperation:
        return Response({"min_price": ["A valid number is required."]},
                        status=status.HTTP_400_BAD_REQUEST)
`}</Code>
      <p>The <code>try</code> turns bad input like <code>?min_price=abc</code> into a 400 error instead of a crash.</p>

      <H2>Search</H2>
      <p><strong>What:</strong> a search box. Find products whose name <em>or</em> description contains a word:</p>
      <Code lang="python" file="views.py — suggested">{`
from django.db.models import Q

q = request.query_params.get('search')
if q:
    products = products.filter(Q(name__icontains=q) | Q(description__icontains=q))
`}</Code>
      <p><code>?search=mouse</code> matches “Wireless Mouse”. <code>icontains</code> ignores upper and lower case.</p>

      <H2>Permissions</H2>
      <p>
        <strong>Today:</strong> any logged-in user can edit or delete <em>any</em> product. <strong>Better:</strong> only the user who
        created a product can change it. Save the owner on create, and check it on update and delete:
      </p>
      <Code lang="python" file="models.py — suggested">{`
from django.conf import settings

class Product(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                              related_name='products', null=True)
    ...
`}</Code>
      <Code lang="python" file="views.py — suggested">{`
# create_product
serializer.save(owner=request.user)

# update_product / delete_product, after get_object_or_404
if product.owner != request.user:
    return Response({"detail": "You do not own this product."},
                    status=status.HTTP_403_FORBIDDEN)
`}</Code>
      <p>Then run <code>makemigrations</code> and <code>migrate</code>. Other users now get <strong>403 Forbidden</strong>.</p>

      <H2>Testing</H2>
      <p>
        <strong>What:</strong> code that sends requests to your API and checks the answers, like the Thunder Client test plan, but
        with one command. <strong>Why:</strong> it catches anything you break when you change code.
      </p>
      <p>Each test runs on a fresh, empty test database, so your real data is safe. This example passes against the project:</p>
      <Code lang="python" file="products/tests.py — suggested">{`
import io
import shutil
import tempfile

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

TEMP_MEDIA = tempfile.mkdtemp()


def make_png(name='test.png'):
    buffer = io.BytesIO()
    Image.new('RGB', (10, 10), 'teal').save(buffer, 'PNG')
    return SimpleUploadedFile(name, buffer.getvalue(), content_type='image/png')


@override_settings(MEDIA_ROOT=TEMP_MEDIA)
class ProductApiTests(APITestCase):

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(TEMP_MEDIA, ignore_errors=True)
        super().tearDownClass()

    def setUp(self):
        User.objects.create_user('tester', 'tester@example.com', 'pass12345')
        res = self.client.post(
            '/api/login/',
            {'username': 'tester', 'password': 'pass12345'},
            format='json',
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")

    def test_list_requires_authentication(self):
        self.client.credentials()  # remove the token
        res = self.client.get('/api/products/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_product_with_image(self):
        res = self.client.post(
            '/api/products/create/',
            {'name': 'Mouse', 'description': 'Wireless', 'price': '25.99', 'image': make_png()},
            format='multipart',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['data']['price'], '25.99')

    def test_create_rejects_json(self):
        res = self.client.post('/api/products/create/', {'name': 'Mouse'}, format='json')
        self.assertEqual(res.status_code, status.HTTP_415_UNSUPPORTED_MEDIA_TYPE)

    def test_patch_updates_only_sent_fields(self):
        created = self.client.post(
            '/api/products/create/',
            {'name': 'Mouse', 'description': 'Wireless', 'price': '25.99', 'image': make_png()},
            format='multipart',
        ).data['data']
        res = self.client.patch(
            f"/api/products/{created['id']}/update/", {'price': '19.99'}, format='multipart'
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['data']['price'], '19.99')
        self.assertEqual(res.data['data']['name'], 'Mouse')
`}</Code>
      <Code lang="bash" file="backend/">{`
python manage.py test products
`}</Code>
      <Code lang="text" file="Output">{`
Found 4 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
....
----------------------------------------------------------------------
Ran 4 tests in 28.997s

OK
Destroying test database for alias 'default'...
`}</Code>
      <p>The tests are slow mainly because password hashing is deliberately slow.</p>

      <H2>Production deployment</H2>
      <p>
        <strong>Production</strong> is the real server your users rely on. <code>runserver</code> and <code>DEBUG = True</code> are only for
        your own computer. Before going live:
      </p>
      <ul>
        <li><code>DEBUG = False</code>, <code>SECRET_KEY</code> from the environment, <code>ALLOWED_HOSTS</code> set to your domain.</li>
        <li>Use HTTPS.</li>
        <li>Use a production server such as <code>gunicorn config.wsgi</code> instead of <code>runserver</code>.</li>
        <li>Use PostgreSQL instead of SQLite.</li>
        <li>Serve images from cloud storage or a web server (see below).</li>
        <li>Run <code>python manage.py check --deploy</code>; it lists settings to fix.</li>
        <li>Pin dependencies in <code>requirements.txt</code>.</li>
      </ul>

      <H2>Cloud media storage</H2>
      <p>
        <strong>The problem:</strong> many hosting platforms wipe the server’s disk on every deploy, deleting uploaded images.
        <strong> The fix:</strong> store files in cloud storage. With <code>django-storages</code> and Amazon S3, only settings change:
      </p>
      <Code lang="python" file="settings.py — suggested">{`
STORAGES = {
    "default": {"BACKEND": "storages.backends.s3.S3Storage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}
AWS_STORAGE_BUCKET_NAME = os.environ["AWS_STORAGE_BUCKET_NAME"]
AWS_S3_REGION_NAME = os.environ.get("AWS_S3_REGION_NAME", "eu-central-1")
`}</Code>
      <p>Models and views don’t change. Image URLs then point to the cloud.</p>
    </>
  );
}

export default [
  { slug: 'best-practices/security', group: GROUP, title: 'Security Best Practices', nav: 'Security practices', Body: Security,
    lede: 'Input validation, file uploads and secrets: what the project does today and what to add next.' },
  { slug: 'best-practices/improvements', group: GROUP, title: 'Improvements and Next Steps', nav: 'Improvements', Body: Improvements,
    lede: 'Known limitations of the current code, and how to add pagination, filtering, search, permissions, tests, deployment and cloud storage.' },
];
