# Codewars CLI

https://github.com/user-attachments/assets/59a218ee-eab6-48d2-81ae-c829e02f6309

[Watch the 8 second promo](promo/promo.mp4)

![Fetching a kata with cw view](promo/screenshot-view.png)

![The four cw commands](promo/screenshot-usage.png)

![Editing solution.js and opening the kata to test](promo/screenshot-solution.png)

Simple CLI to work with Codewars problems.

Requires Node.js 18 or later. No runtime dependencies (uses built-in fetch).

## Install
```bash
npm install --omit=dev
npm link
```

## Usage
```bash
# View a kata (use slug from URL)
cw view two-sum

# Edit your solution
cw edit

# Test/submit (opens browser)
cw test
cw submit
```

## How it works
- `view` downloads kata via API and creates `solution.js`
- `edit` opens solution in your editor (`$EDITOR`, falling back to `vi`/`notepad`)
- `test`/`submit` open kata in browser (API doesn't support these)

## Development

End-to-end tests run the CLI against a local mock of the Codewars API
(no network or account needed):

```bash
npm ci
npm run typecheck
npm test
```

The CLI stays in JavaScript. TypeScript checks the JSDoc types without compiling
or changing what Node runs. CI runs the type check and tests on pull requests
and on pushes to `main`. The API base URL can be
overridden with the `CW_API` environment variable, which is how the
tests point the CLI at the mock.

## Architecture

```mermaid
flowchart TD
    A["cw command"] --> B["cli.js: dispatch command"]
    B -->|"view"| C["Fetch kata metadata from Codewars API"]
    C --> D["Write current-kata.json and solution.js"]
    B -->|"edit"| E["Open the local solution in the editor"]
    B -->|"test or submit"| F["Open the kata in the browser"]
```

## Local setup

```mermaid
flowchart TD
    A["Node.js 18 or newer"] --> B["npm install --omit=dev, then npm link"]
    A --> C["npm ci for development"]
    C --> D["npm run typecheck: check JavaScript via JSDoc"]
    C --> E["npm test: local mock API"]
```

## Optional error reporting

The CLI runs without Sentry by default. An operator can explicitly opt in by
setting `CODEWARS_CLI_SENTRY_ENABLED=true` and `CODEWARS_CLI_SENTRY_DSN` to
an HTTPS Sentry project DSN. `CODEWARS_CLI_SENTRY_ENVIRONMENT` can label
the deployment.

A failing command sends a fixed error category only. No arguments, fetched
content, local filenames, request data, user data or raw errors are sent.
Local output and exit behavior are unchanged.
