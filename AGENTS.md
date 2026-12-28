# SoloCooking Frontend

The web application of SoloCooking, a recipe book: a catalogue of ingredients, a list of recipes and a form for new ones. The backend is a separate repository, [solocooking](https://github.com/RoachOSL/solocooking), next to this one in `../solocooking`. Do not merge the two into a monorepo.

## Stack file

The files are in `D:/Projekty/agent-kit`: `rules/domains/frontend.md`, then `rules/stacks/frontend/react-ts.md`.

## Versions

React 19, TypeScript 6, Vite 8, Vitest 5, Tailwind CSS 4, TanStack Query 5, TanStack Router 1, Zod 4, i18next 27, shadcn/ui (`new-york`, `neutral`). Exact versions are in `package-lock.json`, and the Node version is in `.nvmrc`.

## Build, test, format

The scripts are listed in the [README](README.md#scripts). One test file: `npm test -- src/app/theme/palettes.test.ts`.

**To verify a change, run `npm run format:check`, `npm run lint`, `npm test` and `npm run build`.** This is what CI runs, together with `npm run e2e`, and none of it needs the backend. Run `npm run e2e` after a change of a screen, the navigation or the demo data.

- Check types with `npm run build` or `npx tsc -b`, never with `tsc --noEmit`. The main `tsconfig.json` only points to two others, so without `-b` the compiler checks nothing and still reports success.
- Every own `.ts` and `.tsx` file starts with the copyright header. ESLint checks it, and `npm run lint -- --fix` adds it.

## Runs on

`http://localhost:5173`. Vite passes `/api` on to the backend at `http://localhost:8080`, so the backend needs no CORS settings. In production a reverse proxy has to serve the same paths.

## Differences from the shared rules

Browser tests use only made-up answers (`npm run e2e`). Tests on the real backend, which the shared rules ask for, are planned but do not exist yet.

## Architecture

`src/shared/lib/ingredients` holds what both features need: searching the catalogue, including the decision whether a typed name can be added, adding an ingredient and normalizing its name. ESLint blocks an import from one feature to another and from `shared` to a feature.

### API

- **The contract is `openapi.json`, a committed copy of the backend's specification.** After a change in the backend, start it and run `npm run spec:update`, `npm run format` and `npm run generate`. Formatting matters, because the backend returns the file as one line and the difference would be unreadable.
- Kubb generates the types, the requests, the TanStack Query options, the Zod schemas, the test data and the MSW handlers (`kubb.config.ts`). 64-bit integers are generated as `number`, because JSON never gives a `bigint`.
- Query keys and options come from the generated TanStack Query code. Hooks in the `api/` folder of a feature wrap them, and there are no hand-written API modules.
- `src/shared/lib/api/client.ts` configures the one generated client: the address, a timeout, so that a stalled request ends as an error, and the change of every failure into an `AppError`. `queryClient.ts` imports it, and without that import requests go to the wrong address.
- The client uses the relative address `/api`. A full address would bypass the Vite proxy and the MSW handlers in tests.
- Response fields marked `required` are always present, but can still be null, such as `RecipeDTO.imageUrl`.
- `src/shared/lib/api/errors.ts` builds the `AppError`, which holds the key of its text and words it when shown, although the generated types name `ResponseError`. It recognizes an error by the `type` of the Problem Details answer, never by the wording of `detail`. A 400 carries `fieldErrors`: one text per field, without a `code`.

### Texts and languages

- **The languages are English, which is the source and the fallback, and Polish.** The texts are in `en.ts` and `pl.ts` in `src/shared/i18n`. Add a text to both: the build fails when `pl.ts` misses a key or `t()` gets an unknown one, and a test compares the placeholders.
- ESLint reports a text written directly in a component. It does not see texts in `.ts` files or in a constant, so check those yourself.
- The first visit follows the language of the browser, and the button in the header saves the choice in `localStorage`.
- Outside components use `i18n.t` at the moment when the text is needed, never while a module loads, or it stays in the first language. That is why the messages in `recipeSchema.ts` are functions.
- `formatDate` in `i18n.ts` words every date, in the time zone `Europe/Warsaw`.
- Units are translated only on screen. The backend gets the values from `src/shared/lib/units.ts`.
- Names of recipes and ingredients are data and are not translated. Field errors from the backend stay in English until it sends a `code` with them.

### Results of changes

- **The result of every mutation is reported in one place, the `MutationCache` in `src/shared/lib/api/queryClient.ts`.** The mutation only sets its `meta`: `successMessage`, a key from `success` in the texts, shows a toast, and `toastError: false` turns off the error toast where the form shows the error itself. It works also when the component that started the change is already gone, which `onError` of `mutate` does not.
- Creating and editing keep the form open until success. Deleting an ingredient is optimistic: the row disappears at once and comes back with a toast when the server refuses.

### Forms

- **Every field goes through `src/shared/components/Field.tsx`**, which links its label, hint and error to the control. An error of the whole form is React Hook Form's `root` error, shown with `FormError`.
- A form component holds the layout, and the hook next to it (`useRecipeForm.ts`, `useIngredientForm.ts`) holds the state, saving and server errors.
- While a form saves, every way out of it is blocked, also the links in the navigation (`useBlocker` in `useRecipeForm.ts`).

### Recipe form

- `recipeSchema.ts` takes its limits from the generated Zod schemas and adds only stricter rules and messages. **When the contract loosens a limit, check the rules added here**, because they keep enforcing the old one.
- `ingredientId` and `amount` are written by hand on purpose: an input holds text and starts empty, so the generated rules would show a UUID error on an untouched field.
- `imageUrl` turns an empty text into `undefined`, so the form has two types: `RecipeFormInput` for the fields and `RecipeFormValues` for submitting.
- The server names a field as `sections[0].name` and React Hook Form as `sections.0.name`; the form converts between them. The message of a field that the form does not have goes to the `root` error, so that it is never lost.
- A 404 on creating means that a chosen ingredient has been deleted in the meantime. Recipe names do not have to be unique, so do not build a "name taken" hint.
- `src/shared/lib/ingredients/normalizeName.ts` repeats `IngredientNameNormalizer` of the backend. Change both together.

### Layout and loading

- Only `src/shared/components/PageSection.tsx` sets the page width, for pages and for the navigation. Limit long text on its own element (`max-w-xl`), not by narrowing the page.
- A control that must look like the text input uses `FIELD_SHELL` from `ui/input.tsx` instead of a copy of its classes.
- **A full page of a list ends on a full row at every screen width**, so the page size divides by every number of columns. For ingredients this is in `src/features/ingredients/catalogGrid.ts`, for recipes in `RecipeListPage.tsx`, both with a test.
- `GlobalLoadingBar` is the only global sign of loading, and covers every request by itself. Lists keep the previous results on screen, dimmed, while new ones load.
- Every route sets `staticData.title`, a key from `pageTitle` in the texts, and the types require it. The shell uses it for the page title and to announce the page to a screen reader.
- The home page shows made-up data below its first section and sends no requests. The chef level in the header is made up too.
- `scrollbar-gutter: stable` in `src/index.css` keeps the page from jumping sideways between a short and a long route.

### Demo and browser tests

- `src/mocks/fakeBackend.ts` answers the requests in the Vitest tests and in the demo, each with its own data. **A new endpoint that a screen uses gets its answer there**; without it the demo returns a 501 and the browser tests fail.
- The demo keeps changes in memory, so a reload brings the first data back. `demoData.ts` holds a very long name and recipes without a picture on purpose.
- Only `src/main.tsx` starts the demo, behind a check of the mode. `forbidDemoCode` in `vite.config.ts` stops a normal build that contains `src/mocks` or MSW.
- `npm run e2e` tests a build of the demo, not the development server. It does not show whether the page and the real backend fit together.

## Look

- **Never change the value of a colour token in `src/index.css` without the owner's approval.** The palette is the identity of the product, and one value changes every screen. Propose it instead: the token, the current and the new value, and the screens it changes. Choosing another existing token for an element needs no approval.
- There are three looks: `ember` light, `ember` dark and `soloCookingSystem`, which is dark only. `ember` is the main one, so pictures and the logo are made for it alone.
- Dark is the default on purpose, instead of the setting of the system.
- `soloCookingSystem` is an easter egg, reached by clicking the pot in the header. It has no light block, because the selector of that block would match in dark mode too. Users choose only between light and dark, so do not add a palette picker.
- `PALETTE_MODES` in `src/app/theme/palettes.ts` says which modes a palette has, and `App` applies it. **A component never checks which palette is on.** If one has to, stop and raise it, because the second palette is then no longer free.
- Each look has its own block in `src/index.css` with the full set of tokens, and none takes values from another. A new token goes into all three, and `palettes.test.ts` fails when one misses it.
- The script in `index.html` sets the look before the first paint. Its keys and values must match `palettes.ts` and `useTheme.ts`.
- `--accent` is the neutral hover background of shadcn/ui, not a decorative colour. For decoration use `--highlight`.
- The colours of the flying embers in `Embers.tsx` are literals on purpose.
- Light role-play wording is wanted in texts for users ("Daily quest", "+50 XP"), but only generic words, never a name or phrase from an existing game, book or series. Names in the code stay neutral.
