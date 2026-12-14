# Codewars CLI

Simple CLI to work with Codewars problems.

Requires Node.js 18 or later. No dependencies (uses built-in fetch).

## Install
```bash
npm install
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
