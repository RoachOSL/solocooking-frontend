# Project notes

SoloCookingFrontend-specific facts and decisions. Keep reusable engineering
and architecture rules in `ai-guidelines/ARCHITECTURE.md`; keep decisions specific to this
repository here.

## Backend contract

- Backend: Spring Boot, servlet path `/api`, local port 8080.
- Endpoints `/recipes` and `/ingredients` are paginated via
  `PageResponse{content, page{number, size, totalElements, totalPages}}`
  (generated `PageResponse*Dto` types).
- Dev CORS: Vite proxy `/api -> http://localhost:8080`. No CORS config on the
  backend. Production: reverse proxy serves the same path layout.

## OpenAPI codegen flow

- Spec snapshot committed as `openapi.json` in this repo:
  - `npm run spec:update` — pulls
    `http://localhost:8080/api/v3/api-docs/soloprogramming` (backend must be
    running; note the `/api` servlet path and the grouped-spec suffix — the
    bare `/v3/api-docs` path serves a different document).
  - Spring returns minified JSON, so run `npm run format` straight after:
    the snapshot is committed Prettier-formatted, which is what keeps contract
    diffs readable.
  - `npm run generate` — Hey API reads the local snapshot; works offline. The
    `zod` plugin in `openapi-ts.config.ts` emits `zod.gen.ts` next to the types;
    form schemas derive their limits from it (see _Recipe form_).
  - Snapshot + generated output are committed, so PR diffs show contract
    changes and CI never needs a running Spring app.
  - Verify with `npx tsc -b`, never `tsc --noEmit`: the root `tsconfig.json` is
    a solution file (`"files": []` + `references`), so without `-b` the
    compiler checks nothing and exits 0. `npm run build` runs `tsc -b` first.
- Features consume the generated TanStack Query options directly; there are
  no hand-written API modules.
- Backend DTO schemas mark response fields as `required` and declare explicit
  `operationId`s (`createRecipe`, `deleteRecipe`, ...), so generated types are
  non-optional and generated names are stable — no defensive guards in the UI
  for fields the contract guarantees. `required` is not the same as non-null,
  though: `RecipeDTO.imageUrl` is always present but nullable, so rendering it
  still needs a guard.

## CI / licensing

- Proprietary `LICENSE` (same text as backend). Every owned `src/**/*.{ts,tsx}`
  file carries a copyright header enforced by ESLint
  (`eslint-plugin-license-header`, rule `license-header/header`, autofixable
  with `eslint --fix`). Generated API output under
  `src/shared/lib/api/__generated__` is excluded. Frontend equivalent of the
  backend's Spotless `licenseHeader`.
- GitHub Actions `.github/workflows/ci.yml`: `code-quality`
  (`format:check` + `lint`) and `tests` (`test:ci`) run in parallel, `build`
  gates on both. `concurrency` cancels superseded runs. No unit/integration
  split — on the frontend the Vitest+RTL+MSW suite is already the integration
  layer (Testing Trophy); a separate job is added only when Playwright e2e
  lands.
- `test:ci` writes `test-results/junit.xml` (gitignored); the `tests` job
  publishes it via `dorny/test-reporter` (`reporter: jest-junit`, Vitest's
  junit output is jest-compatible). Third-party actions are pinned to a full
  commit SHA with a version comment, never a mutable tag.

## Theming

- Two palettes ship long-term: `ember` (cast iron, flame orange) and
  `soloCookingSystem` (navy, neon blue). `ember` has light and dark;
  `soloCookingSystem` is dark only — its neon reads as ordinary blue on white.
  Three looks to keep, not four.
- Palette and theme are therefore paired, not independent: the pot forces dark
  on the way in, and switching to light drops back to `ember`. `PALETTE_MODES`
  in `src/app/theme/palettes.ts` is the single source of that rule — the inline
  script, `App`, and both test files read it rather than restating it.
  Coordination lives in `App`; components stay dumb and never branch on the
  palette.
- `ember` is the product identity; `soloCookingSystem` is a skin. Anything that cannot be
  expressed as a token — illustrations, logo, screenshots, marketing — targets
  `ember` only, so the second palette costs minutes rather than days.
  Red line: the first time a component needs `if (palette === ...)` or a
  per-palette asset, the skin has stopped being free and one palette is cut.
- There is no palette picker. `soloCookingSystem` is reached only by clicking the pot in
  the header, which flashes COOK! across the screen; clicking it again returns
  to `ember`. Theming is not a setting users are asked to manage — the choice
  on offer is light/dark, and that is all.
- Identifiers stay generic on purpose: palette values, token names, component
  and file names carry no game vocabulary, and never name the franchise that
  seeded the idea. The palette is "System", the easter egg is "COOK!", ranks
  are difficulty ranks. Renaming a palette value means touching CSS, the inline
  script and both test files, so the cost of a themed identifier is real.
