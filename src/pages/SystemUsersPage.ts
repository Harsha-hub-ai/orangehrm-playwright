import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES } from '../constants/routes';
import { MESSAGES } from '../constants/messages';
import { UserRole } from '../types';
import { step } from '../utils/step';

/** Admin > User Management > Users */
export class SystemUsersPage extends BasePage {
  readonly usernameFilter: Locator;
  readonly searchButton: Locator;
  readonly addButton: Locator;
  readonly resultRows: Locator;
  readonly confirmDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameFilter = this.inputByLabel('Username');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.resultRows = page.locator('.oxd-table-body .oxd-table-card');
    this.confirmDeleteButton = page.locator('.oxd-dialog-sheet button', { hasText: 'Yes, Delete' });
  }

  async open(): Promise<void> {
    await this.goto(ROUTES.systemUsers);
    await expect(this.usernameFilter).toBeVisible();
  }

  rowByUsername(username: string): Locator {
    return this.resultRows.filter({ has: this.page.getByText(username, { exact: true }) });
  }

  async searchByUsername(username: string): Promise<void> {
    await step(`Search system user "${username}"`, async () => {
      await this.usernameFilter.fill(username);
      await this.searchButton.click();
      await this.waitForLoaders();
    });
  }

  async expectUserListed(username: string, role: UserRole, status = 'Enabled'): Promise<void> {
    const row = this.rowByUsername(username);
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(role);
    await expect(row).toContainText(status);
  }

  async deleteUser(username: string): Promise<void> {
    await step(`Delete system user "${username}"`, async () => {
      const row = this.rowByUsername(username);
      await expect(row).toHaveCount(1);
      await row.locator('button:has(i.bi-trash)').click();
      await this.confirmDeleteButton.click();
      await this.expectToast(MESSAGES.deleted);
      await this.waitForLoaders();
    });
  }

  async expectNoRecords(): Promise<void> {
    await expect(this.page.getByText(MESSAGES.noRecords).first()).toBeVisible();
    await expect(this.resultRows).toHaveCount(0);
  }
}
