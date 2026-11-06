import { Locator, Page, expect } from '@playwright/test';
import { exactText } from '../utils/string';

/** Left navigation menu - shared by every authenticated page. */
export class SideMenu {
  private readonly items: Locator;

  constructor(private readonly page: Page) {
    this.items = page.locator('.oxd-main-menu .oxd-main-menu-item');
  }

  item(name: string): Locator {
    return this.items.filter({ has: this.page.locator('span', { hasText: exactText(name) }) });
  }

  async navigateTo(name: string): Promise<void> {
    await this.item(name).click();
  }

  async getVisibleItems(): Promise<string[]> {
    await expect(this.items.first()).toBeVisible();
    const texts = await this.items.locator('span').allTextContents();
    return texts.map((t) => t.trim()).filter(Boolean);
  }
}
