import { Locator, Page } from '@playwright/test';

/** Header with breadcrumb title and user dropdown. */
export class TopBar {
  readonly headerTitle: Locator;
  readonly userDropdown: Locator;
  readonly loggedInUserName: Locator;

  constructor(private readonly page: Page) {
    this.headerTitle = page.locator('.oxd-topbar-header-breadcrumb h6').first();
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.loggedInUserName = page.locator('.oxd-userdropdown-name');
  }

  async logout(): Promise<void> {
    await this.userDropdown.click();
    await this.page.getByRole('menuitem', { name: 'Logout' }).click();
    await this.page.waitForURL(/\/auth\/login/);
  }
}
