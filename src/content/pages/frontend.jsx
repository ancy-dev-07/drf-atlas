import { Callout, Code, H2, H3, L, Method, Mistakes, Status, Steps, Table } from '../../components/docs.jsx';
import { AUTH } from '../../lib/source.js';

const GROUP = 'Building the Frontend';
const API = 'frontend/src/services/api.js';

/* ------------------------------------------------------------------ */
function ProjectSetup() {
  return (
    <>
      <H2>What is Vite?</H2>
      <p>
        <strong>Vite</strong> is a tool that creates and runs a React project. During development it starts a local server and
        updates the browser as soon as you save a file. For a real website, <code>npm run build</code> turns the code into small,
        fast files.
      </p>
      <p>We use it because one command gives us a working React project, with no configuration to write first.</p>

      <H2>Step 1: Create the project</H2>
      <p>You need <strong>Node.js</strong>, which includes <strong>npm</strong> (the tool that installs JavaScript packages). Check both are installed:</p>
      <Code lang="bash" file="Terminal">{`
node -v
npm -v
`}</Code>
      <p>In the project’s root folder (the one that contains <code>backend/</code>), run:</p>
      <Code lang="bash" file="Terminal · project root">{`
npm create vite@latest frontend
`}</Code>
      <p>The tool asks some questions. Choose:</p>
      <Table head={['Question', 'Answer']} rows={[
        ['Select a framework', <strong>React</strong>],
        ['Select a variant', <strong>JavaScript</strong>],
      ]} />
      <p>
        We choose JavaScript, not TypeScript, to keep the code simple. If it asks whether to install and start now, you can answer
        no and run the commands in Step 2 yourself. To skip the questions, use <code>npm create vite@latest frontend -- --template react</code>
        (<code>react</code> is the React + JavaScript template).
      </p>

      <H2>Step 2: Run the development server</H2>
      <Code lang="bash" file="Terminal">{`
cd frontend
npm install
npm run dev
`}</Code>
      <ul>
        <li><code>npm install</code> downloads the packages listed in <code>package.json</code> into <code>node_modules/</code>.</li>
        <li><code>npm run dev</code> starts Vite. Open <code>http://localhost:5173</code> to see the demo page. Press <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop it.</li>
      </ul>
      <p>The commands come from the <code>scripts</code> in <code>package.json</code>:</p>
      <Code lang="javascript" file="frontend/package.json" code={AUTH.packageScripts} />
      <Table head={['Command', 'What it does']} rows={[
        [<code>npm run dev</code>, 'Starts the development server.'],
        [<code>npm run build</code>, <>Builds the final files into <code>dist/</code>.</>],
        [<code>npm run lint</code>, 'Checks the code for common mistakes with ESLint.'],
        [<code>npm run preview</code>, <>Serves the built <code>dist/</code> folder to check it.</>],
      ]} />

      <H2>Step 3: The default project structure</H2>
      <p>Vite creates these files:</p>
      <Table head={['File or folder', 'What it is']} rows={[
        [<code>index.html</code>, 'The only HTML page. React draws the whole app inside it.'],
        [<code>package.json</code>, 'The project’s name, scripts and packages.'],
        [<code>package-lock.json</code>, <>The exact package versions, written by <code>npm install</code>.</>],
        [<code>vite.config.js</code>, 'Vite’s settings.'],
        [<code>eslint.config.js</code>, <>Rules for <code>npm run lint</code>.</>],
        [<><code>README.md</code>, <code>.gitignore</code></>, 'Notes about the template, and files git should ignore (like node_modules/).'],
        [<code>public/</code>, <>Files served as they are. <code>favicon.svg</code> is the browser-tab icon.</>],
        [<code>src/</code>, 'Our code. Everything we write goes here.'],
        [<code>src/main.jsx</code>, 'The entry point: the first JavaScript file that runs.'],
        [<code>src/App.jsx</code>, 'The main component (a demo page at first).'],
        [<><code>src/index.css</code>, <code>src/App.css</code></>, 'Global styles, and styles for App.'],
        [<code>src/assets/</code>, 'Images used by the demo page.'],
        [<code>node_modules/</code>, 'Installed packages. Never edit it.'],
      ]} />
      <p><code>index.html</code> has an empty <code>&lt;div id="root"&gt;</code> and loads <code>src/main.jsx</code>. React fills that div with our app:</p>
      <Code lang="html" file="frontend/index.html" code={AUTH.indexHtml} mark={['id="root"', 'main.jsx']} />

      <H2>Step 4: Install the dependencies</H2>
      <p>The template already includes React. We add two packages:</p>
      <Code lang="bash" file="Terminal · frontend/">{`
npm install axios react-router-dom
`}</Code>
      <Code lang="javascript" file="frontend/package.json" code={AUTH.packageDeps} />
      <Table head={['Package', 'Why we use it']} rows={[
        [<code>react</code>, 'Builds the user interface from components.'],
        [<code>react-dom</code>, 'Draws React components in the browser page.'],
        [<code>axios</code>, 'Sends HTTP requests to the Django API. It lets us add headers to every request in one place (interceptors).'],
        [<code>react-router-dom</code>, 'Shows a different page for each address (/login, /register…) without reloading the browser.'],
      ]} />
      <p>The <code>devDependencies</code> come from the template and are only used while developing:</p>
      <Code lang="javascript" file="frontend/package.json" code={AUTH.packageDevDeps} />
      <ul>
        <li><code>vite</code> and <code>@vitejs/plugin-react</code>: the dev server and React support (JSX, instant updates).</li>
        <li><code>eslint</code>, <code>@eslint/js</code>, <code>eslint-plugin-react-hooks</code>, <code>eslint-plugin-react-refresh</code>, <code>globals</code>: used by <code>npm run lint</code>.</li>
        <li><code>@types/react</code>, <code>@types/react-dom</code>: help the code editor suggest React names.</li>
      </ul>

      <H2>Common mistakes</H2>
      <Mistakes rows={[
        [<code>'npm' is not recognized</code>, 'Node.js isn’t installed, or the terminal was opened before installing it.', 'Install Node.js and open a new terminal.'],
        [<code>Missing script: "dev"</code>, <>The terminal isn’t in <code>frontend/</code>.</>, <><code>cd frontend</code> first.</>],
        [<code>Failed to resolve import "axios"</code>, 'The package wasn’t installed.', <code>npm install axios react-router-dom</code>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function ProjectStructure() {
  return (
    <>
      <H2>Clean up the default files</H2>
      <p>The template shows a demo page. We don’t need the demo, so:</p>
      <ul>
        <li><strong><code>src/App.jsx</code></strong>: delete the demo code. We write our own version in <L to="frontend/routing" s="app-jsx-the-routes">Setting up React Router</L>.</li>
        <li><strong><code>src/App.css</code></strong>: delete the demo styles. We write our own in <L to="frontend/register-login" s="app-css-the-styles">App.css</L>.</li>
        <li><strong><code>src/index.css</code></strong>: we keep it unchanged. It defines the colour variables (<code>--text</code>, <code>--bg</code>, <code>--border</code>, <code>--accent</code>…) and the light and dark themes that <code>App.css</code> uses. It still has a few demo rules (like <code>.counter</code>), which do no harm.</li>
        <li><strong><code>src/assets/</code></strong> and <strong><code>public/icons.svg</code></strong>: our code doesn’t use these demo images. They are still in our project; you can delete them. Keep <code>public/favicon.svg</code>, because <code>index.html</code> uses it.</li>
      </ul>

      <H2>Create our folder structure</H2>
      <p>This is the finished <code>frontend/</code> folder (without the template files we don’t touch):</p>
      <Code lang="text" file="frontend/">{`
frontend/
├── .env                      # the API address
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx              # starts React
    ├── App.jsx               # the routes
    ├── App.css               # our styles
    ├── index.css             # global styles (from the template)
    ├── services/
    │   ├── api.js            # Axios, tokens, interceptors
    │   └── authService.js    # one function per auth endpoint
    ├── context/
    │   └── AuthContext.jsx   # who is logged in
    ├── components/
    │   ├── Navbar.jsx
    │   └── ProtectedRoute.jsx
    └── pages/
        ├── Register.jsx
        └── Login.jsx
`}</Code>

      <H3>Why separate pages, components, services and context?</H3>
      <Table head={['Folder', 'What goes in it', 'Example']} rows={[
        [<code>pages/</code>, 'One component per screen. Each one has its own address.', <><code>Login.jsx</code> for <code>/login</code></>],
        [<code>components/</code>, 'Pieces used by pages or by App, not screens of their own.', <><code>Navbar.jsx</code>, <code>ProtectedRoute.jsx</code></>],
        [<code>services/</code>, 'Code that talks to the API. No JSX.', <><code>api.js</code>, <code>authService.js</code></>],
        [<code>context/</code>, 'State shared by the whole app.', <><code>AuthContext.jsx</code></>],
      ]} />
      <p>
        Each file has one job, so you always know where to look. Pages never call Axios directly: they call the context, which calls
        the services. If the API changes, only the services change.
      </p>

      <H3>Where CSS belongs</H3>
      <p>
        Both CSS files are in <code>src/</code>. <code>index.css</code> is imported in <code>main.jsx</code> and applies to the whole page.
        <code> App.css</code> is imported in <code>App.jsx</code> and holds our styles for the navbar, forms and messages. Vite includes any
        CSS file that a JavaScript file imports.
      </p>

      <H3>Create the folders</H3>
      <p>Inside <code>frontend/</code> (in VS Code’s Explorer, or in a terminal):</p>
      <Code lang="bash" file="Terminal · frontend/">{`
mkdir src/services
mkdir src/context
mkdir src/components
mkdir src/pages
`}</Code>
      <p>Then create each file in this order. Each step explains one file:</p>
      <Table head={['Step', 'File']} rows={[
        [<L to="frontend/environment">Environment variables</L>, <><code>.env</code>, <code>vite.config.js</code></>],
        [<L to="frontend/axios">Axios and API communication</L>, <code>src/services/api.js</code>],
        [<L to="frontend/auth-service">Authentication services</L>, <code>src/services/authService.js</code>],
        [<L to="frontend/auth-context">AuthContext</L>, <code>src/context/AuthContext.jsx</code>],
        [<L to="frontend/routing">React Router and ProtectedRoute</L>, <><code>src/main.jsx</code>, <code>src/App.jsx</code>, <code>src/components/ProtectedRoute.jsx</code></>],
        [<L to="frontend/register-login">Registration and login pages</L>, <><code>src/pages/Register.jsx</code>, <code>src/pages/Login.jsx</code>, <code>src/App.css</code></>],
        [<L to="frontend/refresh-logout">Token refresh and logout</L>, <><code>api.js</code> (refresh part), <code>src/components/Navbar.jsx</code></>],
      ]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Environment() {
  return (
    <>
      <H2>The .env file</H2>
      <p>Create <code>.env</code> in <code>frontend/</code>, next to <code>package.json</code>. It holds the API address, so it is written in one place only:</p>
      <Code lang="bash" file="frontend/.env" code={AUTH.env} />
      <ul>
        <li>Vite only gives our code the variables whose names start with <code>VITE_</code>.</li>
        <li>Code reads it as <code>import.meta.env.VITE_API_BASE_URL</code> (we do this in <code>api.js</code>).</li>
        <li>Vite reads <code>.env</code> when it starts. After changing it, stop and restart <code>npm run dev</code>.</li>
      </ul>
      <Callout type="warning">
        Use <code>localhost</code>, not <code>127.0.0.1</code>, here and in the browser. Django’s CORS and CSRF settings trust
        <code> http://localhost:5173</code>, and the cookies only work when both use <code>localhost</code> (see
        <L to="authentication/settings" s="cors"> CORS</L>).
      </Callout>

      <H2>vite.config.js</H2>
      <p>The template created this file with the React plugin. We added the <code>server</code> block:</p>
      <Code lang="javascript" file="frontend/vite.config.js" code={AUTH.viteConfig} mark={['server', "host: 'localhost'", 'port', 'strictPort']} />
      <ul>
        <li><code>react</code> from <code>@vitejs/plugin-react</code>: lets Vite understand JSX and update components instantly.</li>
        <li><code>defineConfig</code> from <code>vite</code>: wraps the settings so the editor can suggest option names.</li>
        <li><code>host: 'localhost'</code> and <code>port: 5173</code>: the address Django trusts.</li>
        <li><code>strictPort: true</code>: if port 5173 is busy, Vite stops with an error instead of quietly using another port that Django would refuse.</li>
      </ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Axios() {
  return (
    <>
      <p>
        Create <code>src/services/api.js</code>. It is the only file that talks to Django directly. Every request in the app goes
        through the Axios instance created here. This page explains the first parts of the file; the token-refresh part is explained in
        <L to="frontend/refresh-logout"> Token refresh and logout</L>.
      </p>

      <H2>The Axios instance</H2>
      <Code lang="javascript" file={API} code={AUTH.apiInstance} mark={['baseURL', 'withCredentials']} />
      <ul>
        <li><code>import axios from 'axios'</code>: the package installed in <L to="frontend/project-setup" s="step-4-install-the-dependencies">Project setup</L>.</li>
        <li><code>axios.create()</code> makes one configured Axios instance that the whole app uses.</li>
        <li><code>baseURL</code>: every path is added to <code>http://localhost:8000/api/</code>, so code writes just <code>'login/'</code>.</li>
        <li><code>withCredentials: true</code>: the browser sends and accepts cookies on these cross-origin requests. It works together with <code>CORS_ALLOW_CREDENTIALS</code> on the server.</li>
      </ul>

      <H2>Where tokens are kept</H2>
      <Code lang="javascript" file={API} code={AUTH.apiState} />
      <ul>
        <li><code>SERVER_UNREACHABLE_MESSAGE</code>: the message shown when the backend doesn’t answer at all.</li>
        <li><code>accessToken</code> and <code>csrfToken</code> are plain variables inside this module, in memory only. A page reload clears them; nothing is written to <code>localStorage</code> or <code>sessionStorage</code>.</li>
        <li><code>setAccessToken()</code>: the only way other files change the access token.</li>
        <li><code>sessionHandlers</code> / <code>setSessionHandlers()</code>: <code>AuthContext</code> registers two functions here, so this non-React file can tell React when a background refresh succeeds or fails.</li>
      </ul>
      <Table head={['What', 'Where it is kept']} rows={[
        ['Access token', <><code>accessToken</code> variable in <code>api.js</code> (memory)</>],
        ['Refresh token', 'HttpOnly cookie set by Django; JavaScript cannot read it'],
        ['CSRF token', <><code>csrfToken</code> variable in <code>api.js</code>, and the <code>csrftoken</code> cookie</>],
        ['User (id, username, email)', <><code>user</code> state in <code>AuthContext</code></>],
      ]} />

      <H2>Getting the CSRF token</H2>
      <Code lang="javascript" file={API} code={AUTH.apiCsrf} />
      <ul>
        <li><code>fetchCsrfToken()</code> calls <code>GET /api/csrf/</code> and saves <code>csrfToken</code> from the response. The browser saves the cookie.</li>
        <li><code>isCsrfFailure()</code> recognises Django’s CSRF error: status 403 with a <code>detail</code> starting with “CSRF Failed”.</li>
        <li><code>skipAuthRefresh: true</code> is our own option on the request. The response interceptor reads it (see <L to="frontend/refresh-logout">Token refresh and logout</L>).</li>
      </ul>

      <H2>Request interceptor: adding the headers</H2>
      <Code lang="javascript" file={API} code={AUTH.apiRequestInterceptor} lines />
      <p>An <strong>interceptor</strong> is a function Axios runs on every request before sending it. This one adds:</p>
      <ul>
        <li><code>Authorization: Bearer &lt;accessToken&gt;</code>, if we have an access token. This is how product requests prove who the user is.</li>
        <li><code>X-CSRFToken</code> on POST, PUT, PATCH and DELETE, if we have a CSRF token. Only login, refresh and logout check it; sending it on the others is harmless.</li>
      </ul>

      <H2>Error messages</H2>
      <p>At the end of the file are two helpers that turn API errors into text for the forms:</p>
      <Code lang="javascript" file={API} code={AUTH.apiErrors} />
      <ul>
        <li><code>getErrorMessage()</code>: no response at all means the server is unreachable. Otherwise it returns the backend’s <code>error</code> text (login, refresh) or <code>detail</code> text (DRF and CSRF errors), or a fallback.</li>
        <li><code>getFieldErrors()</code>: for a 400 validation response like <code>{'{"email": ["…"]}'}</code>, it returns <code>{'{ email: "…" }'}</code> so each form field can show its own message.</li>
        <li><code>export default api</code>: other files import the instance with <code>import api from './api'</code>.</li>
      </ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
function AuthServiceStep() {
  return (
    <>
      <H2>authService.js</H2>
      <p>
        Create <code>src/services/authService.js</code>. It has one function per authentication endpoint, so components never call
        Axios directly. The endpoints themselves are explained in <L to="authentication/urls">Authentication URLs</L>.
      </p>
      <Code lang="javascript" file="frontend/src/services/authService.js" code={AUTH.authService} lines />
      <ul>
        <li>It imports the <code>api</code> instance and three helpers from <code>api.js</code>.</li>
        <li><code>async</code> / <code>await</code>: wait for the response before continuing. Each function returns <code>response.data</code>, the JSON body.</li>
      </ul>
      <Table head={['Function', 'Request', 'What it does with the response']} rows={[
        [<code>initializeCSRF()</code>, <><Method m="GET" /> <code>csrf/</code></>, 'Saves the CSRF token (in api.js).'],
        [<code>registerUser()</code>, <><Method m="POST" /> <code>register/</code></>, 'Returns the data. No tokens.'],
        [<code>loginUser()</code>, <><Method m="POST" /> <code>login/</code></>, <>Saves <code>access</code> with <code>setAccessToken()</code>.</>],
        [<code>refreshAccessToken()</code>, <><Method m="POST" /> <code>token/refresh/</code></>, <>Uses the shared <code>refreshSession()</code>.</>],
        [<code>logoutUser()</code>, <><Method m="POST" /> <code>logout/</code></>, 'Clears the access token only after the server confirms.'],
      ]} />
      <p>
        All of them pass <code>skipAuthRefresh: true</code>: a 401 from login means a wrong password, not an expired session, so the
        interceptor must not try a refresh.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function AuthContextStep() {
  return (
    <>
      <p>
        Create <code>src/context/AuthContext.jsx</code>. A <strong>context</strong> shares values with all components without passing
        props through every level. This one tells every component who is logged in, and gives them <code>login</code>,
        <code> register</code> and <code>logout</code>.
      </p>

      <H2>Imports and the context</H2>
      <Code lang="jsx" file="frontend/src/context/AuthContext.jsx" code={AUTH.authContextImports} />
      <ul>
        <li><code>createContext</code>: creates the context.</li>
        <li><code>useState</code>, <code>useEffect</code>, <code>useRef</code>: React hooks, explained below where they are used.</li>
        <li><code>SERVER_UNREACHABLE_MESSAGE</code>, <code>setSessionHandlers</code>: from <code>api.js</code>.</li>
        <li>The five functions from <code>authService.js</code>.</li>
        <li><code>createContext(null)</code> creates <code>AuthContext</code>. Components read it with <code>useContext(AuthContext)</code>.</li>
      </ul>

      <H2>State</H2>
      <Code lang="jsx" file="frontend/src/context/AuthContext.jsx" code={AUTH.authContextState} />
      <ul>
        <li><code>useState</code> stores a value and re-renders the components using it when it changes.</li>
        <li><code>user</code>: the logged-in user, or <code>null</code>. The token itself is not kept here; it stays in <code>api.js</code>.</li>
        <li><code>isLoading</code>: <code>true</code> until the app knows whether the user is logged in.</li>
        <li><code>initError</code>: set when the backend can’t be reached at startup.</li>
        <li><code>notice</code>: a message for the login page, like “You have been logged out.”</li>
        <li><code>useRef</code> stores a value that survives re-renders without causing one. <code>hasStartedRestore</code> makes sure the session is restored only once, even when React’s StrictMode runs the effect twice in development.</li>
      </ul>

      <H2>Effects: connecting api.js and restoring the session</H2>
      <Code lang="jsx" file="frontend/src/context/AuthContext.jsx" code={AUTH.authContextEffects} lines />
      <p><code>useEffect(…, [])</code> runs code once, after the component first appears.</p>
      <ul>
        <li><strong>First effect</strong>: registers the session handlers in <code>api.js</code>. After a background refresh, <code>onRefreshed</code> updates <code>user</code>. If refreshing fails, <code>onExpired</code> clears <code>user</code> and sets the “session has expired” notice.</li>
        <li><strong>Second effect</strong>: <code>restoreSession()</code> runs on startup and on every page reload. It gets a CSRF token, then calls the refresh endpoint. The browser sends the refresh cookie, so if the user logged in earlier (within 1 day), they get a new access token and stay logged in. If <code>/csrf/</code> fails, the backend is down and <code>initError</code> is set. If refresh fails, the user simply starts logged out. Either way, <code>isLoading</code> becomes <code>false</code>.</li>
      </ul>

      <H2>login, register and logout</H2>
      <Code lang="jsx" file="frontend/src/context/AuthContext.jsx" code={AUTH.authContextActions} lines />
      <ul>
        <li><code>login()</code>: gets a fresh CSRF token (login checks it), calls <code>loginUser()</code> (which saves the access token), stores the user, and clears old messages.</li>
        <li><code>register()</code>: calls <code>registerUser()</code> and sets the notice “Account created. Please log in.” It does not log in.</li>
        <li><code>logout()</code>: calls <code>logoutUser()</code>. Only if it succeeds does it clear <code>user</code> and set the logged-out notice. If it throws, nothing changes and the error goes to the Navbar.</li>
      </ul>

      <H2>What the context provides</H2>
      <Code lang="jsx" file="frontend/src/context/AuthContext.jsx" code={AUTH.authContextValue} />
      <p><code>isAuthenticated</code> is <code>true</code> whenever there is a user. <code>AuthContext.Provider</code> gives <code>value</code> to every component inside it.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Routing() {
  return (
    <>
      <H2>main.jsx</H2>
      <p>The template created <code>src/main.jsx</code>. We add the router and our <code>AuthProvider</code> around <code>App</code>:</p>
      <Code lang="jsx" file="frontend/src/main.jsx" code={AUTH.main} mark={['BrowserRouter', 'AuthProvider']} />
      <ul>
        <li><code>StrictMode</code> (from <code>react</code>): in development, runs extra checks, including running effects twice to find bugs.</li>
        <li><code>createRoot</code> (from <code>react-dom/client</code>): connects React to <code>&lt;div id="root"&gt;</code> in <code>index.html</code>; <code>render()</code> draws the app inside it.</li>
        <li><code>'./index.css'</code>: the global styles.</li>
        <li><code>App</code>: our main component.</li>
        <li><code>BrowserRouter</code> (from <code>react-router-dom</code>): turns on page routing using the browser’s address bar. Everything inside it can use routes and links.</li>
        <li><code>AuthProvider</code>: wraps the whole app, so every component can read the login state.</li>
      </ul>

      <H2>App.jsx: the routes</H2>
      <p>Replace the demo in <code>src/App.jsx</code> with our routes:</p>
      <Code lang="jsx" file="frontend/src/App.jsx" code={AUTH.app} lines />
      <Callout type="note">
        <code>App.jsx</code> imports <code>Navbar</code>, <code>ProtectedRoute</code>, <code>Login</code> and <code>Register</code>, which are
        created in the next steps. Vite shows an import error until those files exist.
      </Callout>
      <ul>
        <li><code>Routes</code>, <code>Route</code>, <code>Navigate</code> (from <code>react-router-dom</code>): <code>Routes</code> picks the first <code>Route</code> whose <code>path</code> matches the address and shows its <code>element</code>; <code>Navigate</code> redirects.</li>
        <li><code>'./App.css'</code>: our styles.</li>
        <li><code>/</code> redirects to <code>/login</code>.</li>
        <li><code>/login</code> and <code>/register</code> are public.</li>
        <li><code>/dashboard</code>, <code>/products</code>, <code>/products/add</code> and <code>/products/edit/:id</code> are wrapped in <code>ProtectedRoute</code>. For now they show placeholder headings.</li>
        <li><code>*</code> matches any other address and shows a 404 heading.</li>
        <li><code>Navbar</code> is outside <code>Routes</code>, so it appears on every page.</li>
      </ul>

      <H2>ProtectedRoute.jsx</H2>
      <p>Create <code>src/components/ProtectedRoute.jsx</code>. It wraps any page that needs login:</p>
      <Code lang="jsx" file="frontend/src/components/ProtectedRoute.jsx" code={AUTH.protectedRoute} lines />
      <ul>
        <li><code>useContext(AuthContext)</code> reads <code>isAuthenticated</code> and <code>isLoading</code>.</li>
        <li>While loading, it shows “Checking your session…”. Redirecting now would send logged-in users to the login page on every reload.</li>
        <li>Not logged in: <code>&lt;Navigate to="/login" replace /&gt;</code> redirects. <code>replace</code> means the Back button won’t return to the protected page.</li>
        <li>Logged in: it shows <code>children</code>, the page it wraps.</li>
      </ul>
      <Callout type="note">ProtectedRoute only hides pages in the browser. The real protection is on the server: product endpoints refuse requests without a valid access token.</Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
function RegisterLogin() {
  return (
    <>
      <p>Each page reads what it needs from <code>AuthContext</code> with <code>useContext</code>, and calls its functions. None of them call Axios directly.</p>

      <H2>Register.jsx</H2>
      <p>Create <code>src/pages/Register.jsx</code>:</p>
      <Code lang="jsx" file="frontend/src/pages/Register.jsx" code={AUTH.registerLogic} lines />
      <ul>
        <li><strong>Imports</strong>: <code>useContext</code> and <code>useState</code> from React; <code>Link</code> (a link that changes page without reloading), <code>Navigate</code> and <code>useNavigate</code> (change page from code) from <code>react-router-dom</code>; the context; and the two error helpers from <code>api.js</code>.</li>
        <li><strong>State</strong>: <code>form</code> holds the four inputs; <code>fieldErrors</code> holds one message per field; <code>error</code> holds a general message; <code>isSubmitting</code> disables the form while waiting.</li>
        <li><strong>Early returns</strong>: while the session is loading, show a status message; if already logged in, go to <code>/dashboard</code>.</li>
        <li><strong><code>handleChange</code></strong>: updates the field being typed in, and clears its error.</li>
        <li><strong><code>validate</code></strong>: quick browser checks: required fields, and both passwords equal. <code>confirmPassword</code> is only checked here; it is not sent to the API.</li>
        <li><strong><code>handleSubmit</code></strong>: <code>event.preventDefault()</code> stops the browser reloading the page. If the checks pass, it calls <code>register()</code> and goes to <code>/login</code>. On error, field errors from the backend go under each field (<code>getFieldErrors</code>); anything else is shown at the top (<code>getErrorMessage</code>).</li>
      </ul>
      <Code lang="jsx" file="frontend/src/pages/Register.jsx" code={AUTH.registerField} />
      <p><code>renderField()</code> draws one label, input and error message, so the four fields don’t repeat the same code. <code>aria-invalid</code> and <code>aria-describedby</code> tell screen readers about the error.</p>

      <H2>Login.jsx</H2>
      <p>Create <code>src/pages/Login.jsx</code>:</p>
      <Code lang="jsx" file="frontend/src/pages/Login.jsx" code={AUTH.loginLogic} lines />
      <ul>
        <li>The imports and the loading / already-logged-in checks work like <code>Register.jsx</code>.</li>
        <li><code>handleSubmit</code> checks that both fields are filled, calls <code>login()</code> from the context, then goes to <code>/dashboard</code> with <code>replace: true</code>.</li>
        <li>On failure, <code>getErrorMessage</code> shows the backend’s message, for example “Invalid username or password”, or the throttle message after too many attempts.</li>
      </ul>
      <Code lang="jsx" file="frontend/src/pages/Login.jsx" code={AUTH.loginAlerts} />
      <p>Above the form, the page shows the context’s <code>notice</code> (account created, logged out, session expired), the startup <code>initError</code>, or the login <code>error</code>.</p>

      <H2>App.css: the styles</H2>
      <p>Replace the demo styles in <code>src/App.css</code> with the styles for the navbar, buttons, forms and messages. The colours come from the variables in <code>index.css</code>, so light and dark mode both work.</p>
      <Code lang="css" file="frontend/src/App.css" code={AUTH.appCss} />
      <p>The class names match the JSX: for example <code>auth-card</code> is the login and register form, <code>field-error</code> the message under a field, and <code>alert-success</code> the notice.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function RefreshLogout() {
  return (
    <>
      <p>
        The access token lasts 10 minutes. This step completes <code>api.js</code> so an expired token is renewed automatically, and adds the
        logout button.
      </p>

      <H2>Refreshing the access token</H2>
      <p>In <code>api.js</code>, between the request interceptor and the error helpers:</p>
      <Code lang="javascript" file={API} code={AUTH.apiRefresh} lines />
      <ul>
        <li><code>requestNewAccessToken()</code> sends <code>POST token/refresh/</code> with no body; the browser adds the refresh cookie. If the answer is <code>refresh_token_invalid</code>, another browser tab may have just used the same token, so it waits 1 second (<code>wait()</code>) and tries once more with the cookie the browser now has.</li>
        <li><code>refreshSession()</code> makes sure only one refresh request runs at a time. The first caller creates <code>refreshPromise</code>; anyone calling during that time gets the same promise. This matters because each refresh token works only once.</li>
        <li>On success it saves the new access token with <code>setAccessToken()</code> and returns <code>{'{ access, user }'}</code>. <code>.finally()</code> clears <code>refreshPromise</code> for next time.</li>
      </ul>

      <H2>Response interceptor: recovering from errors</H2>
      <Code lang="javascript" file={API} code={AUTH.apiResponseInterceptor} lines />
      <p>This runs on every response. Successful responses pass through unchanged. For errors:</p>
      <Steps>
        <li><strong>CSRF failure</strong>Get a new CSRF token and send the same request again, once (<code>_csrfRetry</code> stops a loop).</li>
        <li><strong>401 on a normal request</strong>Call <code>refreshSession()</code>, tell React the new user (<code>onRefreshed</code>), and resend the request. The request interceptor adds the new token.</li>
        <li><strong>Not retried</strong>Requests marked <code>skipAuthRefresh</code> (the auth endpoints), and requests already retried once (<code>_retry</code>).</li>
        <li><strong>Refresh failed</strong>The session is over: clear the access token and call <code>onExpired()</code>, which logs the user out in React.</li>
      </Steps>
      <p>
        After a page reload the access token is gone from memory. The <L to="frontend/auth-context" s="effects-connecting-api-js-and-restoring-the-session">restoreSession effect</L> in
        <code> AuthContext</code> uses the same <code>refreshSession()</code> to get a new one.
      </p>

      <H2>Navbar.jsx and logout</H2>
      <p>Create <code>src/components/Navbar.jsx</code>:</p>
      <Code lang="jsx" file="frontend/src/components/Navbar.jsx" code={AUTH.navbar} lines />
      <ul>
        <li><strong>Imports</strong>: <code>useContext</code>, <code>useState</code>; <code>Link</code> and <code>useNavigate</code>; the context; <code>getErrorMessage</code>.</li>
        <li>It reads <code>user</code>, <code>isAuthenticated</code>, <code>isLoading</code> and <code>logout</code> from the context.</li>
        <li>Logged in: links to Dashboard and Products, “Signed in as <em>username</em>”, and a Log out button. Logged out: links to Log in and Register. Nothing is shown while loading.</li>
        <li><code>handleLogout</code> calls <code>logout()</code>. On success it goes to <code>/login</code>, where the “You have been logged out.” notice appears. On failure it shows “Could not log out: … You are still logged in.”, because the refresh cookie is still valid.</li>
      </ul>
      <p>What happens on the server during refresh and logout: <L to="authentication/login-refresh-logout">Login, Refresh and Logout</L>. The whole journey: <L to="authentication/complete-flow">The Complete Flow</L>.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Products() {
  return (
    <>
      <Callout type="note" title="Not built yet">
        The product screens are not implemented in the frontend yet. This page describes exactly what exists today.
      </Callout>

      <H2>Connecting to the CRUD endpoints</H2>
      <p>What is already in place:</p>
      <ul>
        <li>The <code>api</code> instance in <code>api.js</code> adds <code>Authorization: Bearer &lt;access&gt;</code> to every request and refreshes an expired token, so product requests will be authenticated automatically.</li>
        <li>The backend endpoints the screens will call are documented in <L to="crud/create">Product CRUD</L> and the <L to="api/overview">API Reference</L>.</li>
      </ul>
      <p>No frontend code calls the product endpoints yet: there is no product service file.</p>

      <H2>The product interface</H2>
      <Table head={['Route', 'Shows today']} rows={[
        [<code>/dashboard</code>, '“Dashboard Page” heading'],
        [<code>/products</code>, '“Products Page” heading'],
        [<code>/products/add</code>, '“Add Product Page” heading'],
        [<code>/products/edit/:id</code>, '“Edit Product Page” heading'],
      ]} />
      <p>All four routes are already protected by <code>ProtectedRoute</code> (see <L to="frontend/routing" s="app-jsx-the-routes">App.jsx</L>).</p>
      <p>
        <code>src/pages/Dashboard.jsx</code>, <code>Products.jsx</code>, <code>AddProduct.jsx</code> and <code>EditProduct.jsx</code> exist,
        but <code>App.jsx</code> does not use them. They import <code>react-native</code>, which is not installed in this project, so
        they would fail to load if imported. Treat them as empty placeholders to be rewritten.
      </p>
    </>
  );
}

export default [
  { slug: 'frontend/project-setup', group: GROUP, title: 'React + Vite Project Setup', nav: '1. Project setup', Body: ProjectSetup,
    lede: 'Create the React project with Vite, run it, understand the files it creates, and install our packages.' },
  { slug: 'frontend/project-structure', group: GROUP, title: 'Cleaning Up and Folder Structure', nav: '2. Clean-up & folders', Body: ProjectStructure,
    lede: 'Remove the demo code, and create the folders our app uses.' },
  { slug: 'frontend/environment', group: GROUP, title: 'Environment Variables', nav: '3. Environment variables', Body: Environment,
    lede: 'Store the API address in .env, and set the dev server address Django trusts.' },
  { slug: 'frontend/axios', group: GROUP, title: 'Axios and API Communication', nav: '4. Axios (api.js)', Body: Axios,
    lede: 'One Axios instance for every request: the base URL, cookies, token storage, headers and error messages.' },
  { slug: 'frontend/auth-service', group: GROUP, title: 'Authentication Services', nav: '5. authService.js', Body: AuthServiceStep,
    lede: 'One function for each authentication endpoint.' },
  { slug: 'frontend/auth-context', group: GROUP, title: 'AuthContext', nav: '6. AuthContext', Body: AuthContextStep,
    lede: 'Share who is logged in with every component, and restore the session on reload.' },
  { slug: 'frontend/routing', group: GROUP, title: 'React Router and ProtectedRoute', nav: '7. Router & ProtectedRoute', Body: Routing,
    lede: 'Add the router and the routes, and protect the pages that need login.' },
  { slug: 'frontend/register-login', group: GROUP, title: 'Registration and Login Pages', nav: '8. Register & login pages', Body: RegisterLogin,
    lede: 'The registration and login forms, and their styles.' },
  { slug: 'frontend/refresh-logout', group: GROUP, title: 'Token Refresh and Logout', nav: '9. Token refresh & logout', Body: RefreshLogout,
    lede: 'Renew expired access tokens automatically, and add the logout button.' },
  { slug: 'frontend/products', group: GROUP, title: 'Product Pages', nav: '10. Product pages (not built yet)', Body: Products,
    lede: 'What exists today for connecting the frontend to the product CRUD endpoints.' },
];
