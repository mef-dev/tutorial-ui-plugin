# MEF.DEV UI plugin tutorial

Build a frontend for the [C# backend tutorial](https://github.com/mef-dev/tutorial-backend-plugin). This Angular 22 example uses Native Federation v4 and [Connector 17.6.0](https://www.npmjs.com/package/@natec/mef-dev-platform-connector/v/17.6.0). It demonstrates an installation profile, a platform request, backend calls, server-sent events, a BPMN workflow and versioned assets.

## Install

Use Node.js 24.15 and npm. From the project root, run `npm ci`. The lockfile supplies the Angular CLI.

In **My plugins**, register the UI name `basic-request-demo` in your test namespace. The examples use `sales`. For the backend examples, install the matching `TestPlugin` artifact in the same namespace. If this is a new registration, [build and upload the UI](#build-and-upload-the-ui) first. The local server reads the profile of an installed version.

## Run locally with an ApiKey

1. In **Settings → Credentials → Namespace**, create a short-lived **ApiKey** scoped to the namespace that owns the test installation. Grant only the permissions required by the examples you plan to run.
2. Add `http://localhost:4210` to **Sources**. The scheme, hostname and port must match the browser origin.
3. Copy [local/config.example.json](local/config.example.json) to `local/config.json`. Set `apiUrl` to your trusted HTTPS API origin without a path, change `alias` to your namespace and paste the raw key into `apiKey`. Git ignores this file.
4. Run `npm start` and open [Plugin information](http://localhost:4210/plugin-information).

Check the Network panel for a successful `GET /api/v2/plugins/sales/basic-request-demo/ui-profile`. The [local bootstrap](src/bootstrap.local.ts) attaches the key through the connector interceptor only for `/api/` on the configured API origin. Basic authentication is deprecated. The local server exposes the configuration to its browser clients. Keep the server on localhost, never share the config or request headers and revoke the key after testing.

If preflight fails, check **Sources**. For a 401 or 403 check the caller, expiry and permissions. For a 404 check the alias, registered UI name and installed version. The backend and BPMN examples can require additional permissions even when the profile loads.

## Try the six examples

| Route | What to try |
| --- | --- |
| `plugin-information` | Check the installation alias, profile, API bases and asset path. |
| `request-to-platform` | Select **List workflows** to read definitions from the platform API. |
| `request-to-plugin-api` | Read record 12 from the backend export `restresource`. **Create item** writes a test record. Use a test tenant. |
| `receive-sse` | Connect, send a message and watch for the event. Leaving the tab closes the connection. The demo retains 50 entries and stops after one million characters. |
| `bpmn` | Run a test flow called `simple-flow-example` in the caller's personal library `MyDrafts` with `{ "hello": "World" }`. Set the actual library in [EndpointService](src/app/services/endpoint.service.ts) if it differs. A namespace key may have different access from your signed-in user. |
| `assets-access` | Load an image relative to the selected release's manifest. |

The [API client](src/app/services/platform-api.service.ts) uses the profile's `pluginApiUrl` for the backend and `platformApiUrl` for the platform. Each base must point to a versioned API on the configured origin. The two API versions may differ. Only explicit button clicks create records, send messages or start workflows.

## Build and upload the UI

Stop the development server and run the following commands from the project root. No credentials are needed.

```sh
npm test
npm run verify
```

The verification command runs `npm run build:plugin` and checks the output in `dist/basic-request-demo`. It verifies the two entries, host contract, metadata, versions, chunks, assets and exclusion of the local configuration. To package the build on macOS or Linux, create a fresh ZIP from **inside** the output directory.

```sh
(cd dist/basic-request-demo && test ! -e ../basic-request-demo.zip && zip -qr ../basic-request-demo.zip .)
unzip -l dist/basic-request-demo.zip
```

Check that `remoteEntry.json`, `metadata.json`, `version.json` and the generated scripts are at the archive root. Upload the UI ZIP in **My plugins**, select the version for your test tenant and open `/console/plugins/sales/basic-request-demo/plugin-information`. Test navigation and browser Back. Use a new package version and a fresh ZIP for the next release. Keep any CI publication credentials separate from the local development key.

## How the shell loads this plugin

- [Federation configuration](federation.config.mjs) names the remote after the package and version. The registration uses only the package name.
- [./Routes](src/app/entry.routes.ts) exports child routes. The shell supplies an authenticated HTTP client and installation context. The parent route resolves one profile for its children.
- [./Mount](src/app/mount.ts) negotiates the host contract before loading the [isolated application](src/app/mount-body.ts). It reuses the host profile, honors navigation and aborts, and can refresh a rejected GET once. It does not replay writes.
- Local development uses a separate bootstrap. Production replaces it with an inert entry. The shell chooses the remote entry and owns the session in both hosted modes.
