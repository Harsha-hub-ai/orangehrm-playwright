import { test as base, expect } from '@playwright/test';
import {
  AddEmployeePage,
  AddSystemUserPage,
  DashboardPage,
  EmployeeListPage,
  LoginPage,
  PersonalDetailsPage,
  SystemUsersPage,
} from '../pages';

type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  addEmployeePage: AddEmployeePage;
  personalDetailsPage: PersonalDetailsPage;
  employeeListPage: EmployeeListPage;
  systemUsersPage: SystemUsersPage;
  addSystemUserPage: AddSystemUserPage;
};

/**
 * Tests import `test` from here instead of @playwright/test, and receive
 * ready-made page objects as fixtures - no `new XPage(page)` in specs.
 */
export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  addEmployeePage: async ({ page }, use) => use(new AddEmployeePage(page)),
  personalDetailsPage: async ({ page }, use) => use(new PersonalDetailsPage(page)),
  employeeListPage: async ({ page }, use) => use(new EmployeeListPage(page)),
  systemUsersPage: async ({ page }, use) => use(new SystemUsersPage(page)),
  addSystemUserPage: async ({ page }, use) => use(new AddSystemUserPage(page)),
});

export { expect };
