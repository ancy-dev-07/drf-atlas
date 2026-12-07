/**
 * Endpoint definitions for the API Reference. Response bodies match what the
 * views in products/views.py and Simple JWT 5.5 actually return.
 */
import { L } from '../components/docs.jsx';

export const SAMPLE_PRODUCT = `{
  "id": 1,
  "name": "Wireless Mouse",
  "description": "Ergonomic 2.4 GHz wireless mouse",
  "price": "25.99",
  "image": "/media/products/mouse.png",
  "created_at": "2026-11-21T14:40:12.481203Z"
}`;

const indent = (s, n) => s.split('\n').map((l, i) => (i === 0 ? l : ' '.repeat(n) + l)).join('\n');

const ERR = {
  noToken: { status: 401, when: 'No Authorization header, or the header does not start with Bearer', body: `{
  "detail": "Authentication credentials were not provided."
}` },
  badToken: { status: 401, when: 'Access token expired, malformed, or signed with another key', body: `{
  "detail": "Given token not valid for any token type",
  "code": "token_not_valid",
  "messages": [
    {
      "token_class": "AccessToken",
      "token_type": "access",
      "message": "Token is expired"
    }
  ]
}` },
  notFound: { status: 404, when: 'No product with this id exists', body: `{
  "detail": "No Product matches the given query."
}` },
  unsupported: { status: 415, when: 'Body sent as JSON (or raw) instead of multipart/form-data', body: `{
  "detail": "Unsupported media type \\"application/json\\" in request."
}` },
};

const BEARER = ['Authorization', 'Bearer <access_token>', 'Yes'];

