import { Locator, Page, expect } from '@playwright/test';
import { SideMenu } from '../components/SideMenu';
import { TopBar } from '../components/TopBar';
import { exactText } from '../utils/string';

/**
 * Base class for every page object. Holds shared components and the
 * OrangeHRM-specific widget helpers (label-based inputs, custom dropdowns,
 * autocompletes, toasts, loaders) so concrete pages stay small.
 */
export abstract class BasePage {
  readonly sideMenu: SideMenu;
  readonly topBar: TopBar;

  constructor(protected readonly page: Page) {
    this.sideMenu = new SideMenu(page);
    this.topBar = new TopBar(page);
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.waitForLoaders();
  }

  /** Waits for OrangeHRM spinners / form loaders to disappear. */
  async waitForLoaders(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.locator('.oxd-loading-spinner')).toHaveCount(0, { timeout: 30_000 });
    await expect(this.page.locator('.oxd-form-loader')).toHaveCount(0, { timeout: 30_000 });
  }

  /** The `.oxd-input-group` container whose label matches exactly. */
  protected fieldGroup(label: string): Locator {
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('label', { hasText: exactText(label) }) });
  }

  protected inputByLabel(label: string): Locator {
    return this.fieldGroup(label).locator('input');
  }

  /** OrangeHRM custom <div> select. */
  protected async selectDropdown(label: string, option: string): Promise<void> {
    await this.fieldGroup(label).locator('.oxd-select-text').click();
    await this.page
      .locator('.oxd-select-dropdown .oxd-select-option', { hasText: exactText(option) })
      .first()
      .click();
    await expect(this.fieldGroup(label).locator('.oxd-select-text-input')).toHaveText(option);
  }

  /** OrangeHRM autocomplete ("Type for hints..."). */
  protected async selectAutocomplete(label: string, typeText: string, optionText = typeText): Promise<void> {
    const input = this.fieldGroup(label).locator('input');
    await input.fill(typeText);
    const option = this.page.locator('.oxd-autocomplete-option', { hasText: optionText }).first();
    await expect(option).toBeVisible({ timeout: 20_000 });
    await option.click();
  }

  async expectToast(message: string): Promise<void> {
    await expect(this.page.locator('.oxd-toast', { hasText: message }).first()).toBeVisible();
  }

  async expectHeader(title: string): Promise<void> {
    await expect(this.topBar.headerTitle).toHaveText(title);
  }
}
