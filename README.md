# OrangeHRM – Playwright Automation Framework

End-to-end automation of the **OrangeHRM employee lifecycle** built with **Playwright + TypeScript**,
using the Page Object Model, environment-based configuration, a tagging strategy and rich reporting.

Target application (default): <https://opensource-demo.orangehrmlive.com>

---

## 1. What is covered

| Area                  | Spec                                                   | What is verified                                                                                                               |
| --------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Authentication        | `tests/auth/login.spec.ts`                             | Valid login, invalid password, unknown user, required-field validation, logout + protected-route redirect                      |
| Employee creation     | `tests/employee/employee-lifecycle.spec.ts` (step 1–2) | Employee created with unique data, persisted, searchable in PIM                                                                |
| Role-based validation | lifecycle step 3–4, `tests/rbac/admin-access.spec.ts`  | Admin sees Admin/PIM; ESS user created for the employee, logs in, sees only self-service menus, direct URL to Admin is blocked |
| Employee update       | lifecycle step 5                                       | Last name, Other Id, Driver's License, Marital Status updated and verified after reload and in the PIM list                    |
| Employee deletion     | lifecycle step 6–7                                     | ESS user + employee deleted, "No Records Found" verified, deleted user can no longer log in                                    |

The lifecycle runs **serially** because each step depends on the previous one. An `afterAll` hook
attempts best-effort cleanup if a step fails midway; cleanup failures are logged.

---

## 2. Project structure

```
orangehrm-playwright/
├── .github/workflows/playwright.yml   # CI: browser matrix, manual inputs, artifact uploads
├── config/
│   └── environment.ts                 # Loads env/.env.<TEST_ENV>, validates required vars
├── env/
│   ├── .env.demo                      # Public demo instance (committed)
│   └── .env.example                   # Template for QA / staging (real files are git-ignored)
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
├── reports/                           # Generated HTML / JUnit / JSON report outputs
├── test-results/                      # Per-test screenshots, videos and traces (generated)
├── .gitignore                         # Ignores credentials and generated files
├── .nvmrc                             # Node.js version used by CI
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── package-lock.json
```

---

## 3. Setup

**Prerequisites:** Node.js 18 or newer (Node 20 is specified by `.nvmrc`), npm (included with Node.js), and Git.

Clone and install dependencies:

```sh
git clone https://github.com/Harsha-hub-ai/orangehrm-playwright.git
cd orangehrm-playwright
npm ci
npx playwright install chromium firefox
```

This framework configures **Chromium and Firefox only**; WebKit is not a configured project. The committed `env/.env.demo` targets the public OrangeHRM demo and uses its published demo credentials.

### Environment configuration

