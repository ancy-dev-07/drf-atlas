import {
  Callout, Code, EndpointBar, H2, H3, L, Mistakes, Table, Tabs, Status, BodyKind, Method,
} from '../../components/docs.jsx';
import { CrudMapDiagram, UpdateFlowDiagram } from '../../diagrams/index.jsx';
import { CODE } from '../../lib/source.js';
import { SAMPLE_PRODUCT } from '../endpoints.jsx';

const GROUP = 'Product CRUD';

/** A short summary card for one CRUD operation. */
function AtAGlance({ method, path, sends, gets }) {
  return (
    <Table head={['At a glance', '']} rows={[
      ['Method', Array.isArray(method) ? <>{method.map((m) => <Method key={m} m={m} />)}</> : <Method m={method} />],
      ['URL', <code>{path}</code>],
      ['Login required', 'Yes (Bearer access token)'],
      ['You send', sends],
      ['You get back', gets],
    ]} />
  );
}

/* ------------------------------------------------------------------ */
function Create() {
  return (
    <>
      <H2>What is CRUD?</H2>
      <p>
        <strong>CRUD</strong> stands for <strong>C</strong>reate, <strong>R</strong>ead, <strong>U</strong>pdate, <strong>D</strong>elete:
        the four basic things you do with stored data. An online shop adds products, shows them, changes prices and removes
        old items.
      </p>
      <p>In this project, each operation has its own URL and view:</p>
      <CrudMapDiagram />
      <p>
        All product endpoints need a valid access token, sent in the header <code>Authorization: Bearer &lt;access_token&gt;</code>.
        You get one by logging in; see <L to="testing/thunder-client-setup" s="setting-bearer-authentication">Setting Bearer authentication</L>.
      </p>

      <H2>Create a product</H2>
      <EndpointBar method="POST" path="/api/products/create/" auth />
      <AtAGlance method="POST" path="/api/products/create/"
        sends={<><code>name</code>, <code>description</code>, <code>price</code> and an <code>image</code> file, as <BodyKind kind="multipart" /></>}
        gets={<><Status code={201} /> with the new product</>} />
      <p>Because the request includes an image, it must be sent as a <strong>form</strong>, not as JSON.</p>
      <Code lang="python" file="backend/products/views.py" code={CODE.createProduct} lines mark={['@parser_classes', 'ProductSerializer(data=request.data)', 'serializer.save()']} />
      <H3>How it works</H3>
      <ul>
        <li><strong><code>@parser_classes([MultiPartParser, FormParser])</code></strong>: only form data is accepted. JSON gets a 415 error.</li>
        <li><strong><code>ProductSerializer(data=request.data)</code></strong>: gives the form fields and the file to the serializer.</li>
        <li><strong><code>is_valid()</code></strong>: checks every field and the image.</li>
        <li><strong><code>save()</code></strong>: saves the image in <code>media/products/</code> and creates the database row.</li>
        <li><strong>201</strong>: returns the new product, including its new <code>id</code>.</li>
      </ul>
      <H3>Example request</H3>
      <Tabs items={[
        { label: 'Form fields', content: (
          <Code lang="text" file="Thunder Client · Body → Form (multipart)">{`
name         Wireless Mouse
description  Ergonomic 2.4 GHz wireless mouse
price        25.99
image        [file] mouse.png
`}</Code>
        ) },
        { label: 'curl', content: (
          <Code lang="bash">{`
curl -X POST http://127.0.0.1:8000/api/products/create/ \\
  -H "Authorization: Bearer <access_token>" \\
  -F "name=Wireless Mouse" \\
  -F "description=Ergonomic 2.4 GHz wireless mouse" \\
  -F "price=25.99" \\
  -F "image=@mouse.png"
`}</Code>
        ) },
        { label: 'JavaScript', content: (
          <Code lang="javascript">{`
const form = new FormData();
form.append('name', 'Wireless Mouse');
form.append('description', 'Ergonomic 2.4 GHz wireless mouse');
form.append('price', '25.99');
form.append('image', fileInput.files[0]);

const res = await fetch('http://127.0.0.1:8000/api/products/create/', {
  method: 'POST',
  headers: { Authorization: \`Bearer \${access}\` }, // no Content-Type: the browser sets the boundary
  body: form,
});
`}</Code>
        ) },
      ]} />
      <H3>Expected result</H3>
      <Code lang="json" file="201 Created">{`
{
  "message": "Product created successfully",
  "data": ${SAMPLE_PRODUCT.replace(/\n/g, '\n  ')}
}
`}</Code>
      <p>
        You didn’t send <code>id</code> or <code>created_at</code>; Django filled them in. The <code>image</code> is now a path where the
        file can be opened. All possible errors are listed in the <L to="api/products-create">API reference</L>.
      </p>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['415 Unsupported media type', 'The body was sent as JSON.', 'Use Body → Form.'],
        [<code>"image": ["No file was submitted."]</code>, <>No file, or the field isn’t named <code>image</code>.</>, <>Add a <em>file</em> field named <code>image</code>.</>],
        [<code>"price": ["A valid number is required."]</code>, 'The price had a symbol or comma, like “$25” or “25,99”.', <>Use <code>25.99</code>.</>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Read() {
  return (
    <>
      <p>“Read” means getting data without changing it. There are two read endpoints: all products, or one product.</p>

      <H2>Get all products</H2>
      <EndpointBar method="GET" path="/api/products/" auth />
      <AtAGlance method="GET" path="/api/products/"
        sends="Nothing (just the token)"
        gets={<><Status code={200} /> with a list of products</>} />
      <Code lang="python" file="backend/products/views.py" code={CODE.getProducts} lines mark={['many=True']} />
      <ul>
        <li><strong><code>Product.objects.all()</code></strong>: gets every product from the database.</li>
        <li><strong><code>many=True</code></strong>: tells the serializer it’s getting a list, not one product.</li>
      </ul>
      <Code lang="json" file="200 OK">{`
{
  "message": "Products retrieved successfully",
  "data": [
    ${SAMPLE_PRODUCT.replace(/\n/g, '\n    ')}
  ]
}
`}</Code>
      <p>If there are no products yet, you still get <strong>200</strong>, with an empty list. That isn’t an error:</p>
      <Code lang="json" file="200 OK · no products yet">{`
{
  "message": "Products retrieved successfully",
  "data": []
}
`}</Code>

      <H2>Get one product</H2>
      <EndpointBar method="GET" path="/api/products/{id}/" auth />
      <AtAGlance method="GET" path="/api/products/{id}/"
        sends={<>The product id in the URL, e.g. <code>/api/products/1/</code></>}
        gets={<><Status code={200} /> with the product, or <Status code={404} /></>} />
      <Code lang="python" file="backend/products/views.py" code={CODE.getProduct} lines mark={['get_object_or_404']} />
      <ul>
        <li><strong><code>pk</code></strong>: the id from the URL.</li>
        <li><strong><code>get_object_or_404</code></strong>: finds the product, or returns a 404 error if it doesn’t exist. (Plain <code>.get()</code> would crash with a 500 error instead.)</li>
        <li><strong><code>ProductSerializer(product)</code></strong>: no <code>many=True</code>, so <code>data</code> is a single object.</li>
      </ul>
      <Code lang="json" file="200 OK">{`
{
  "message": "Product retrieved successfully",
  "data": ${SAMPLE_PRODUCT.replace(/\n/g, '\n  ')}
}
`}</Code>
      <Code lang="json" file="404 Not Found · GET /api/products/999/">{`
{
  "detail": "No Product matches the given query."
}
`}</Code>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['An HTML 404 page', <>The id isn’t a number, e.g. <code>/api/products/abc/</code>.</>, 'Use a number.'],
        ['JSON 404 “No Product matches…”', 'No product has that id.', 'List all products first to find a valid id.'],
        [<>The image link <code>/media/…</code> doesn’t open</>, 'It’s missing the server address.', <>Open <code>http://127.0.0.1:8000/media/products/…</code>.</>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Update() {
  return (
    <>
      <p>There are two ways to update a product, and one view handles both:</p>
      <ul>
        <li><strong>PUT</strong> replaces the whole product. You send every field.</li>
        <li><strong>PATCH</strong> changes only the fields you send.</li>
      </ul>

      <H2>The update view</H2>
      <EndpointBar method={['PUT', 'PATCH']} path="/api/products/{id}/update/" auth />
      <AtAGlance method={['PUT', 'PATCH']} path="/api/products/{id}/update/"
        sends={<>The id in the URL, plus a form: all fields (PUT) or only the changed ones (PATCH)</>}
        gets={<><Status code={200} /> with the updated product</>} />
      <Code lang="python" file="backend/products/views.py" code={CODE.updateProduct} lines mark={["partial = request.method == 'PATCH'", 'partial=partial']} />
      <ul>
        <li><strong><code>get_object_or_404</code></strong>: loads the product, or returns 404.</li>
        <li><strong><code>partial = request.method == 'PATCH'</code></strong>: <code>True</code> for PATCH, <code>False</code> for PUT.</li>
        <li><strong><code>ProductSerializer(product, data=…, partial=partial)</code></strong>: passing the existing product makes <code>save()</code> update it instead of creating a new one.</li>
        <li>Like create, it only accepts form data, so a new image can be included.</li>
      </ul>
      <UpdateFlowDiagram />

      <H2>Update using PUT</H2>
      <p>Send every field, including an image:</p>
      <Code lang="text" file="PUT /api/products/1/update/ · Body → Form">{`
name         Wireless Mouse Pro
description  Silent clicks, USB-C charging
price        29.99
image        [file] mouse-pro.png
`}</Code>
      <p>If you leave out the image, PUT fails:</p>
      <Code lang="json" file="400 Bad Request · PUT without an image">{`
{
  "image": [
    "No file was submitted."
  ]
}
`}</Code>

      <H2>Update using PATCH</H2>
      <p>Send only what changes. Here, just the price:</p>
      <Code lang="text" file="PATCH /api/products/1/update/ · Body → Form">{`
price        19.99
`}</Code>
      <Code lang="json" file="200 OK">{`
{
  "message": "Product updated successfully",
  "data": {
    "id": 1,
    "name": "Wireless Mouse",
    "description": "Ergonomic 2.4 GHz wireless mouse",
    "price": "19.99",
    "image": "/media/products/mouse.png",
    "created_at": "2026-11-21T14:40:12.481203Z"
  }
}
`}</Code>
      <p>Only the price changed. Everything else kept its old value.</p>

      <H2>PUT or PATCH?</H2>
      <Table head={['', 'PUT', 'PATCH']} rows={[
        ['What it does', 'Replaces everything', 'Changes some fields'],
        ['Fields to send', 'All four, including image', 'Only the ones that change'],
        ['Missing field', '400 error', 'Stays the same'],
      ]} />
      <p>Most of the time, PATCH is what you want. Either way, <code>id</code> and <code>created_at</code> never change.</p>
      <Callout type="note">
        When you upload a new image, the old file is not deleted from <code>media/products/</code>. See
        <L to="image-upload/validation-and-replacement" s="replacing-existing-images"> Replacing images</L>.
      </Callout>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['400 “No file was submitted.” on PUT', 'PUT needs every field, including the image.', 'Add the image, or use PATCH.'],
        ['415 on PATCH', 'The body was JSON.', 'Use Body → Form, even for text changes.'],
        ['400 “This field may not be blank.”', 'An empty form row was left switched on.', 'Remove rows for fields you’re not changing.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Delete() {
  return (
    <>
      <H2>Delete a product</H2>
      <EndpointBar method="DELETE" path="/api/products/{id}/delete/" auth />
      <AtAGlance method="DELETE" path="/api/products/{id}/delete/"
        sends="The id in the URL; no body"
        gets={<><Status code={200} /> with a confirmation message</>} />
      <Code lang="python" file="backend/products/views.py" code={CODE.deleteProduct} lines mark={['product.delete()']} />
      <ul>
        <li><strong><code>get_object_or_404</code></strong>: makes sure the product exists.</li>
        <li><strong><code>product.delete()</code></strong>: removes it from the database.</li>
        <li>No serializer is needed: nothing is sent, and no product is returned.</li>
      </ul>
      <H3>Expected result</H3>
      <Code lang="json" file="200 OK">{`
{
  "message": "Product deleted successfully"
}
`}</Code>
      <p>Deleting the same id again gives a 404, because the product is already gone:</p>
      <Code lang="json" file="404 Not Found · deleting the same id again">{`
{
  "detail": "No Product matches the given query."
}
`}</Code>
      <Callout type="warning">
        Deleting is permanent: there is no undo. The image file stays in <code>media/products/</code>.
      </Callout>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['405 Method Not Allowed', 'GET or POST was used.', 'Choose DELETE.'],
        ['404 on the second try', 'The product was already deleted.', 'This is expected.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function ResponsesAndErrors() {
  return (
    <>
      <p>This page shows the shape of every product endpoint response, so you know where to find the result, or the error.</p>

      <H2>Success responses</H2>
      <p>Every product view wraps its result the same way: a <code>message</code> and the result under <code>data</code>.</p>
      <Table head={['Endpoint', 'Status', 'Body']} rows={[
        ['Create', <Status code={201} />, <code>{'{"message", "data": {product}}'}</code>],
        ['Retrieve, update', <Status code={200} />, <code>{'{"message", "data": {product}}'}</code>],
        ['List', <Status code={200} />, <code>{'{"message", "data": [products]}'}</code>],
        ['Delete', <Status code={200} />, <code>{'{"message"}'}</code>],
      ]} />

      <H2>Error responses</H2>
      <p>Errors come in two shapes. Here’s how to read each one.</p>

      <H3>1. Validation errors (400)</H3>
      <p>Each key is a field name, with a list of what went wrong:</p>
      <Code lang="json">{`
{
  "price": [
    "Ensure that there are no more than 2 decimal places."
  ],
  "image": [
    "Only JPG, JPEG and PNG images are allowed"
  ]
}
`}</Code>

      <H3>2. DRF errors (401, 404, 405, 415)</H3>
      <p>One <code>detail</code> message explains the problem:</p>
      <Code lang="json">{`
{
  "detail": "Unsupported media type \\"application/json\\" in request."
}
`}</Code>

      <H3>Server crashes (500)</H3>
      <p>A 500 means the code crashed. The response is an HTML page, not JSON. Check the <code>runserver</code> terminal for the error.</p>

      <H2>How to read any response</H2>
      <ol>
        <li><strong>Look at the status code.</strong> 2xx = success, 4xx = fix your request, 5xx = server bug.</li>
        <li><strong>On success,</strong> read <code>data</code>.</li>
        <li><strong>On an error,</strong> read the field names or <code>detail</code>.</li>
      </ol>
    </>
  );
}

export default [
  { slug: 'crud/create', group: GROUP, title: 'Create Product', nav: '5a. Create (POST)', Body: Create,
    lede: 'What CRUD is, and how to create a product with an image.' },
  { slug: 'crud/read', group: GROUP, title: 'Retrieve Products', nav: '5b. Retrieve (GET)', Body: Read,
    lede: 'Get all products, or one product by its id.' },
  { slug: 'crud/update', group: GROUP, title: 'Update Using PUT and PATCH', nav: '5c. Update (PUT & PATCH)', Body: Update,
    lede: 'Change a product completely with PUT, or partly with PATCH.' },
  { slug: 'crud/delete', group: GROUP, title: 'Delete Product', nav: '5d. Delete (DELETE)', Body: Delete,
    lede: 'Remove a product by its id.' },
  { slug: 'crud/responses-and-errors', group: GROUP, title: 'Response Formats and Error Handling', nav: '5e. Responses & errors', Body: ResponsesAndErrors,
    lede: 'The shape of every success and error response.' },
];
