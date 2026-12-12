import { Browser, BrowserContext, Page } from "@playwright/test";
import { ENV } from "../../config/environment";
import { ADMIN_STORAGE_STATE } from "../constants/paths";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { logger } from "./logger";

export interface Session {
  context: BrowserContext;
  page: Page;
}

/** Fresh, logged-out browser context. */
export async function anonymousContext(browser: Browser): Promise<Session> {
  const context = await browser.newContext({
    baseURL: ENV.baseURL,
    storageState: { cookies: [], origins: [] },
  });
  const page = await context.newPage();
  return { context, page };
}

/** Fresh, isolated browser context logged in as any user (e.g. an ESS user). */

/** Fresh, isolated browser context logged in as any user (e.g. an ESS user). */
export async function loginInNewContext(
  browser: Browser,
  username: string,
  password: string,
): Promise<Session> {
  const { context, page } = await anonymousContext(browser);

  try {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(username, password);
    await new DashboardPage(page).expectLoaded();

    return { context, page };
  } catch (error) {
    try {
      await context.close();
    } catch (closeError) {
      logger.error(
        "Failed to close browser context after login failed",
        closeError,
      );
    }

    throw error;
  }
}

/** New context re-using the saved admin session (used for cleanup hooks). */
export async function adminContext(browser: Browser): Promise<Session> {
  const context = await browser.newContext({
    baseURL: ENV.baseURL,
    storageState: ADMIN_STORAGE_STATE,
  });
  try {
    const page = await context.newPage();
    return { context, page };
  } catch (error) {
    try {
      await context.close();
    } catch (closeError) {
      logger.error(
        "Failed to close browser context after page creation failed",
        closeError,
      );
    }
    throw error;
  }
}
