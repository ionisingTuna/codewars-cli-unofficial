# Codewars CLI

Simple CLI to work with Codewars problems.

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
- `edit` opens solution in your editor
- `test`/`submit` open kata in browser (API doesn't support these)