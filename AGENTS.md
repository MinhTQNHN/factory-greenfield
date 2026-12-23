# New project

An empty React page and a Node API in one package. Nothing is decided yet beyond the tools.

- `server/app.ts`: HTTP. Rules go in files of their own, as pure functions with a test beside them.
- `web/`: React 19, plain CSS with the variables in `web/style.css`.
- `e2e/`: Playwright, against the built app.

## Rules
- Every input has a label.
- Node runs the TypeScript files as they are: import with the `.ts` ending, no enums or parameter properties.

## Checks
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. CI also runs `npm run e2e`.