- User-facing copy is the exception: light RPG flavour is wanted there, and
  "Daily quest", "+50 XP" and "Chef Lv. 3" on the home page are deliberate
  seasoning, not leftovers. Keep it to generic progression vocabulary — level,
  quest, XP, rank, streak — never a name or phrase lifted from a specific
  work.
- The palette lives in `data-palette` on `<html>`, the mode in the `.dark`
  class. All four blocks in `src/index.css` are standalone and declare the full
  token set — none inherits from or overrides another. The earlier layered
  setup (default palette in `:root`/`.dark`, the other in classes on top) let a
  light-mode block outrank a dark-mode one on equal specificity and silently
  shipped a light card shadow in dark mode.
- `src/app/theme/__tests__/palettes.test.ts` compares the token names across the four blocks
  and fails when they diverge. Adding a token means adding it four times; the
  test is what makes that safe instead of a matter of memory.
- `index.html` applies the stored theme and palette in an inline script before
  first paint. Its storage keys and values must stay in sync with
  `src/app/theme/useTheme.ts` and `src/app/theme/palettes.ts`.
- Background embers are part of the palette (`EMBER_PRESETS`), not a user
  setting: fire over cast iron, mana over navy. Users only get an on/off
  toggle; `prefers-reduced-motion` disables them regardless.

## UI work

- New UI or a visual reshape of existing UI starts with the
  `frontend-design` skill, before writing markup. It covers aesthetic
  direction, typography and spacing choices, and keeps output from settling
  into templated defaults — which matters here because the look is the
  product identity, not a wrapper around the API.
- Applies to visual work only. Plumbing changes — codegen refresh, query
  wiring, routing, tests — skip it.
- Skill guidance never outranks this file: the palette rules under _Theming_
  win when the two disagree.

## Grids fill whole rows

- Page size and column counts are one decision, not two. A list page must never
  end a full page on a part-row: `PAGE_SIZE` is divisible by **every** column
  count the grid declares, at every breakpoint. It is not enough for the number
  to work on the developer's monitor — which breakpoint a ragged row bites at
  depends on the reader's window.
- That constraint picks the column ladder, not the other way round. The
  ingredient catalog runs 1 / 2 / 3 / 5 with `PAGE_SIZE` 30 (six full rows at
  the widest tier). Four columns are deliberately absent: 30 does not divide
  by 4. Wanting a different ladder means changing the page size to match.
- Placeholder counts follow the same rule — a skeleton that ends on a part-row
  is the same defect arriving a moment earlier. Each breakpoint's visible
  placeholders are a whole number of rows.
- The list of placeholder bar widths must share no factor with any column
  count, or every width parks in a fixed column and the placeholders read as
  vertical stripes. Seven widths against 1 / 2 / 3 / 5 columns.
- All of it lives in `src/features/ingredients/catalogGrid.ts` and is enforced
  by `__tests__/catalogGrid.test.ts`, which parses the column counts out of the
  class list rather than restating them: adding a breakpoint to the grid gets
  it checked without touching the test.

## Palette changes need approval

- Nobody edits a palette value without the owner agreeing to it first. This
  covers every color token in `src/index.css` — `--background`, `--card`,
  `--muted`, `--border`, `--primary`, `--accent`, `--highlight`, the flash
  gradient, the card shadow — in any palette or mode. The palette is the
  product identity, not a variable to tune while fixing something else.
- Design feedback about contrast or hierarchy is a reason to **propose** a
  change, never to make one. Feedback like "too many similar browns" gets a
  proposal, not a commit.
- A proposal states, per token: current value, proposed value, what visibly
  changes, and which screens it touches. Palette tokens are global — one value
  moves every page at once, so "it looked better on this screen" is not a
  justification on its own.
- Layout, spacing, typography, and which token an element references are
  ordinary work and need no approval. Changing what a token _is_ does.
  Swapping `bg-muted` for `bg-card` on one element: fine. Changing what
  `--muted` means: ask.

## Loading feedback

- `src/app/GlobalLoadingBar.tsx` sits on the header's bottom border and is the
  app's only global "working" signal. It shows after 250 ms and stays at least
  400 ms. Colour comes from `--primary`, so all three looks are covered with no
  branching on the palette; the sweep is `.loading-sweep` in `src/index.css`.
- `shared/components/ui/skeleton.tsx` is the placeholder primitive. The
  ingredient catalog uses it via `CatalogSkeleton`, which shares `CARD_GRID`
  with the real list and hides placeholders past each breakpoint's screenful.
  `SKELETON_COUNT` is `PAGE_SIZE`, never a literal — see _Grids fill whole
  rows_.
