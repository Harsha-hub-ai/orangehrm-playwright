import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES } from '../constants/routes';
import { MESSAGES } from '../constants/messages';
import { SystemUserData } from '../types';
import { step } from '../utils/step';

/** Admin > User Management > Add User */
export class AddSystemUserPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.goto(ROUTES.addSystemUser);
    await expect(this.fieldGroup('User Role')).toBeVisible();
  }

  async createUser(user: SystemUserData): Promise<void> {
    await step(`Create ${user.role} system user "${user.username}"`, async () => {
      await this.selectDropdown('User Role', user.role);
      await this.selectAutocomplete('Employee Name', user.employeeName);
      await this.selectDropdown('Status', user.status);
      await this.inputByLabel('Username').fill(user.username);
      await this.inputByLabel('Password').fill(user.password);
      await this.inputByLabel('Confirm Password').fill(user.password);
      // Username uniqueness is validated asynchronously - make sure no error is shown.
      await expect(this.fieldGroup('Username').locator('.oxd-input-field-error-message')).toHaveCount(0);
      await this.page.locator('button[type="submit"]').click();
      await this.expectToast(MESSAGES.saved);
      await this.page.waitForURL(/\/admin\/viewSystemUsers/);
    });
  }
}
