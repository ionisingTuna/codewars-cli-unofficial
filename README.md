# Codewars CLI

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
