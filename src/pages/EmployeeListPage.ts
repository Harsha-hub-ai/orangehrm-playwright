import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES } from '../constants/routes';
import { MESSAGES } from '../constants/messages';
import { step } from '../utils/step';

export class EmployeeListPage extends BasePage {
  readonly employeeIdFilter: Locator;
  readonly searchButton: Locator;
  readonly resultRows: Locator;
  readonly confirmDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    this.employeeIdFilter = this.inputByLabel('Employee Id');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resultRows = page.locator('.oxd-table-body .oxd-table-card');
    this.confirmDeleteButton = page.locator('.oxd-dialog-sheet button', { hasText: 'Yes, Delete' });
  }

  async open(): Promise<void> {
    await this.goto(ROUTES.employeeList);
    await expect(this.employeeIdFilter).toBeVisible();
  }

  rowByEmployeeId(employeeId: string): Locator {
    return this.resultRows.filter({ hasText: employeeId });
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await step(`Search employee by Id ${employeeId}`, async () => {
      await this.employeeIdFilter.fill(employeeId);
      await this.searchButton.click();
      await this.waitForLoaders();
    });
  }

  async expectEmployeeListed(employeeId: string, firstName: string, lastName: string): Promise<void> {
    const row = this.rowByEmployeeId(employeeId);
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(firstName);
    await expect(row).toContainText(lastName);
  }

  async deleteEmployee(employeeId: string): Promise<void> {
    await step(`Delete employee ${employeeId}`, async () => {
      const row = this.rowByEmployeeId(employeeId);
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
