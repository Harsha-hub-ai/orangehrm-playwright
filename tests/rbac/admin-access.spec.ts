import { test, expect } from '../../src/fixtures/test-fixtures';
import { TAGS } from '../../src/constants/tags';

test.describe('Role-based access - Admin role', { tag: [TAGS.rbac, TAGS.regression] }, () => {
  test('admin sees administrative modules in the menu', { tag: TAGS.smoke }, async ({ dashboardPage }) => {
    await dashboardPage.open();
    const menu = await dashboardPage.sideMenu.getVisibleItems();
    expect(menu).toEqual(expect.arrayContaining(['Admin', 'PIM', 'Leave', 'My Info']));
  });

  test('admin can open User Management and PIM', async ({ systemUsersPage, employeeListPage }) => {
    await systemUsersPage.open();
    await systemUsersPage.expectHeader('Admin');

    await employeeListPage.open();
    await employeeListPage.expectHeader('PIM');
  });
});
