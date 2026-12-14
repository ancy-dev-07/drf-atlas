import {
  Callout, Chain, Code, H2, H3, L, Mistakes, Steps, Table, Compare,
} from '../../components/docs.jsx';
import { ImageUploadDiagram } from '../../diagrams/index.jsx';
import { CODE } from '../../lib/source.js';

const GROUP = 'Image Upload';

/* ------------------------------------------------------------------ */
function Fundamentals() {
  return (
    <>
      <H2>Why image upload is different</H2>
      <p>
        Most endpoints receive JSON, which is plain text. An image is not text, so JSON can’t carry it. Requests with an image
        use a different format called <strong>multipart/form-data</strong>: a form that can hold text fields <em>and</em> files.
      </p>
      <p>So uploading needs three things:</p>
      <ol>
        <li>The client sends a <strong>form</strong>, not JSON.</li>
        <li>The view uses <strong>parsers</strong> that can read forms.</li>
        <li>Django <strong>saves the file</strong> on disk and remembers where.</li>
      </ol>
      <ImageUploadDiagram />

      <H2>ImageField</H2>
      <p>The model declares the image like this:</p>
      <Code lang="python" file="backend/products/models.py (excerpt)">{`
image = models.ImageField(upload_to='products/')
`}</Code>
      <ul>
        <li>The database stores only the <strong>path</strong> to the file (like <code>products/mouse.png</code>), not the image itself.</li>
        <li><code>upload_to='products/'</code> puts the files in a <code>products/</code> folder inside <code>media/</code>.</li>
        <li>The serializer checks that a file was sent and that it’s a real image.</li>
      </ul>

      <H2>Pillow</H2>
      <p><strong>Pillow</strong> is a Python library for images. Django uses it to check that an upload really is an image. Without it, Django won’t start:</p>
      <Code lang="text" file="System check error without Pillow">{`
products.Product.image: (fields.E210) Cannot use ImageField because Pillow is not installed.
        HINT: Get Pillow at https://pypi.org/project/Pillow/ or run command "python -m pip install Pillow".
`}</Code>
      <p>Just install it. You never import it yourself:</p>
      <Code lang="bash">{`
pip install pillow
`}</Code>

      <H2>What multipart/form-data looks like</H2>
      <Callout type="analogy">
        Think of a parcel with labelled compartments: one says “name”, one says “price”, one holds the photo. A unique divider
        (the <em>boundary</em>) separates them.
      </Callout>
      <Code lang="http" file="What Thunder Client actually sends (simplified)">{`
POST /api/products/create/ HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: multipart/form-data; boundary=----TCBoundary7MA4YWxk

------TCBoundary7MA4YWxk
Content-Disposition: form-data; name="name"

Wireless Mouse
------TCBoundary7MA4YWxk
Content-Disposition: form-data; name="price"

25.99
------TCBoundary7MA4YWxk
Content-Disposition: form-data; name="image"; filename="mouse.png"
Content-Type: image/png

<binary PNG bytes>
------TCBoundary7MA4YWxk--
`}</Code>
      <ul>
        <li>The <code>Content-Type</code> header names the format and the boundary.</li>
        <li>Each part has a field <code>name</code>. The image part also has a <code>filename</code>.</li>
        <li>Every value arrives as text, even the price. The serializer converts it to a number.</li>
      </ul>
      <Callout type="warning">
        Never type the <code>Content-Type</code> header yourself. Thunder Client, curl and browsers add it, with the right boundary,
        automatically.
      </Callout>
      <Compare
        left={{ title: 'JSON', body: <ul><li>Text only</li><li>Used by register and login</li></ul> }}
        right={{ title: 'multipart/form-data', body: <ul><li>Text and files</li><li>Used by create and update</li></ul> }}
      />

      <H2>MultiPartParser and FormParser</H2>
      <p>A <strong>parser</strong> reads the request body and turns it into <code>request.data</code>. The create and update views choose their parsers:</p>
      <Code lang="python" file="backend/products/views.py (decorators of create_product and update_product)">{`
@parser_classes([MultiPartParser, FormParser])
`}</Code>
      <ul>
        <li><strong><code>MultiPartParser</code></strong> reads forms with files. The image becomes an uploaded-file object in <code>request.data['image']</code>.</li>
        <li><strong><code>FormParser</code></strong> reads simple forms without files.</li>
      </ul>
      <p>JSON isn’t in the list, so a JSON body is rejected:</p>
      <Code lang="json" file="415 Unsupported Media Type">{`
{
  "detail": "Unsupported media type \\"application/json\\" in request."
}
`}</Code>
      <p>All other views use DRF’s default parsers, which accept JSON.</p>

      <H2>How Django stores the file</H2>
      <Chain label="Journey of an uploaded file" items={['multipart body', 'MultiPartParser', 'UploadedFile', 'serializer validation', 'save()', 'media/products/mouse.png', 'DB: products/mouse.png']} />
      <Steps>
        <li><strong>Parse</strong>The file is read into memory (or a temporary file if it’s large).</li>
        <li><strong>Validate</strong>The serializer checks it. Nothing is saved yet.</li>
        <li><strong>Save the file</strong><code>serializer.save()</code> writes it to <code>backend/media/products/mouse.png</code>.</li>
        <li><strong>Save the row</strong>The database stores the path <code>products/mouse.png</code>.</li>
        <li><strong>Respond</strong>The API returns <code>/media/products/mouse.png</code>.</li>
      </Steps>
      <p>Because the file is saved only after validation, a rejected upload never leaves a file behind.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function MediaConfig() {
  return (
    <>
      <p>
        <strong>Media files</strong> are files uploaded by users while the app runs, like product images. (They’re different from
        <em> static files</em>, such as CSS, which you write yourself.) Two settings control them:
      </p>
      <Code lang="python" file="backend/config/settings.py" code={CODE.media} mark={['MEDIA_URL']} />

      <H2>MEDIA_ROOT</H2>
      <p>
        <strong>Where</strong> files are saved on disk: <code>backend/media/</code>. With <code>upload_to='products/'</code>, product
        images go to <code>backend/media/products/</code>.
      </p>

      <H2>MEDIA_URL</H2>
      <p>
        <strong>The web address</strong> where files can be opened. Django joins <code>MEDIA_URL</code> and the stored path:
        <code> /media/</code> + <code>products/mouse.png</code> = <code>/media/products/mouse.png</code>.
      </p>
      <Callout type="analogy">
        <code>MEDIA_ROOT</code> is the storeroom at the back of a shop; <code>MEDIA_URL</code> is the counter at the front where
        customers collect things.
      </Callout>
      <p>One upload, with every name it gets:</p>
      <Table head={['', 'Value']} rows={[
        ['File you upload', <code>mouse.png</code>],
        ['Saved on disk', <code>backend/media/products/mouse.png</code>],
        ['Stored in the database', <code>products/mouse.png</code>],
        ['Returned by the API', <code>/media/products/mouse.png</code>],
        ['Open in a browser', <code>http://127.0.0.1:8000/media/products/mouse.png</code>],
      ]} />
      <p>The API returns a path without the server address, so you add <code>http://127.0.0.1:8000</code> yourself.</p>

      <H2>Serving files during development</H2>
      <p>Django doesn’t serve uploaded files by default. The project adds a route for them:</p>
      <Code lang="python" file="backend/config/urls.py" code={CODE.rootUrls} mark={['if settings.DEBUG', 'static(', 'settings.MEDIA_URL', 'document_root']} />
      <ul>
        <li><code>static(...)</code> makes files in <code>MEDIA_ROOT</code> available at <code>/media/…</code>.</li>
        <li>It only works while <code>DEBUG = True</code>. On a real server, a web server or cloud storage serves the files (see <L to="best-practices/improvements" s="cloud-media-storage">Cloud media storage</L>).</li>
        <li>Image URLs don’t need a token. Anyone with the link can open them.</li>
      </ul>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['404 when opening an image', <>The server address is missing, or <code>DEBUG</code> is off.</>, <>Use <code>http://127.0.0.1:8000/media/…</code> with <code>DEBUG = True</code>.</>],
        ['Images saved in a strange folder', <><code>MEDIA_ROOT</code> is missing.</>, <>Keep <code>MEDIA_ROOT = BASE_DIR / 'media'</code>.</>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function ThunderUpload() {
  return (
    <>
      <p>Let’s create a product with an image. First, get an access token by <L to="testing/thunder-client-setup" s="setting-bearer-authentication">logging in</L>.</p>

      <H2>Step by step</H2>
      <Steps>
        <li><strong>New request</strong>Choose <code>POST</code> and enter <code>http://127.0.0.1:8000/api/products/create/</code>.</li>
        <li><strong>Auth tab</strong>Choose <em>Bearer</em> and paste the access token.</li>
        <li><strong>Body tab → Form</strong>Not JSON.</li>
        <li>
          <strong>Add the text fields</strong>
          <Code lang="text">{`
name         Wireless Mouse
description  Ergonomic 2.4 GHz wireless mouse
price        25.99
`}</Code>
        </li>
        <li><strong>Add the image</strong>Turn on <em>Files</em>, add a field named exactly <code>image</code>, and pick a .png, .jpg or .jpeg under 2 MB.</li>
        <li><strong>Send</strong>Don’t add any headers yourself.</li>
      </Steps>
      <p>Field names must be lower case and match exactly: <code>name</code>, <code>description</code>, <code>price</code>, <code>image</code>.</p>

      <H2>Expected result</H2>
      <Code lang="json" file="201 Created">{`
{
  "message": "Product created successfully",
  "data": {
    "id": 1,
    "name": "Wireless Mouse",
    "description": "Ergonomic 2.4 GHz wireless mouse",
    "price": "25.99",
    "image": "/media/products/mouse.png",
    "created_at": "2026-11-21T14:40:12.481203Z"
  }
}
`}</Code>
      <p>To check it worked, open <code>http://127.0.0.1:8000/media/products/mouse.png</code> in your browser.</p>
      <p>To change the image later, send the same kind of form with PUT or PATCH to <code>/api/products/{'{id}'}/update/</code>.</p>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['415 Unsupported media type', 'Body is set to JSON.', 'Use Body → Form.'],
        [<code>"image": ["No file was submitted."]</code>, 'The file field is missing, misnamed, or added as text.', <>Add a <em>file</em> field named <code>image</code>.</>],
        ['“Upload a valid image…”', 'The file isn’t a real image.', 'Use a real PNG or JPEG.'],
        ['“Only JPG, JPEG and PNG images are allowed”', 'The file is .gif, .webp, etc.', 'Convert it to PNG or JPEG.'],
        ['“Image size should not exceed 2 MB”', 'The file is too big.', 'Resize or compress it.'],
        ['401', 'No token in the Auth tab.', 'Auth → Bearer with your access token.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function ValidationAndReplacement() {
  return (
    <>
      <p>
        Uploads are checked before anything is saved, so nobody can fill your disk with huge files or upload something that
        isn’t an image. The code is explained in <L to="backend/serializers" s="custom-validation-validate-image">Serializers</L>;
        this page shows what happens from the user’s side.
      </p>

      <H2>The three checks, in order</H2>
      <Steps>
        <li><strong>Is it a real image?</strong>DRF and Pillow check the file. Failure: “Upload a valid image…” (or “No file was submitted.”).</li>
        <li><strong>Is it 2 MB or smaller?</strong>Failure: “Image size should not exceed 2 MB”.</li>
        <li><strong>Is it jpg, jpeg or png?</strong>Failure: “Only JPG, JPEG and PNG images are allowed”.</li>
      </Steps>
      <p>Each check stops at the first problem. Fix it and send again to see the next one, if any.</p>

      <H2>Image size validation</H2>
      <Code lang="python">{`
if value.size > 2 * 1024 * 1024:
    raise serializers.ValidationError(
        "Image size should not exceed 2 MB"
    )
`}</Code>
      <p><code>value.size</code> is the file size in bytes; <code>2 * 1024 * 1024</code> is 2 MB. Exactly 2 MB is allowed.</p>

      <H2>Allowed extensions</H2>
      <Code lang="python">{`
allowed_extensions = ['jpg', 'jpeg', 'png']

extension = value.name.split('.')[-1].lower()

if extension not in allowed_extensions:
    raise serializers.ValidationError(
        "Only JPG, JPEG and PNG images are allowed"
    )
`}</Code>
      <p>
        Example: <code>holiday.photo.PNG</code> → <code>split('.')</code> gives <code>['holiday', 'photo', 'PNG']</code> → <code>[-1]</code> picks
        <code> 'PNG'</code> → <code>.lower()</code> gives <code>'png'</code>, which is allowed.
      </p>
      <Callout type="note">
        This only looks at the file <em>name</em>. The real protection is check 1, which looks at the file’s content.
      </Callout>

      <H2>Replacing existing images</H2>
      <p>When you send a new image with PUT or PATCH:</p>
      <Steps>
        <li><strong>The new file is checked</strong>with the same three checks.</li>
        <li><strong>The new file is saved</strong>in <code>media/products/</code>.</li>
        <li><strong>The product now points to the new file.</strong></li>
        <li><strong>The old file stays on disk.</strong>Django never deletes files automatically.</li>
      </Steps>
      <p>With PATCH, if you don’t send an image, the product keeps its current one.</p>
      <H3>Same file name twice</H3>
      <p>
        Django never overwrites a file. If <code>mouse.png</code> already exists, the new one gets a random ending, like
        <code> mouse_lRVGu4E.png</code>. So always use the <code>image</code> value the API returns.
      </p>
      <Callout type="future" title="Cleaning up replaced files">
        One option is to delete the previous file in the update view when a new image is sent:
        <Code lang="python" file="Suggested change — not in the project">{`
old_image = product.image
if serializer.is_valid():
    new_file_sent = 'image' in request.FILES
    serializer.save()
    if new_file_sent and old_image and old_image.name != product.image.name:
        old_image.storage.delete(old_image.name)
`}</Code>
        The <code>django-cleanup</code> package can also do this automatically.
      </Callout>
    </>
  );
}

export default [
  { slug: 'image-upload/fundamentals', group: GROUP, title: 'ImageField, Pillow and Multipart Parsing', nav: '7a. ImageField, Pillow & parsers', Body: Fundamentals,
    lede: 'Why uploads need a form instead of JSON, and how Django receives and saves the file.' },
  { slug: 'image-upload/media-configuration', group: GROUP, title: 'Media Configuration', nav: '7b. MEDIA_URL, MEDIA_ROOT & serving', Body: MediaConfig,
    lede: 'Where uploaded files are saved, and how they can be opened.' },
  { slug: 'image-upload/thunder-client-upload', group: GROUP, title: 'Uploading Images Through Thunder Client', nav: '7c. Uploading with Thunder Client', Body: ThunderUpload,
    lede: 'Upload a product image, step by step.' },
  { slug: 'image-upload/validation-and-replacement', group: GROUP, title: 'Image Validation and Replacement', nav: '8. Product & image validation', Body: ValidationAndReplacement,
    lede: 'The checks every upload goes through, and what happens when you replace an image.' },
];