- Ingredient list and search hold previous results (`KEEP_LIST_ON_SCREEN` in
  `hooks/useIngredients.ts`) and dim to 60% while stale. The skeleton is then
  reached only on a genuine first load. Covered by "keeps the previous results
  on screen while the next search loads" — removing `keepPreviousData` has no
  other visible symptom.
- The home page shows no bar because it issues no requests: everything below
  its hero is still mocked.

## Mutation feedback

- Toast library is **sonner**. The wrapper is `shared/components/ui/sonner.tsx`
  (thin, styled to design tokens); it takes `theme` as a prop rather than a
  theme hook, because `shared/` must not import from `app/`. Mounted once in
  `App` (`<Toaster theme={theme} />`, `useTheme()`), which is the layout route,
  so one mount covers every page.
- Every mutation's outcome is reported from one place: the `MutationCache` on
  the shared `QueryClient` (`shared/lib/api/queryClient.ts`). Cache-level
  callbacks fire even after the triggering component unmounts, which
  `.mutate(_, { onError })` does not — so a dialog that closes mid-request never
  drops its result. Per-mutation copy rides `meta` (typed via a `Register`
  augmentation): `successMessage` opts into a confirmation toast;
  `toastError: false` suppresses the global error toast where the trigger shows
  the error in place.
- Ingredient create/update carry `toastError: false` (the dialog form stays
  open and renders the error inline) and a `successMessage`. Ingredient delete
  is optimistic (`onMutate`/`onError`/`onSettled` in `useIngredients.ts`): the
  row leaves every cached list at once and the dialog closes immediately; a
  server refusal rolls back from the snapshot and toasts. Applied to delete
  only — not create (no server id yet) or the name form (validation must stay
  in view). The layered rationale is in `ai-guidelines/ARCHITECTURE.md`
  ("Async mutation feedback").

## Recipe form

The create-recipe flow (`/recipes/new`, `RecipeFormPage`) turns the
long-standing `createRecipe` contract into a real form.

- **Library:** `react-hook-form` + `zod` + `@hookform/resolvers`. One schema
  (`recipeSchema.ts`) derived from `__generated__/zod.gen.ts` — limits and the
  `imageUrl` pattern come from the spec, the form only layers UX rules
  (non-empty, friendlier messages) on top. `toCreateRequest` casts the string
  form values to the API shape (amount to number, empty note dropped).
- **Two form-value types.** `imageUrl` is optional in the contract, so the
  schema maps blank to `undefined` — a transform, which makes input and output
  differ. Fields and `defaultValues` use `RecipeFormInput`, `onValid` and
  `toCreateRequest` use `RecipeFormValues`, and `useForm` takes both
  (`useForm<RecipeFormInput, unknown, RecipeFormValues>`; `Control` needs the
  same three). Adding a transform to any other field forces the same split.
- **`ingredientId` and `amount` are hand-written, not derived.** The generated
  schema types them as they cross the wire (`z.uuid()`, `z.number()`), but an
  input can only hand back a string and starts empty — deriving them would show
  a UUID error on an untouched field.
- **Owns a route, not a dialog.** The multi-section builder is too large for a
  modal, and the form navigates to `/recipes` only on success — typed input
  survives a rejected round trip.
- **No name-conflict affordance.** The contract has no recipe uniqueness check,
  no recipe 409, and no recipe error URN. Do not build a "name taken" hint.
- **400 field-error contract.** `BadRequestProblemDetail.errors` is a
  field-keyed map; `AppError.fieldErrors` carries it (see _Errors_ in
  `ai-guidelines/ARCHITECTURE.md`). The form maps keys onto RHF fields
  (`sections[0]...` bracket notation swapped to `sections.0...` dots); anything
  unmapped falls to one summary alert.
- **404 on create.** `validateIngredientsExist` throws a bare 404 (no URN) when
  a picked ingredient was deleted between pick and submit — the form reads it as
  "One of the picked ingredients no longer exists."
- **`IngredientPicker` lives in `features/ingredients`,** not recipes: it owns
  the search endpoint, `normalizeName`, and the create-missing affordance.
  Recipes consumes it through the barrel. `UNITS` was promoted to
  `shared/lib/units.ts` on this second consumer.

## Decisions queued for later (with leaning)

| When          | Decision      | Leaning                                                                             |
| ------------- | ------------- | ----------------------------------------------------------------------------------- |
| Auth          | token storage | httpOnly cookie > localStorage (XSS); interceptor ready                             |
| UI state pain | store         | Zustand, smallest possible                                                          |
| Deploy        | hosting       | static hosting + reverse proxy `/api`; `VITE_API_URL` only if proxy stops sufficing |
| Errors        | UX            | route-level Error Boundaries + global Query error handler                           |
| i18n          | PL/EN         | undecided; do not hardcode-scatter strings in shared components                     |
