# Playwright TypeScript E2E Framework — demoblaze.com

A Playwright + TypeScript E2E automation framework targeting [demoblaze.com](https://www.demoblaze.com/), covering
UI, API, regression, and lightweight performance testing for the Login and Cart features.

## Structure

```
config/
  baseConfig.ts        - loads config.yml + env vars into a typed BaseConfig instance
  config.yml           - per-environment config (base URL, API base URL, credentials)
api/
  DemoblazeApiClient.ts - thin client over demoblaze's public JSON API (entries/login/signup)
pages/
  BasePage.ts           - base class for the Page Object Model
  demoblaze/
    HomePage.ts          - nav bar (login/signup/logout/cart links, "Welcome" label)
    LoginModal.ts         - login modal; captures the native alert() the app raises on error
    SignupModal.ts        - signup modal; same alert-capture pattern
    ProductPage.ts        - product detail page, add-to-cart
    CartPage.ts           - cart table rows/total, delete
tests/
  fixtures.ts            - UI page-object fixtures (homePage/loginModal/signupModal/productPage/cartPage)
  api-fixtures.ts         - apiClient fixture only, kept separate so the browserless
                            "api" project never triggers Playwright's `page` fixture
  utils/
    testData.ts           - uniqueUsername() helper (each test creates its own throwaway user)
    demoblazeProducts.ts   - known product id/name/price constants
  ui/
    login.spec.ts          - functional, negative, and edge-case Login tests
    cart.spec.ts            - functional and edge-case Cart tests
  api/
    entries.spec.ts         - GET /entries
    auth.spec.ts             - /login and /signup functional/negative
  performance/
    page-load.spec.ts        - page-load timing checks (chromium only)
playwright.config.ts    - 6 projects: chromium/firefox/webkit/mobile (UI), api, performance
.gitlab-ci.yml           - full suite on push/MR + workday 6AM schedule; smoke-only when
                            triggered with TRIGGER_QA=true (e.g. after a dev deployment)
```

### Test case traceability

The UI/API tests above automate a **representative subset** of a fuller test-case set; the complete
Functional/Edge/Negative breakdown for Login and Cart (28 cases) lives in
`demoblaze_login_cart_test_cases.xlsx` in the companion QA repo. Test titles here carry the same case IDs
(e.g. `LOGIN-N01`, `CART-E01`) for traceability back to that document.

### Environment note

demoblaze.com is a single public demo instance with no real staging deployment. `config/config.yml`'s
`staging` and `prod` envs both point at the same public site — kept as two envs only to demonstrate the
env-switching pattern, not because they're actually different environments.

### Alert-driven UI

demoblaze raises login/signup/add-to-cart errors (and some successes) via native `window.alert()`, not DOM
text. Each page-object method that triggers one races the action against a `dialog` event and returns the
captured message (see `LoginModal.login()`, `SignupModal.signup()`, `ProductPage.addToCart()`).

### Test accounts

demoblaze's cart/session state is keyed server-side by username, not by browser session - so if every UI
project logged into the *same* account in parallel, they'd race each other's cart contents. To avoid that,
each UI project has its own dedicated pre-registered account, mapped in `config/config.yml`'s
`usernames`:

| Project    | Account       |
|------------|---------------|
| chromium   | `quan-acc-1`  |
| firefox    | `quan-acc-2`  |
| webkit     | `quan-acc-3`  |
| mobile     | `quan-acc-4`  |

All four share the same testing password: **`12345678`**. Tests that need a fixed login (as opposed to a
throwaway `uniqueUsername()` signup) get the right account automatically via the `credentials` fixture in
`tests/fixtures.ts`, which resolves it from the running project's name - no need to reference a username
directly in a test.

## Getting started

1. Install dependencies:
   ```
   npm ci
   ```
2. Copy `.env` and fill in your target environment's values (`ENV`, `BASE_URL`, `PASSWORD`). `PASSWORD` is
   required (not committed to `config.yml`) - use `12345678`, the shared password for the `quan-acc-1..4`
   test accounts described above. For demoblaze, `BASE_URL`/`API_BASE_URL` can be left unset - they default
   from `config/config.yml`.
3. Add new page objects under `pages/demoblaze/` (or a new `pages/<product>/` folder for a different target),
   extending `BasePage`.
4. Register new page-object fixtures in `tests/fixtures.ts` (UI) or `tests/api-fixtures.ts` (API).
5. Write tests under `tests/ui/`, `tests/api/`, or `tests/performance/`, importing `test`/`expect` from the
   matching fixtures file. Tag titles with `@smoke`/`@regression`/`@performance` for cross-cutting selection.

## Running tests

```
npm test                 # run everything (all 6 projects)
npm run test:ui           # UI only, across chromium/firefox/webkit/mobile
npm run test:api           # API only
npm run test:performance    # page-load performance checks only
npm run test:smoke          # anything tagged @smoke, across projects
npm run test:regression      # anything tagged @regression, across projects
npm run test:headed           # run with a visible browser
npm run test:debug             # run in debug mode
npm run report                  # open the last HTML report
```

Run a single project directly:
```
npx playwright test --project=chromium
npx playwright test --project=mobile        # real Pixel 7 emulation (UA/touch/viewport)
npx playwright test --project=api           # no browser launched
```

Run without parallelism (single worker, tests execute one at a time):
```
npx playwright test --workers=1
```

Performance threshold is configurable via env var (default 5000ms, generous since demoblaze.com is a shared
public site):
```
PERF_THRESHOLD_MS=3000 npm run test:performance
```

## CI

`.gitlab-ci.yml` defines two `parallel: matrix:` jobs across all 6 projects (chromium/firefox/webkit/mobile/api/performance),
each uploading the HTML report and JUnit results (`test-results/results.xml`) as artifacts:

- **`test`** — full suite. Runs on normal push/MR pipelines, and on the workday 6AM schedule (a GitLab
  **Pipeline Schedule** configured in the UI under CI/CD → Schedules, cron `0 6 * * 1-5`, no variables set).
- **`test:smoke`** — `@smoke`-tagged tests only. Runs when the pipeline is triggered with the `TRIGGER_QA`
  variable set to `"true"`, e.g. from a dev deployment pipeline calling the Pipeline Trigger API or using a
  multi-project `trigger:` job with `variables: { TRIGGER_QA: "true" }`. Intended as a fast post-deploy
  sanity check.

`TRIGGER_QA=true` routes the pipeline to `test:smoke` and skips `test`; any other pipeline runs `test` only.
