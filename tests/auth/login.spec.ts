import { test, expect } from '../../src/fixtures/test-fixtures';
import { ENV } from '../../config/environment';
import { MESSAGES } from '../../src/constants/messages';
import { TAGS } from '../../src/constants/tags';

// Authentication tests must start logged out.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', { tag: [TAGS.auth, TAGS.regression] }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('admin can log in with valid credentials', { tag: TAGS.smoke }, async ({ loginPage, dashboardPage }) => {
    await loginPage.login(ENV.adminUsername, ENV.adminPassword);
    await dashboardPage.expectLoaded();
    await expect(dashboardPage.topBar.loggedInUserName).toBeVisible();
  });

  test('login fails with invalid password', { tag: TAGS.negative }, async ({ loginPage }) => {
    await loginPage.login(ENV.adminUsername, 'wrong-password-123');
    await expect(loginPage.errorAlert).toHaveText(MESSAGES.invalidCredentials);
    await loginPage.expectOnLoginPage();
  });

  test('login fails with unknown username', { tag: TAGS.negative }, async ({ loginPage }) => {
    await loginPage.login('no_such_user_qa', ENV.adminPassword);
    await expect(loginPage.errorAlert).toHaveText(MESSAGES.invalidCredentials);
  });

  test('required validation is shown for empty fields', { tag: TAGS.negative }, async ({ loginPage }) => {
    await loginPage.loginButton.click();
    await expect(loginPage.fieldErrors).toHaveCount(2);
    await expect(loginPage.fieldErrors.first()).toHaveText(MESSAGES.required);
  });

  test('user can log out', { tag: TAGS.smoke }, async ({ loginPage, dashboardPage, page }) => {
    await loginPage.login(ENV.adminUsername, ENV.adminPassword);
    await dashboardPage.expectLoaded();
    await dashboardPage.topBar.logout();
    await loginPage.expectOnLoginPage();

    // Protected page must redirect back to login after logout
    await page.goto('/web/index.php/dashboard/index');
    await loginPage.expectOnLoginPage();
  });
});
