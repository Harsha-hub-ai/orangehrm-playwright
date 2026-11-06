import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES } from '../constants/routes';
import { MESSAGES } from '../constants/messages';
import { EmployeeData } from '../types';
import { step } from '../utils/step';

export class AddEmployeePage extends BasePage {
  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly employeeId: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.locator('input[name="firstName"]');
    this.middleName = page.locator('input[name="middleName"]');
    this.lastName = page.locator('input[name="lastName"]');
    this.employeeId = this.inputByLabel('Employee Id');
    this.saveButton = page.locator('button[type="submit"]');
  }

  async open(): Promise<void> {
    await this.goto(ROUTES.addEmployee);
    await expect(this.firstName).toBeVisible();
  }

  /** Creates the employee and returns the internal empNumber from the redirect URL. */
  async createEmployee(employee: EmployeeData): Promise<string> {
    return step(`Create employee ${employee.firstName} ${employee.lastName}`, async () => {
      await this.firstName.fill(employee.firstName);
      await this.middleName.fill(employee.middleName);
      await this.lastName.fill(employee.lastName);
      // The app pre-fills an auto Id asynchronously - wait for it, then override.
      await expect(this.employeeId).not.toHaveValue('');
      await this.employeeId.fill(employee.employeeId);
      await this.saveButton.click();
      await this.expectToast(MESSAGES.saved);
      await this.page.waitForURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
      const empNumber = this.page.url().match(/empNumber\/(\d+)/)?.[1];
      if (!empNumber) throw new Error(`Could not read empNumber from ${this.page.url()}`);
      return empNumber;
    });
  }
}
