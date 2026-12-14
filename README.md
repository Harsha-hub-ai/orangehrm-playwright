# OrangeHRM – Playwright Automation Framework

End-to-end automation of the **OrangeHRM employee lifecycle** built with **Playwright + TypeScript**, using the Page Object Model, environment-based configuration, reusable utilities, API validation, a tagging strategy and rich reporting.

Target application (default): https://opensource-demo.orangehrmlive.com

---

## 1. What is covered

| Area                  | Spec                                               | What is verified                                                                                            |
| --------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Authentication        | `tests/auth/login.spec.ts`                         | Valid login, invalid password, unknown user, required-field validation, logout and protected-route redirect |
| Employee creation     | `tests/employee/employee-lifecycle.spec.ts`        | Employee creation with unique data, persistence and searchability in PIM                                    |
| Role-based validation | Lifecycle tests, `tests/rbac/admin-access.spec.ts` | Admin access to Admin/PIM modules; ESS restricted access; direct URL access restrictions                    |
| Employee update       | `tests/employee/employee-lifecycle.spec.ts`        | Last name, Other Id, Driver's License and Marital Status updates, verified after reload and in the PIM list |
| Employee deletion     | `tests/employee/employee-lifecycle.spec.ts`        | ESS user and employee deletion, No Records Found verification and deleted-user login rejection              |
| API validation        | `tests/api/employee-api.spec.ts`                   | Authenticated admin employee retrieval through the API and response validation                              |

The employee lifecycle is organized into **seven independent tests**. Each test creates its own test data and performs cleanup, avoiding dependencies between test cases.

---

## 2. Project structure

```text
orangehrm-playwright/
├── .github/workflows/
│   └── playwright.yml              # CI: browser matrix, manual inputs, artifact uploads
├── config/
│   └── environment.ts              # Environment loader and required-variable validation
├── env/
│   ├── .env.demo                   # Public demo instance configuration
│   └── .env.example                # Template for QA / staging
├── src/
│   ├── components/                 # Reusable UI fragments (SideMenu, TopBar)
│   ├── constants/                  # Routes, tags, UI messages, file paths
│   ├── fixtures/
│   │   └── test-fixtures.ts        # Playwright page-object fixtures
│   ├── pages/                      # Page Objects (BasePage + screen-specific classes)
│   ├── types/                      # Shared TypeScript interfaces
│   └── utils/
│       ├── data-factory.ts         # Unique test data generation
│       ├── employee-test-helper.ts # Employee and ESS test-data setup/cleanup
│       ├── session.ts              # Browser context and session helpers
│       ├── logger.ts               # Logging utility
│       └── step.ts                 # Reusable test-step wrapper
├── tests/
│   ├── setup/
│   │   └── auth.setup.ts           # Admin authentication and storage-state setup
│   ├── auth/                       # Authentication specs
│   ├── api/                        # API validation specs
│   ├── employee/                   # Independent employee lifecycle tests
│   └── rbac/                       # Role-based access specs
├── reports/                        # Generated HTML / JUnit / JSON reports
├── test-results/                   # Screenshots, videos and traces
├── .gitignore
├── .nvmrc
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── package-lock.json
```

---

## 3. Setup

**Prerequisites:** Node.js 18 or newer (Node 20 is specified by `.nvmrc`), npm and Git.

Clone and install dependencies:

```sh
git clone https://github.com/Harsha-hub-ai/orangehrm-playwright.git
cd orangehrm-playwright
npm ci
npx playwright install chromium firefox
```

This framework configures **Chromium and Firefox only**. WebKit is not a configured project.

The default `demo` environment targets the public OrangeHRM demo instance.

### Environment configuration

The supported environments are `demo`, `qa`, and `staging`.

`TEST_ENV` selects `env/.env.<name>` and defaults to `demo`.

The selected environment must define:

- `BASE_URL`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

Shell variables and CI secrets take precedence over values loaded from the environment file.

For QA or staging, create a local environment file from the template:

```sh
cp env/.env.example env/.env.qa
```

Edit the file and provide the required environment values.

PowerShell equivalent:

```powershell
Copy-Item env\.env.example env\.env.qa
```

The real QA and staging environment files are ignored by Git. Never commit credentials or secrets.

---

## 4. Execution

| Command                                 | Description                               |
| --------------------------------------- | ----------------------------------------- |
| `npm test`                              | Run all tests in configured projects      |
| `npm run test:chromium`                 | Run all tests in Chromium                 |
| `npx playwright test --project=firefox` | Run all tests in Firefox                  |
| `npm run test:headed`                   | Run Chromium tests with a visible browser |
| `npm run test:smoke`                    | Run tests tagged `@smoke`                 |
| `npm run test:regression`               | Run tests tagged `@regression`            |
| `npm run test:e2e`                      | Run tests tagged `@e2e`                   |
| `npm run test:rbac`                     | Run tests tagged `@rbac`                  |
| `npm run test:auth`                     | Run tests tagged `@auth`                  |
| `npm run test:api`                      | Run API tests in Chromium                 |
| `npm run test:demo`                     | Run tests using the demo environment      |
| `npm run test:qa`                       | Run tests using the QA environment        |
| `npm run test:staging`                  | Run tests using the staging environment   |
| `npx playwright test --ui`              | Launch Playwright UI mode                 |
| `npm run report`                        | Open the last HTML report                 |
| `npm run typecheck`                     | Run the TypeScript compile check          |

