import type { BrowserContext } from '@playwright/test';
import { test, expect } from '../../src/fixtures/test-fixtures';
import { TAGS } from '../../src/constants/tags';
import { ROUTES } from '../../src/constants/routes';
import { DataFactory } from '../../src/utils/data-factory';
import { adminContext, anonymousContext, loginInNewContext } from '../../src/utils/session';
import { EmployeeListPage, LoginPage, PersonalDetailsPage, SystemUsersPage } from '../../src/pages';
import { MESSAGES } from '../../src/constants/messages';
import { logger } from '../../src/utils/logger';

/**
 * Full employee lifecycle: create -> verify -> grant ESS login -> validate role
 * -> update -> delete. Steps depend on each other, so the describe runs serially
 * and a failure skips the remaining steps (afterAll still cleans up).
 */
test.describe.configure({ mode: 'serial' });

test.describe('Employee lifecycle', { tag: [TAGS.e2e, TAGS.employee, TAGS.regression] }, () => {
  const employee = DataFactory.employee();
  const essUser = DataFactory.systemUser(employee, 'ESS');
  const update = DataFactory.employeeUpdate();

  let empNumber = '';
  let employeeExists = false;
  let userExists = false;

  test('1. admin creates a new employee', { tag: [TAGS.smoke, TAGS.rbac] }, async ({ addEmployeePage, employeeListPage, personalDetailsPage }) => {
    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await expect(employeeListPage.rowByEmployeeId(employee.employeeId)).toHaveCount(0);

    await addEmployeePage.open();
    employeeExists = true;
    empNumber = await addEmployeePage.createEmployee(employee);
    logger.info(`Created employee ${employee.firstName} (Id ${employee.employeeId}, empNumber ${empNumber})`);

    await personalDetailsPage.open(empNumber);
    await expect(personalDetailsPage.firstName).toHaveValue(employee.firstName);
    await expect(personalDetailsPage.lastName).toHaveValue(employee.lastName);
    await expect(personalDetailsPage.employeeId).toHaveValue(employee.employeeId);
  });

  test('2. new employee is searchable in the PIM list', { tag: TAGS.smoke }, async ({ employeeListPage }) => {
    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.expectEmployeeListed(employee.employeeId, employee.firstName, employee.lastName);
  });

  test('3. admin creates an ESS login for the employee', { tag: [TAGS.rbac, TAGS.smoke] }, async ({ addSystemUserPage, systemUsersPage }) => {
    await systemUsersPage.open();
    await systemUsersPage.searchByUsername(essUser.username);
    await expect(systemUsersPage.rowByUsername(essUser.username)).toHaveCount(0);

    await addSystemUserPage.open();
    userExists = true;
    await addSystemUserPage.createUser(essUser);

    await systemUsersPage.searchByUsername(essUser.username);
    await systemUsersPage.expectUserListed(essUser.username, 'ESS');
  });

  test('4. ESS user has restricted access', { tag: [TAGS.rbac, TAGS.smoke] }, async ({ browser }) => {
    const { context, page } = await loginInNewContext(browser, essUser.username, essUser.password);
    try {
      const details = new PersonalDetailsPage(page);

      await test.step('Logged-in identity is the employee', async () => {
        await expect(details.topBar.loggedInUserName).toContainText(employee.firstName);
      });

      await test.step('Admin and PIM modules are hidden from the menu', async () => {
        const menu = await details.sideMenu.getVisibleItems();
        expect(menu).toContain('My Info');
        expect(menu).not.toContain('Admin');
        expect(menu).not.toContain('PIM');
      });

      await test.step('Direct navigation to Admin > Users is blocked', async () => {
        await page.goto(ROUTES.systemUsers);
        await page.waitForLoadState('domcontentloaded');
        await expect(page.locator('.oxd-table-filter-header-title', { hasText: 'System Users' })).toBeHidden();
        await expect(new SystemUsersPage(page).usernameFilter).toBeHidden();
      });
    } finally {
      await context.close();
    }
  });

  test('5. admin updates the employee details', async ({ personalDetailsPage, employeeListPage }) => {
    await personalDetailsPage.open(empNumber);
    await personalDetailsPage.updateDetails(update);

    // Reload to prove the change was persisted, not just shown in the form
    await personalDetailsPage.open(empNumber);
    await personalDetailsPage.expectDetails(update);

    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.expectEmployeeListed(employee.employeeId, employee.firstName, update.lastName);
  });

  test('6. admin deletes the ESS user and the employee', { tag: TAGS.rbac }, async ({ systemUsersPage, employeeListPage }) => {
    await systemUsersPage.open();
    await systemUsersPage.searchByUsername(essUser.username);
    await systemUsersPage.deleteUser(essUser.username);
    userExists = false;
    await systemUsersPage.searchByUsername(essUser.username);
    await systemUsersPage.expectNoRecords();

    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.deleteEmployee(employee.employeeId);
    employeeExists = false;
    await employeeListPage.searchByEmployeeId(employee.employeeId);
    await employeeListPage.expectNoRecords();
  });

  test('7. deleted user can no longer log in', { tag: [TAGS.rbac, TAGS.negative] }, async ({ browser }) => {
    const { context, page } = await anonymousContext(browser);
    try {
      const loginPage = new LoginPage(page);
      await loginPage.open();
      await loginPage.login(essUser.username, essUser.password);
      await expect(loginPage.errorAlert).toHaveText(MESSAGES.invalidCredentials);
      await loginPage.expectOnLoginPage();
    } finally {
      await context.close();
    }
  });

  /** Best-effort cleanup so failed runs don't leave data behind. */
  test.afterAll(async ({ browser }) => {
    if (!userExists && !employeeExists) return;
    logger.warn('Lifecycle did not finish - cleaning up leftover test data');
    let context: BrowserContext | undefined;
    let cleanupError: unknown;
    let hasCleanupError = false;
    let contextCloseError: unknown;
    let hasContextCloseError = false;
    try {
      const session = await adminContext(browser);
      context = session.context;
      const { page } = session;

      if (userExists) {
        const users = new SystemUsersPage(page);
        await users.open();
        await users.searchByUsername(essUser.username);
        if (await users.rowByUsername(essUser.username).count()) await users.deleteUser(essUser.username);
      }
      if (employeeExists) {
        const list = new EmployeeListPage(page);
        await list.open();
        await list.searchByEmployeeId(employee.employeeId);
        if (await list.rowByEmployeeId(employee.employeeId).count()) await list.deleteEmployee(employee.employeeId);
      }
    } catch (error) {
      logger.error('Cleanup failed', error);
      cleanupError = error;
      hasCleanupError = true;
    } finally {
      if (context) {
        try {
          await context.close();
        } catch (error) {
          logger.error('Failed to close cleanup context', error);
          contextCloseError = error;
          hasContextCloseError = true;
        }
      }
    }
    if (hasCleanupError) throw cleanupError;
    if (hasContextCloseError) throw contextCloseError;
  });
});
