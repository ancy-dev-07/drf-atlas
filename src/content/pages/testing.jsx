import { Callout, Code, H2, H3, L, Method, Mistakes, Status, Steps, Table } from '../../components/docs.jsx';

const GROUP = 'Testing With Thunder Client';

/* ------------------------------------------------------------------ */
function Setup() {
  return (
    <>
      <H2>What is Thunder Client?</H2>
      <p>
        An API has no buttons to click. To use it, you send requests yourself. <strong>Thunder Client</strong> is a VS Code
        extension for building and sending requests, and seeing the responses.
      </p>
      <p>It lets you test the API before any frontend exists, including sending wrong requests on purpose to check the errors.</p>

      <H2>Installing Thunder Client</H2>
      <Steps>
        <li><strong>Open Extensions</strong>In VS Code press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>X</kbd>.</li>
        <li><strong>Install</strong>Search for “Thunder Client” and install it.</li>
        <li><strong>Open it</strong>Click the lightning-bolt icon in the side bar.</li>
        <li><strong>Start the API</strong>In a terminal: <code>cd backend</code>, then <code>python manage.py runserver</code>. Keep it running.</li>
      </Steps>

      <H2>Creating requests</H2>
      <p>Click <em>New Request</em>. Every request has four parts:</p>
      <Table head={['Part', 'What it is', 'Where to set it']} rows={[
        ['Method', 'What to do (GET, POST…)', 'Dropdown next to the URL'],
        ['URL', 'Which endpoint', 'The URL bar'],
        ['Auth', 'Your access token', 'Auth tab'],
        ['Body', 'The data you send', 'Body tab: JSON or Form'],
      ]} />
      <p>Press <em>Send</em>. The response appears on the right: status code, time, and body.</p>
      <Callout type="tip">
        Save your requests in a collection so you can run them again later.
      </Callout>

      <H2>Selecting HTTP methods</H2>
      <p>Choose the method that matches the endpoint. A wrong method gives a 405 error.</p>
      <Table head={['Endpoint', 'Method']} rows={[
        [<code>/api/products/create/</code>, <Method m="POST" />],
        [<><code>/api/products/</code>, <code>/api/products/{'{id}'}/</code></>, <Method m="GET" />],
        [<code>/api/products/{'{id}'}/update/</code>, <><Method m="PUT" /> or <Method m="PATCH" /></>],
        [<code>/api/products/{'{id}'}/delete/</code>, <Method m="DELETE" />],
      ]} />

      <H2>Setting Bearer authentication</H2>
      <p>Product endpoints need an access token. To get one:</p>
      <Steps>
        <li><strong>Get a CSRF token</strong>Send <code>GET /api/csrf/</code> and copy the <code>csrfToken</code> value. Thunder Client keeps the cookie it receives.</li>
        <li><strong>Log in</strong>Send <code>POST /api/login/</code> with a JSON body (below) and a header <code>X-CSRFToken</code> set to the value from step 1. Copy the <code>access</code> value from the response (without quotes).</li>
        <li><strong>Auth tab → Bearer</strong>In each product request, choose <em>Bearer</em> and paste the token. Thunder Client adds <code>Authorization: Bearer &lt;token&gt;</code> for you.</li>
      </Steps>
      <Callout type="warning">Paste only the token. Don’t type the word “Bearer” yourself.</Callout>
      <p>The access token expires after 10 minutes. When you get “Token is expired”, log in again and paste the new token.</p>

      <H2>Sending JSON</H2>
      <p>For the login request: <em>Body</em> → <em>JSON</em>.</p>
      <Code lang="json" file="Body → JSON · POST /api/login/">{`
{
  "username": "atlas_dev",
  "password": "StrongPass#2026"
}
`}</Code>
      <p>Use double quotes, and no comma after the last item.</p>

      <H2>Uploading files</H2>
      <p>
        For creating and updating products: <em>Body</em> → <em>Form</em>. Add text fields, turn on <em>Files</em>, and add
        <code> image</code> as a file. Full walkthrough: <L to="image-upload/thunder-client-upload">Uploading images</L>.
      </p>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        ['“Connection refused”', 'The Django server isn’t running.', <>Run <code>python manage.py runserver</code>.</>],
        ['HTML 404 page', 'Typo in the URL, or missing trailing slash.', 'Every URL ends with /.'],
        ['403 “CSRF Failed” when logging in', <>The <code>X-CSRFToken</code> header is missing or wrong.</>, <>Send <code>GET /api/csrf/</code> again and use its token.</>],
        ['401 on a product endpoint', 'No token, or an expired one.', 'Log in again and paste the new token.'],
        ['415 on create/update', 'Body is set to JSON.', 'Use Body → Form.'],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function TestingTheApi() {
  return (
    <>
      <p>
        Run these requests in order on a fresh database. Many of them are wrong <em>on purpose</em>: getting the expected error
        means the test passed.
      </p>

      <H2>Before you start</H2>
      <Steps>
        <li><strong>Create a user</strong>Run <code>python manage.py createsuperuser</code>, or send <code>POST /api/register/</code> with a JSON body containing <code>username</code>, <code>email</code> and <code>password</code>.</li>
        <li><strong>Get an access token</strong>Follow <L to="testing/thunder-client-setup" s="setting-bearer-authentication">Setting Bearer authentication</L>.</li>
      </Steps>

      <H2>Testing CRUD endpoints</H2>
      <p>Use Auth → Bearer with your access token for all of these.</p>
      <Table head={['#', 'Request', 'What to send', 'Expect']} rows={[
        ['1', <><Method m="GET" /> <code>/api/products/</code></>, '—', <><Status code={200} /> empty list</>],
        ['2', <><Method m="POST" /> <code>/api/products/create/</code></>, 'Form: name, description, price, image', <><Status code={201} /> note the id</>],
        ['3', <><Method m="POST" /> <code>/api/products/create/</code></>, 'JSON instead of Form', <Status code={415} />],
        ['4', <><Method m="POST" /> <code>/api/products/create/</code></>, 'Form with a .gif image', <><Status code={400} /> Only JPG, JPEG and PNG…</>],
        ['5', <><Method m="GET" /> <code>/api/products/1/</code></>, '—', <Status code={200} />],
        ['6', <><Method m="GET" /> <code>/api/products/999/</code></>, '—', <Status code={404} />],
        ['7', <><Method m="PUT" /> <code>/api/products/1/update/</code></>, 'Form without image', <><Status code={400} /> No file was submitted.</>],
        ['8', <><Method m="PUT" /> <code>/api/products/1/update/</code></>, 'Form: all four fields', <Status code={200} />],
        ['9', <><Method m="PATCH" /> <code>/api/products/1/update/</code></>, 'Form: price only', <><Status code={200} /> only price changed</>],
        ['10', <><Method m="DELETE" /> <code>/api/products/1/delete/</code></>, '—', <Status code={200} />],
        ['11', <><Method m="DELETE" /> <code>/api/products/1/delete/</code></>, 'Same again', <Status code={404} />],
      ]} />
      <p>If your product got a different id in step 2, use that id instead of 1.</p>

      <H2>Testing unauthorized requests</H2>
      <p>Send <code>GET /api/products/</code> with broken authentication. Every one should be refused:</p>
      <Table head={['#', 'What to change', 'Expect']} rows={[
        ['12', 'Auth set to “No Auth”', <><Status code={401} /> credentials were not provided</>],
        ['13', 'Change one letter of the token', <><Status code={401} /> Token is invalid</>],
        ['14', 'Wait 10+ minutes', <><Status code={401} /> Token is expired</>],
      ]} />

      <H2>Understanding HTTP responses</H2>
      <Steps>
        <li><strong>Status code first</strong>2xx = success. 4xx = fix your request. 5xx = check the runserver terminal.</li>
        <li><strong>Then the body</strong>On success, read <code>data</code>. On error, read the field names or <code>detail</code>.</li>
      </Steps>
      <H3>Automated tests</H3>
      <Callout type="future" title="Automated tests">
        Manual testing finds problems; automated tests stop them coming back. See <L to="best-practices/improvements" s="testing">Testing</L>.
      </Callout>
    </>
  );
}

export default [
  { slug: 'testing/thunder-client-setup', group: GROUP, title: 'Thunder Client Setup', nav: '9a. Thunder Client setup', Body: Setup,
    lede: 'Install Thunder Client and learn to build requests: methods, access tokens, JSON and file uploads.' },
  { slug: 'testing/testing-the-api', group: GROUP, title: 'Testing the API', nav: '9b. Testing the CRUD API', Body: TestingTheApi,
    lede: 'A step-by-step test plan for every product endpoint, with the result you should see.' },
];
