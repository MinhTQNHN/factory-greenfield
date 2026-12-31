# AGENTS.md

Web app (React 19, Vite, Tailwind CSS 4) and API (Node 24, Hono) in one package.

| Path | What |
|---|---|
| `src/screens/<name>/` | One folder per screen |
| `src/components/ui/` | Controls (shadcn/ui, owned by this repo) |
| `src/components/message.tsx` | What a screen says when it has nothing to show |
| `src/tokens.css` | Every colour, font and radius; explained in `DESIGN.md` |
| `src/lib/api.ts` | The only place that calls `fetch` |
| `server/app.ts` | API routes, testable without a port |
| `shared/` | Types and rules used by both sides |

## Commands

```bash
pnpm dev        # API on :3000, web on :5173
pnpm check      # typecheck, tests, build: run before every commit
pnpm start      # serves the API and the built web app on $PORT (3000)
```

## Conventions

- Files under about 200 lines, named in kebab-case. Imports of server and shared files end in `.ts`: Node runs them as they are.
- A rule about input lives in `shared/`, so the form and the API say the same.
- API errors are `{ "error": "<a sentence for the person>" }` with the right status.
- A screen handles loading, empty, error and denied. Read an existing one before writing a new one. The sample that came
  with the template goes away with the first real screen.
- No colour, font or radius outside `src/tokens.css`. `DESIGN.md` and `src/tokens.css` always say the same.