The supported environments are `demo`, `qa`, and `staging`. `TEST_ENV` selects `env/.env.<name>` and defaults to `demo`. The selected environment file must define `BASE_URL`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD`. Shell variables take precedence over values in the environment file.

For QA or staging, create a local environment file from the template and replace its example values:

```sh
cp env/.env.example env/.env.qa
# Edit env/.env.qa and set BASE_URL, ADMIN_USERNAME, and ADMIN_PASSWORD.
```

PowerShell equivalent:

```powershell
Copy-Item env\.env.example env\.env.qa
# Edit env\.env.qa and set BASE_URL, ADMIN_USERNAME, and ADMIN_PASSWORD.
```

The real QA and staging files are ignored by Git. Never commit credentials or other secrets. They can also be supplied as environment variables. For example, in a Unix-compatible shell:

```sh
export TEST_ENV=qa
export BASE_URL=https://your-qa-orangehrm.example.com
export ADMIN_USERNAME=your-qa-admin
export ADMIN_PASSWORD='your-secret'
npm run test:qa
```

In Windows PowerShell:

```powershell
$env:TEST_ENV = "qa"
$env:BASE_URL = "https://your-qa-orangehrm.example.com"
$env:ADMIN_USERNAME = "your-qa-admin"
$env:ADMIN_PASSWORD = "your-secret"
npm run test:qa
```

Unset shell credentials after use if they should not remain in the current terminal session.

---

## 4. Execution

| Command                                 | Description                                                                          |
| --------------------------------------- | ------------------------------------------------------------------------------------ |
| `npm test`                              | Run all tests in both configured projects (Chromium and Firefox); defaults to `demo` |
| `npm run test:chromium`                 | Run all tests in Chromium                                                            |
| `npx playwright test --project=firefox` | Run all tests in Firefox                                                             |
| `npm run test:headed`                   | Run Chromium tests with a visible browser                                            |
| `npm run test:smoke`                    | Run tests tagged `@smoke`                                                            |
| `npm run test:regression`               | Run tests tagged `@regression`                                                       |
| `npm run test:e2e`                      | Run tests tagged `@e2e` (employee lifecycle)                                         |
| `npm run test:rbac`                     | Run tests tagged `@rbac`                                                             |
| `npm run test:auth`                     | Run tests tagged `@auth`                                                             |
| `npm run test:demo`                     | Run all tests using the `demo` environment                                           |
| `npm run test:qa`                       | Run all tests using the `qa` environment                                             |
| `npm run test:staging`                  | Run all tests using the `staging` environment                                        |
| `npx playwright test --ui`              | Launch Playwright UI mode for interactive test exploration and debugging.            |
| `npm run report`                        | Open the last HTML report                                                            |
| `npm run typecheck`                     | Run the TypeScript compile check                                                     |

The Playwright configuration defaults to headless execution. `test:headed` sets `HEADLESS=false` for Chromium. To run Firefox headed, or to choose a project and tag together, use Playwright CLI options and the `HEADLESS` environment variable:

```sh
HEADLESS=false npx playwright test --project=firefox --grep "@smoke"
npx playwright test --project=chromium --grep "@rbac" --grep-invert "@negative"
```

In PowerShell, set the variable before running the command:

```powershell
$env:HEADLESS = "false"
npx playwright test --project=firefox --grep "@smoke"
Remove-Item Env:HEADLESS
```

Other supported environment overrides include `RETRIES`, `WORKERS`, and `LOG_LEVEL`. The supplied `env/.env.demo` and `env/.env.example` files set `RETRIES=1`. If `RETRIES` is not set in the selected environment file or environment variables, the loader falls back to zero retries locally or two when `CI` is set. Environment variables take precedence over values loaded from the environment file. The default worker count is one and the default log level is `info`. Use `TEST_ENV=qa` / `staging`, or the matching npm script, to select a non-demo environment.

---

## 5. Reporting & observability

- **HTML report** – `reports/html-report/index.html` (`npm run report`), with nested steps from `test.step`.
- **JUnit XML** – `reports/junit/results.xml`; **JSON** – `reports/json/results.json`.
- **On failure** – screenshots, videos, and Playwright traces are retained under `test-results/` and linked from the HTML report (`screenshot: only-on-failure`, `video: retain-on-failure`, `trace: retain-on-failure`). These artifacts can be inspected with the HTML report or Playwright's `show-trace` command.
- **Console logs** – timestamped logger, level controlled by `LOG_LEVEL`.
- **GitHub Actions artifacts** – The HTML report and JUnit/JSON result upload steps are attempted after every job run; files are available when they were successfully generated (30-day retention). Screenshots, videos, and traces from `test-results/` are uploaded only when the job fails (14-day retention).

### Tagging strategy

Tags use Playwright's native `tag` option and are defined centrally in `src/constants/tags.ts`.

| Tag           | Purpose                                 |
| ------------- | --------------------------------------- |
| `@smoke`      | Critical-path checks for quick feedback |
| `@regression` | Full regression coverage                |
| `@e2e`        | Multi-step business flows               |
| `@auth`       | Login / logout                          |
| `@employee`   | PIM employee features                   |
| `@rbac`       | Role-based access control               |
| `@negative`   | Invalid input / error handling          |

Tags on a `describe` are inherited by its tests, so a test can be selected by feature _and_ level.

---

## 6. GitHub Actions

The workflow in `.github/workflows/playwright.yml` runs on pushes and pull requests targeting `main`, and can also be started manually from the GitHub Actions tab. Pushes and pull requests run the suite in both configured browser projects, Chromium and Firefox, by default.

For a manual run, choose:

- **Environment:** `demo`, `qa`, or `staging`.
- **Browser:** `chromium`, `firefox`, or `all` (the default).
- **Tag:** an optional Playwright grep expression such as `@smoke` or `@regression`; leave it empty to run all tests.

The committed `env/.env.demo` file is available in a clean checkout. The QA and staging environment files are Git-ignored and are not present in a clean GitHub Actions checkout. For clean GitHub Actions QA/staging runs, configure `BASE_URL`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` as repository secrets. The workflow unsets empty secrets so the environment loader can use the selected environment file, but that fallback works only if the corresponding file exists in the runner workspace. View results in the workflow run's **Actions** page and download its report/results artifacts when generated, or failure artifacts when the job fails.

---

## 7. Assessment Execution Results

The Playwright automation suite was successfully executed through GitHub Actions
on both configured browsers.

| Browser  | Tests Passed | Status |
| -------- | ------------ | ------ |
| Chromium | 15/15        | Passed |
| Firefox  | 15/15        | Passed |

**GitHub Actions Execution:**

[View Successful Workflow Run](https://github.com/Harsha-hub-ai/orangehrm-playwright/actions/runs/43051323695)

The workflow generated and uploaded the following artifacts:

- Chromium HTML Report
- Firefox HTML Report
- Chromium Test Results
- Firefox Test Results

These artifacts can be downloaded from the GitHub Actions workflow run.

## 8. Key design decisions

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
5. **Generated test data.** `DataFactory` adds randomized suffixes to names, IDs, and usernames
   to reduce the likelihood of collisions on the shared public demo; uniqueness is not guaranteed.
6. **Serial lifecycle + best-effort cleanup.** Dependent steps run in order; an `afterAll` hook
   attempts to delete leftover data if a step fails and logs cleanup failures.
7. **Environment-based config with validation.** `TEST_ENV` selects `env/.env.<name>`;
   missing variables fail fast with a clear message. Secrets for non-demo environments are
   git-ignored and supplied via CI secrets.
8. **Web-first assertions only.** No hard `waitForTimeout` sleeps – every wait is on a condition
   (URL, toast, loader gone, field value), which keeps the suite stable.
9. **Workers = 1 by default** on the demo site to avoid rate limits / shared-data interference;
   increase via `WORKERS` on a dedicated environment.

---

## 9. Assumptions, limitations and deliverables

- **Application dependency:** The default target is the public OrangeHRM demo. It is shared, may be slow or temporarily unavailable, and is periodically reset; this can affect test stability and persisted data. Dedicated QA/staging environments can be selected with the corresponding configuration.
- **Browser scope:** Only Chromium and Firefox are configured and covered by the test projects; WebKit is not included.
- **Application assumptions:** Selectors and expected behavior target OrangeHRM 5.x. The employee lifecycle depends on ordered steps and generated test data, and cleanup attempts to remove records left by an interrupted lifecycle.
- **Deliverables:** The repository contains the TypeScript Playwright framework, test specifications, environment/configuration examples, GitHub Actions workflow, and generated HTML/JUnit/JSON reports and failure artifacts when tests are run. Generated reports and test results are local/CI outputs, not committed source deliverables.
