import { test as setup } from '@playwright/test';
import { ENV } from '../../config/environment';
import { ADMIN_STORAGE_STATE } from '../../src/constants/paths';
import { LoginPage } from '../../src/pages/LoginPage';
import { DashboardPage } from '../../src/pages/DashboardPage';
import { logger } from '../../src/utils/logger';

/**
 * Logs in once as Admin and saves the session. All browser projects depend on
 * this, so specs start already authenticated (faster, less flaky).
 */
setup('authenticate as admin', async ({ page }) => {
  logger.info(`Authenticating as admin on ${ENV.baseURL} (env: ${ENV.name})`);
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(ENV.adminUsername, ENV.adminPassword);
  await new DashboardPage(page).expectLoaded();
  await page.context().storageState({ path: ADMIN_STORAGE_STATE });
});
