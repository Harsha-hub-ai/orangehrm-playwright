# OrangeHRM – Playwright Automation Framework

End-to-end automation of the **OrangeHRM employee lifecycle** built with **Playwright + TypeScript**,
using the Page Object Model, environment-based configuration, a tagging strategy and rich reporting.

Target application (default): <https://opensource-demo.orangehrmlive.com>

---

## 1. What is covered

| Area | Spec | What is verified |
|------|------|------------------|
| Authentication | `tests/auth/login.spec.ts` | Valid login, invalid password, unknown user, required-field validation, logout + protected-route redirect |
| Employee creation | `tests/employee/employee-lifecycle.spec.ts` (step 1–2) | Employee created with unique data, persisted, searchable in PIM |
| Role-based validation | lifecycle step 3–4, `tests/rbac/admin-access.spec.ts` | Admin sees Admin/PIM; ESS user created for the employee, logs in, sees only self-service menus, direct URL to Admin is blocked |
| Employee update | lifecycle step 5 | Last name, Other Id, Driver's License, Marital Status updated and verified after reload and in the PIM list |
| Employee deletion | lifecycle step 6–7 | ESS user + employee deleted, "No Records Found" verified, deleted user can no longer log in |

The lifecycle runs **serially** because each step depends on the previous one. An `afterAll` hook
removes any leftover data if a step fails midway.

---

## 2. Project structure

```
orangehrm-playwright/
├── .github/workflows/playwright.yml   # CI: matrix run, env/tag inputs, artifacts upload
├── config/
│   └── environment.ts                 # Loads env/.env.<TEST_ENV>, validates required vars
├── env/
│   ├── .env.demo                      # Public demo instance (committed)
│   └── .env.example                   # Template for qa / staging (real files are git-ignored)
├── src/
│   ├── components/                    # Reusable UI fragments (SideMenu, TopBar)
│   ├── constants/                     # Routes, tags, UI messages, file paths
│   ├── fixtures/test-fixtures.ts      # Extends Playwright `test` with page-object fixtures
│   ├── pages/                         # Page Objects (BasePage + one class per screen)
│   ├── types/                         # Shared TypeScript interfaces
│   └── utils/                         # Data factory, logger, session helpers, step wrapper
├── tests/
│   ├── setup/auth.setup.ts            # Logs in once as Admin, saves storage state
│   ├── auth/                          # Authentication specs
│   ├── employee/                      # Employee lifecycle E2E
│   └── rbac/                          # Role-based access specs
├── reports/                           # HTML / JUnit / JSON reports (generated)
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. Setup

**Prerequisites:** Node.js 18+ (20 recommended, see `.nvmrc`) and Git.

```bash
git clone <your-repo-url>.git
cd orangehrm-playwright
npm install
npx playwright install            # downloads Chromium / Firefox / WebKit
```

The `demo` environment works out of the box. For another environment:

```bash
cp env/.env.example env/.env.qa   # then fill in BASE_URL / ADMIN_USERNAME / ADMIN_PASSWORD
```

---

## 4. Execution

| Command | Description |
|---------|-------------|
| `npm test` | All tests, all browsers, default env (`demo`) |
| `npm run test:chromium` | Chromium only |
| `npm run test:headed` | Chromium with visible browser |
| `npm run test:smoke` | Only `@smoke` tests |
| `npm run test:regression` | Full `@regression` suite |
| `npm run test:e2e` | Employee lifecycle only |
| `npm run test:rbac` | Role-based access tests |
| `npm run test:auth` | Authentication tests |
| `npm run test:qa` / `test:staging` | Run against another environment |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | TypeScript compile check |

Combine freely with Playwright CLI flags:

```bash
npx cross-env TEST_ENV=qa npx playwright test --grep "@smoke" --project=chromium
npx playwright test --grep "@rbac" --grep-invert "@negative"
npx playwright test --ui          # interactive UI mode
```

Any variable can be overridden from the shell (shell / CI secrets take priority over the env file),
e.g. `HEADLESS=false RETRIES=0 npm test`.

---

## 5. Reporting & observability

* **HTML report** – `reports/html-report/index.html` (`npm run report`), with nested steps from `test.step`.
* **JUnit XML** – `reports/junit/results.xml`; **JSON** – `reports/json/results.json`.
* **On failure** – screenshot, video and Playwright trace are kept in `test-results/` and attached
  to the HTML report (`screenshot: only-on-failure`, `video: retain-on-failure`, `trace: retain-on-failure`).
* **Console logs** – timestamped logger, level controlled by `LOG_LEVEL`.
* **CI artifacts** – GitHub Actions uploads the HTML report, JUnit/JSON and failure media for every run.

### Tagging strategy

Tags use Playwright's native `tag` option and are defined centrally in `src/constants/tags.ts`.

| Tag | Purpose |
|-----|---------|
| `@smoke` | Critical path, quick feedback (run on every commit) |
| `@regression` | Full suite (nightly / before release) |
| `@e2e` | Multi-step business flows |
| `@auth` | Login / logout |
| `@employee` | PIM employee features |
| `@rbac` | Role-based access control |
| `@negative` | Invalid input / error handling |

Tags on a `describe` are inherited by its tests, so a test can be selected by feature *and* level.

---

## 6. Key design decisions

1. **Page Object Model with a `BasePage`.** OrangeHRM uses custom widgets (div-based selects,
   autocompletes, toasts, async loaders). These are wrapped once in `BasePage`
   (`inputByLabel`, `selectDropdown`, `selectAutocomplete`, `expectToast`, `waitForLoaders`),
   so concrete pages contain only screen-specific logic. Shared header/menu are **components**
   composed into every page.
2. **Label-based locators.** Many OrangeHRM inputs have no stable `name`/`id`, so fields are
   located by their visible label inside `.oxd-input-group`. This is resilient to layout changes
   and reads like the UI.
3. **Fixtures instead of manual instantiation.** `src/fixtures/test-fixtures.ts` injects page
   objects into tests, keeping specs short and declarative.
4. **Authenticate once.** A `setup` project logs in as Admin and stores the session;
   browser projects depend on it. Tests needing another identity (ESS user, logged-out user)
   open an isolated context via `src/utils/session.ts`.
5. **Unique, generated test data.** `DataFactory` produces collision-free names, Ids and
   usernames – essential on the shared public demo where many people run tests concurrently.
6. **Serial lifecycle + guaranteed cleanup.** Dependent steps run in order; an `afterAll` hook
   deletes leftovers if a step fails.
7. **Environment-based config with validation.** `TEST_ENV` selects `env/.env.<name>`;
   missing variables fail fast with a clear message. Secrets for non-demo environments are
   git-ignored and supplied via CI secrets.
8. **Web-first assertions only.** No hard `waitForTimeout` sleeps – every wait is on a condition
   (URL, toast, loader gone, field value), which keeps the suite stable.
9. **Workers = 1 by default** on the demo site to avoid rate limits / shared-data interference;
   increase via `WORKERS` on a dedicated environment.

---

## 7. Notes

* The public demo is reset periodically and can be slow; retries (`RETRIES`) and generous
  timeouts are configured for that reason.
* Selectors target OrangeHRM 5.x.
