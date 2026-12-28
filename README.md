# SoloCooking Frontend

React SPA for the SoloCooking recipe app. Talks to the Spring Boot backend
(`../solocooking`) through a generated OpenAPI client.

## Stack

React 19, Vite 8, TypeScript, TanStack Query v5, TanStack Router v1,
Tailwind CSS v4, shadcn/ui, axios, i18next, Vitest + React Testing Library +
MSW. The interface is in English and Polish. The architecture and the project's decisions are in [AGENTS.md](AGENTS.md).

## Requirements

- Node 26 (see `.nvmrc`; `nvm use` picks it up)
- Backend running on `http://localhost:8080` — only for live data and
  `npm run spec:update`; dev server, tests and build work without it

## Getting started

```bash
npm ci
npm run dev        # http://localhost:5173, /api proxied to :8080
npm run dev:demo   # http://localhost:5174, made-up data, no backend needed
```

## Scripts

| Script                 | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | dev server with HMR, `/api` proxy to the backend          |
| `npm run dev:demo`     | dev server with made-up data instead of the backend       |
| `npm run build`        | typecheck (`tsc -b`) + production build to `dist/`        |
| `npm test`             | Vitest run (MSW mocks HTTP — no backend needed)           |
| `npm run test:watch`   | Vitest in watch mode                                      |
| `npm run e2e`          | Playwright clicks through a build of the demo in Edge     |
| `npm run lint`         | ESLint (includes license header check)                    |
| `npm run format`       | Prettier write                                            |
| `npm run format:check` | Prettier check (CI)                                       |
| `npm run spec:update`  | refresh `openapi.json` from the live backend              |
| `npm run generate`     | generate the API client from the committed `openapi.json` |

## API codegen

The OpenAPI spec snapshot (`openapi.json`) is committed. `npm run generate`
(Kubb) writes the typed client, the test data and the MSW handlers to
`src/shared/lib/api/__generated__`. The address, the timeout and the error
handling are set in `src/shared/lib/api/client.ts`. Refresh the snapshot with
`npm run spec:update` whenever the backend contract changes.

## Testing

Vitest + React Testing Library, HTTP mocked at the network level with MSW
(`src/test/msw`). Unmocked requests fail loudly.

Playwright (`e2e/`) clicks through the demo on a desktop and a phone screen. It
uses the installed Microsoft Edge, so there is no browser to download. A test
also fails on any error or warning in the browser console.
