import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES } from '../constants/routes';
import { MESSAGES } from '../constants/messages';
import { EmployeeUpdateData } from '../types';
import { step } from '../utils/step';

export class PersonalDetailsPage extends BasePage {
  readonly form: Locator;
  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly employeeId: Locator;
  readonly otherId: Locator;
  readonly driversLicense: Locator;
  readonly maritalStatus: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.locator('input[name="firstName"]');
    this.middleName = page.locator('input[name="middleName"]');
    this.lastName = page.locator('input[name="lastName"]');
    // The page has several forms; scope to the one containing the name fields.
    this.form = page.locator('form').filter({ has: this.firstName });
    this.employeeId = this.inputByLabel('Employee Id');
    this.otherId = this.inputByLabel('Other Id');
    this.driversLicense = this.inputByLabel("Driver's License Number");
    this.maritalStatus = this.fieldGroup('Marital Status').locator('.oxd-select-text-input');
    this.saveButton = this.form.locator('button[type="submit"]');
  }

  async open(empNumber: string): Promise<void> {
    await this.goto(ROUTES.personalDetails(empNumber));
    await expect(this.firstName).toBeVisible();
    await expect(this.firstName).not.toHaveValue('');
  }

  async updateDetails(data: EmployeeUpdateData): Promise<void> {
    await step('Update employee personal details', async () => {
      await this.lastName.fill(data.lastName);
      await this.otherId.fill(data.otherId);
      await this.driversLicense.fill(data.driversLicense);
      await this.selectDropdown('Marital Status', data.maritalStatus);
      await this.saveButton.click();
      await this.expectToast(MESSAGES.updated);
      await this.waitForLoaders();
    });
  }

  async expectDetails(data: EmployeeUpdateData): Promise<void> {
    await expect(this.lastName).toHaveValue(data.lastName);
    await expect(this.otherId).toHaveValue(data.otherId);
    await expect(this.driversLicense).toHaveValue(data.driversLicense);
    await expect(this.maritalStatus).toHaveText(data.maritalStatus);
  }
}
