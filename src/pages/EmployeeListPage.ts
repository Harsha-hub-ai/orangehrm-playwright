import { Locator, Page, Response, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES } from '../constants/routes';
import { MESSAGES } from '../constants/messages';
import { step } from '../utils/step';

export class EmployeeListPage extends BasePage {
  readonly employeeIdFilter: Locator;
  readonly searchButton: Locator;
  readonly resultRows: Locator;
  readonly confirmDeleteButton: Locator;
  private initialEmployeeListRequestCompletion?: Promise<void>;

  constructor(page: Page) {
    super(page);
    this.employeeIdFilter = this.inputByLabel('Employee Id');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resultRows = page.locator('.oxd-table-body .oxd-table-card');
    this.confirmDeleteButton = page.locator('.oxd-dialog-sheet button', { hasText: 'Yes, Delete' });
  }

  async open(): Promise<void> {
    const initialResponsePromise = this.waitForEmployeeListResponse();
    const completion = initialResponsePromise.then(async (response) => {
      const error = await response.finished();
      if (error) throw error;
      expect(response.ok()).toBeTruthy();
    });

    void completion.catch(() => undefined);
    this.initialEmployeeListRequestCompletion = completion;

    try {
      await this.goto(ROUTES.employeeList);
      await expect(this.employeeIdFilter).toBeVisible();
    } catch (error) {
      if (this.initialEmployeeListRequestCompletion === completion) {
        this.initialEmployeeListRequestCompletion = undefined;
      }
      throw error;
    }
  }

  // The trace shows one initial unfiltered request per Employee List navigation.
  private waitForEmployeeListResponse(employeeId?: string): Promise<Response> {
    return this.page.waitForResponse((response) => {
      const request = response.request();
      const url = new URL(response.url());

      return request.method() === 'GET'
        && request.frame() === this.page.mainFrame()
        && url.pathname === '/web/index.php/api/v2/pim/employees'
        && (employeeId === undefined
          ? !url.searchParams.has('employeeId')
          : url.searchParams.get('employeeId') === employeeId);
    });
  }

  rowByEmployeeId(employeeId: string): Locator {
    return this.resultRows.filter({ has: this.page.getByText(employeeId, { exact: true }) });
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await step(`Search employee by Id ${employeeId}`, async () => {
      await this.employeeIdFilter.fill(employeeId);
      const responsePromise = this.waitForEmployeeListResponse(employeeId);
      await this.initialEmployeeListRequestCompletion;
      await this.searchButton.click();

      const response = await responsePromise;
      expect(response.ok()).toBeTruthy();

      const body: unknown = await response.json();
      expect(body).toMatchObject({ data: expect.any(Array) });
      const employees = (body as { data: unknown[] }).data;
      expect(employees.every((employee) => (
        typeof employee === 'object'
        && employee !== null
        && 'employeeId' in employee
        && employee.employeeId === employeeId
      ))).toBeTruthy();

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