export const endpoints = [
  {
    slug: 'api/products-create',
    title: 'Create product',
    method: 'POST',
    path: '/api/products/create/',
    auth: true,
    view: 'create_product',
    kind: 'multipart',
    summary: 'Creates a product, including its image, from a multipart/form-data request.',
    use: 'Call this to add a new product. The body must be a form with a file, not JSON.',
    flow: [
      'The access token is checked (401 if missing or invalid).',
      'MultiPartParser splits the form into text fields and an UploadedFile (415 if the body is JSON).',
      'ProductSerializer validates every field, then validate_image() checks size and extension (400 with field errors otherwise).',
      'serializer.save() writes the image to media/products/ and inserts the row; Django fills in id and created_at.',
      'The view returns 201 with the saved product under "data".',
    ],
    headers: [BEARER, ['Content-Type', 'multipart/form-data; boundary=…', 'Set automatically']],
    fields: [
      ['name', 'text', 'Yes', 'Up to 100 characters.'],
      ['description', 'text', 'Yes', 'Free text; must not be blank.'],
      ['price', 'text', 'Yes', 'Decimal, max 10 digits with 2 decimal places, e.g. 25.99.'],
      ['image', 'file', 'Yes', 'JPG, JPEG or PNG, max 2 MB, must be a real image.'],
    ],
    requestForm: `name         Wireless Mouse
description  Ergonomic 2.4 GHz wireless mouse
price        25.99
image        [file] mouse.png`,
    success: { status: 201, text: 'Created', body: `{
  "message": "Product created successfully",
  "data": ${indent(SAMPLE_PRODUCT, 2)}
}` },
    errors: [
      { status: 400, when: 'Fields missing (including no file selected)', body: `{
  "name": [
    "This field is required."
  ],
  "image": [
    "No file was submitted."
  ]
}` },
      { status: 400, when: 'Image larger than 2 MB', body: `{
  "image": [
    "Image size should not exceed 2 MB"
  ]
}` },
      { status: 400, when: 'Valid image with a disallowed extension (e.g. .gif, .webp)', body: `{
  "image": [
    "Only JPG, JPEG and PNG images are allowed"
  ]
}` },
      { status: 400, when: 'File is not an image or is corrupted', body: `{
  "image": [
    "Upload a valid image. The file you uploaded was either not an image or a corrupted image."
  ]
}` },
      { status: 400, when: 'Price not a valid decimal', body: `{
  "price": [
    "A valid number is required."
  ]
}` },
      ERR.unsupported,
      ERR.noToken,
    ],
    explain: (
      <>
        <p>
          <code>@parser_classes([MultiPartParser, FormParser])</code> restricts this view to form encodings, so
          <code> request.data</code> contains the text fields and the uploaded file. <code>ProductSerializer</code> validates all four
          fields; <code>id</code> and <code>created_at</code> are read-only and set by Django. The file is written to
          <code> media/products/</code> only when <code>serializer.save()</code> runs.
        </p>
        <p>
          <code>image</code> in the response is a path relative to the server (<code>/media/…</code>) because the view does not pass the
          request into the serializer context. Prefix it with <code>http://127.0.0.1:8000</code> to open it.
        </p>
      </>
    ),
  },
  {
    slug: 'api/products-list',
    title: 'List products',
    method: 'GET',
    path: '/api/products/',
    auth: true,
    view: 'get_products',
    kind: 'none',
    summary: 'Returns every product in the database.',
    use: 'Call this to show the catalogue, or to find the id of a product you want to view, update or delete.',
    flow: [
      'The access token is checked (401 if missing or invalid).',
      'Product.objects.all() prepares a query for every product.',
      'ProductSerializer(products, many=True) runs the query and converts each product to a dictionary.',
      'The view returns 200 with the list under "data", even when it is empty.',
    ],
    headers: [BEARER],
    fields: [],
    success: { status: 200, text: 'OK', body: `{
  "message": "Products retrieved successfully",
  "data": [
    ${indent(SAMPLE_PRODUCT, 4)},
    {
      "id": 2,
      "name": "Mechanical Keyboard",
      "description": "Tenkeyless, brown switches",
      "price": "79.00",
      "image": "/media/products/keyboard.png",
      "created_at": "2026-11-21T15:02:44.120938Z"
    }
  ]
}` },
    errors: [ERR.noToken, ERR.badToken],
    explain: (
      <>
        <p>
          <code>Product.objects.all()</code> fetches every row and <code>ProductSerializer(products, many=True)</code> turns the queryset
          into a list. With no products, <code>data</code> is an empty list <code>[]</code> and the status is still 200.
        </p>
        <p>
          The model defines no <code>Meta.ordering</code>, so the database decides the order (in practice, insertion order on SQLite).
          There is no pagination, filtering or search yet; see <L to="best-practices/improvements">Improvements</L>.
        </p>
      </>
    ),
  },
  {
    slug: 'api/products-retrieve',
    title: 'Retrieve product',
    method: 'GET',
    path: '/api/products/{id}/',
    auth: true,
    view: 'get_product',
    kind: 'none',
    summary: 'Returns one product by its integer primary key.',
    use: 'Call this to show one product’s details.',
    flow: [
      'The URL pattern captures the id; a non-numeric id never reaches the view (HTML 404).',
      'The access token is checked (401 if missing or invalid).',
      'get_object_or_404 loads the product or stops with a JSON 404.',
      'ProductSerializer(product) converts it, and the view returns 200 with the object under "data".',
    ],
    headers: [BEARER],
    fields: [],
    params: [['id', 'integer', 'Product primary key. The <int:pk> converter rejects non-digits with a Django 404 page before the view runs.']],
    success: { status: 200, text: 'OK', body: `{
  "message": "Product retrieved successfully",
  "data": ${indent(SAMPLE_PRODUCT, 2)}
}` },
    errors: [ERR.notFound, ERR.noToken, ERR.badToken],
    explain: (
      <p>
        <code>get_object_or_404(Product, id=pk)</code> either returns the product or raises Django’s <code>Http404</code>; DRF’s exception
        handler converts that into a JSON 404 response. The single object is serialized without <code>many=True</code>, so
        <code> data</code> is an object rather than a list.
      </p>
    ),
  },
  {
    slug: 'api/products-update-put',
    title: 'Update product (PUT)',
    nav: 'Update (PUT)',
    method: 'PUT',
    path: '/api/products/{id}/update/',
    auth: true,
    view: 'update_product',
    kind: 'multipart',
    summary: 'Replaces a product. Every writable field, including a new image file, must be sent.',
    use: 'Call this when the client sends a complete new version of the product, including an image file.',
    flow: [
      'The access token is checked, then get_object_or_404 loads the product (404 if it doesn’t exist).',
      'partial is False because the method is PUT, so every writable field is required.',
      'ProductSerializer validates all four fields, including the new image (400 if anything is missing or invalid).',
      'serializer.save() calls update(): the new image is stored, each field is overwritten, and the row is saved.',
      'The view returns 200 with the updated product.',
    ],
    headers: [BEARER, ['Content-Type', 'multipart/form-data; boundary=…', 'Set automatically']],
    params: [['id', 'integer', 'Product primary key.']],
    fields: [
      ['name', 'text', 'Yes', 'Up to 100 characters.'],
      ['description', 'text', 'Yes', 'Free text.'],
      ['price', 'text', 'Yes', 'Decimal, e.g. 29.99.'],
      ['image', 'file', 'Yes', 'A new JPG/JPEG/PNG ≤ 2 MB. Required with PUT even if unchanged.'],
    ],
    requestForm: `name         Wireless Mouse Pro
description  Silent clicks, USB-C charging
price        29.99
image        [file] mouse-pro.png`,
    success: { status: 200, text: 'OK', body: `{
  "message": "Product updated successfully",
  "data": {
    "id": 1,
    "name": "Wireless Mouse Pro",
    "description": "Silent clicks, USB-C charging",
    "price": "29.99",
    "image": "/media/products/mouse-pro.png",
    "created_at": "2026-11-21T14:40:12.481203Z"
  }
}` },
    errors: [
      { status: 400, when: 'Any field missing, typically the image', body: `{
  "image": [
    "No file was submitted."
  ]
}` },
      ERR.notFound, ERR.unsupported, ERR.noToken,
    ],
    explain: (
      <>
        <p>
          <code>partial = request.method == 'PATCH'</code> evaluates to <code>False</code> for PUT, so the serializer requires every field
          that is required on create. <code>created_at</code> and <code>id</code> never change.
        </p>
        <p>
          The previous image file is <strong>not deleted</strong> from <code>media/products/</code>; only the database reference changes.
          See <L to="image-upload/validation-and-replacement" s="replacing-existing-images">Replacing existing images</L>.
        </p>
      </>
    ),
  },
  {
    slug: 'api/products-update-patch',
    title: 'Update product (PATCH)',
    nav: 'Update (PATCH)',
    method: 'PATCH',
    path: '/api/products/{id}/update/',
    auth: true,
    view: 'update_product',
    kind: 'multipart',
    summary: 'Updates only the fields you send. Other fields keep their current values.',
    use: 'Call this to change one or a few fields, for example only the price or only the image.',
    flow: [
      'The access token is checked, then get_object_or_404 loads the product (404 if it doesn’t exist).',
      'partial is True because the method is PATCH, so absent fields are skipped.',
      'Only the fields that were sent are validated; validate_image() runs only if a new file was sent.',
      'serializer.save() calls update(), which changes just those fields and saves the row.',
      'The view returns 200 with the full product, showing old and new values together.',
    ],
    headers: [BEARER, ['Content-Type', 'multipart/form-data; boundary=…', 'Set automatically']],
    params: [['id', 'integer', 'Product primary key.']],
    fields: [
      ['name', 'text', 'No', 'Send only if changing.'],
      ['description', 'text', 'No', 'Send only if changing.'],
      ['price', 'text', 'No', 'Send only if changing.'],
      ['image', 'file', 'No', 'Send only to replace the image; validated like on create.'],
    ],
    requestForm: `price        19.99`,
    success: { status: 200, text: 'OK', body: `{
  "message": "Product updated successfully",
  "data": {
    "id": 1,
    "name": "Wireless Mouse",
    "description": "Ergonomic 2.4 GHz wireless mouse",
    "price": "19.99",
    "image": "/media/products/mouse.png",
    "created_at": "2026-11-21T14:40:12.481203Z"
  }
}` },
    errors: [
      { status: 400, when: 'A sent field is invalid', body: `{
  "price": [
    "A valid number is required."
  ]
}` },
      ERR.notFound, ERR.unsupported, ERR.noToken,
    ],
    explain: (
      <>
        <p>
          For PATCH, <code>partial=True</code> tells the serializer to skip “required” checks for fields that are absent. Validation
          still runs on every field that <em>is</em> present, including <code>validate_image()</code> when a new file is sent.
        </p>
        <p>
          Even a text-only PATCH must use <strong>Form</strong> (multipart) or form-urlencoded in Thunder Client: the view’s parsers do not
          accept JSON.
        </p>
      </>
    ),
  },
  {
    slug: 'api/products-delete',
    title: 'Delete product',
    method: 'DELETE',
    path: '/api/products/{id}/delete/',
    auth: true,
    view: 'delete_product',
    kind: 'none',
    summary: 'Deletes a product permanently.',
    use: 'Call this to remove a product permanently. There is no undo.',
    flow: [
      'The access token is checked (401 if missing or invalid).',
      'get_object_or_404 loads the product (404 if it doesn’t exist or was already deleted).',
      'product.delete() removes the database row. The image file stays in media/products/.',
      'The view returns 200 with a confirmation message.',
    ],
    headers: [BEARER],
    params: [['id', 'integer', 'Product primary key.']],
    fields: [],
    success: { status: 200, text: 'OK', body: `{
  "message": "Product deleted successfully"
}` },
    errors: [ERR.notFound, ERR.noToken, ERR.badToken],
    explain: (
      <>
        <p>
          The view looks the product up with <code>get_object_or_404</code> and calls <code>product.delete()</code>. It returns
          <strong> 200 OK</strong> with a confirmation message rather than an empty <code>204 No Content</code>, so clients can show the
          message directly. Deleting the same id a second time returns 404.
        </p>
        <p>The image file stays on disk in <code>media/products/</code>; only the database row is removed.</p>
      </>
    ),
  },
];