The Playwright configuration defaults to headless execution.

To run Firefox in headed mode:

```sh
HEADLESS=false npx playwright test --project=firefox
```

Other supported environment overrides include:

- `RETRIES`
- `WORKERS`
- `LOG_LEVEL`
- `HEADLESS`

The default worker count is one to reduce interference on the shared demo application.

---

## 5. Reporting & observability

The framework supports multiple reporting and debugging mechanisms:

- **HTML report** – `reports/html-report/index.html`
- **JUnit XML** – `reports/junit/results.xml`
- **JSON report** – `reports/json/results.json`
- **Screenshots** – Captured on test failure.
- **Videos** – Retained on test failure.
- **Playwright traces** – Retained on test failure.
- **Console logs** – Timestamped logs with configurable log levels.

### Tagging strategy

Tags are defined centrally in `src/constants/tags.ts` using Playwright's native tagging support.

| Tag           | Purpose                               |
| ------------- | ------------------------------------- |
| `@smoke`      | Critical-path checks                  |
| `@regression` | Regression coverage                   |
| `@e2e`        | End-to-end business flows             |
| `@auth`       | Authentication                        |
| `@employee`   | Employee management                   |
| `@rbac`       | Role-based access control             |
| `@negative`   | Negative and error-handling scenarios |

Tags can be combined to select tests by feature and test level.

---

## 6. GitHub Actions

The workflow is configured in `.github/workflows/playwright.yml`.

It supports automated execution through GitHub Actions, including:

- Push and pull-request triggers.
- Manual workflow execution.
- Chromium and Firefox browser execution.
- Environment selection (`demo`, `qa`, `staging`).
- Optional tag-based execution.
- HTML report and test-result artifact uploads.
- Failure screenshots, videos and traces.

For QA or staging execution, configure `BASE_URL`, `ADMIN_USERNAME` and `ADMIN_PASSWORD` as repository secrets.

The latest workflow execution for commit `fe724a6` completed successfully, with both Chromium and Firefox jobs passing.

GitHub Actions also generated four artifacts:

- Chromium HTML Report
- Firefox HTML Report
- Chromium Test Results
- Firefox Test Results

View the workflow executions:

https://github.com/Harsha-hub-ai/orangehrm-playwright/actions

---

## 7. Assessment Execution Results

The latest committed automation changes were successfully executed through GitHub Actions.

| Browser  | Execution status |
| -------- | ---------------- |
| Chromium | Passed           |
| Firefox  | Passed           |

**Latest successful commit:** `fe724a6`

**Commit message:** Enhance Playwright automation with API and RBAC coverage

Both browser jobs completed successfully in the latest workflow run.

The corresponding HTML reports and test-result artifacts are available under the GitHub Actions run.

---

## 8. Key design decisions

1. **Page Object Model with a `BasePage`.** Common UI interactions are wrapped in reusable methods, while individual page classes contain screen-specific logic.

2. **Label-based locators.** Inputs are located using their visible labels where stable attributes are unavailable.

3. **Fixtures instead of manual instantiation.** `src/fixtures/test-fixtures.ts` injects page objects into tests.

4. **Isolated browser contexts.** The setup project authenticates as Admin and stores the session. Tests requiring a different identity use isolated contexts through `src/utils/session.ts`.

5. **Generated test data.** `DataFactory` generates randomized names, IDs and usernames to reduce collisions on the shared demo instance.

6. **Independent employee lifecycle tests.** Each test creates its own data and cleans up independently, allowing tests to execute without relying on earlier test cases.

7. **Reusable test-data cleanup.** `EmployeeTestHelper` centralizes employee and ESS user creation and cleanup. Cleanup attempts are handled independently, and browser contexts are closed safely.

8. **Environment-based configuration.** `TEST_ENV` selects the appropriate environment file. Required configuration variables are validated, and credentials are not hardcoded as fallback values.

9. **Web-first assertions.** Playwright locator assertions are used to wait for expected UI conditions instead of fixed `waitForTimeout` delays.

10. **Controlled parallel execution.** Workers default to one to reduce rate-limit issues and shared-data interference on the demo environment.

---

## 9. Assumptions, limitations and deliverables

- **Application dependency:** The default target is the public OrangeHRM demo. It is shared, may be slow or temporarily unavailable, and may be periodically reset.
- **Browser scope:** Only Chromium and Firefox are configured and covered. WebKit is not included.
- **Application assumptions:** Selectors and expected behavior target OrangeHRM 5.x.
- **Test-data cleanup:** Tests attempt to remove the employee and ESS user records they create. Cleanup may be affected by application availability or interrupted execution.
- **Environment scope:** Demo, QA and staging configurations are supported, subject to valid environment credentials and application availability.
- **Deliverables:** The repository contains the Playwright TypeScript framework, UI and API test specifications, reusable utilities, environment configuration examples, GitHub Actions workflow and reporting configuration. Generated reports and test results are available as local or CI artifacts and are not committed source files.
