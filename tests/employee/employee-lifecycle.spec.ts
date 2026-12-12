import { test, expect } from "../../src/fixtures/test-fixtures";
import { TAGS } from "../../src/constants/tags";
import { ROUTES } from "../../src/constants/routes";
import { DataFactory } from "../../src/utils/data-factory";
import { EmployeeTestHelper } from "../../src/utils/employee-test-helper";
import {
  EmployeeListPage,
  LoginPage,
  PersonalDetailsPage,
  SystemUsersPage,
} from "../../src/pages";
import { MESSAGES } from "../../src/constants/messages";
import { anonymousContext, loginInNewContext } from "../../src/utils/session";

test.describe(
  "Employee lifecycle",
  { tag: [TAGS.e2e, TAGS.employee, TAGS.regression] },
  () => {
    test(
      "1. admin creates a new employee",
      { tag: [TAGS.smoke, TAGS.rbac] },
      async ({ browser, addEmployeePage, personalDetailsPage }) => {
        const employee = DataFactory.employee();
        const helper = new EmployeeTestHelper(browser);

        try {
          await addEmployeePage.open();
          const empNumber = await addEmployeePage.createEmployee(employee);

          await personalDetailsPage.open(empNumber);
          await expect(personalDetailsPage.firstName).toHaveValue(
            employee.firstName,
          );
          await expect(personalDetailsPage.lastName).toHaveValue(
            employee.lastName,
          );
          await expect(personalDetailsPage.employeeId).toHaveValue(
            employee.employeeId,
          );
        } finally {
          await helper.cleanup(employee);
        }
      },
    );

    test(
      "2. new employee is searchable in the PIM list",
      { tag: TAGS.smoke },
      async ({ browser, employeeListPage }) => {
        const employee = DataFactory.employee();
        const helper = new EmployeeTestHelper(browser);

        try {
          await helper.createEmployee(employee);

          await employeeListPage.open();
          await employeeListPage.searchByEmployeeId(employee.employeeId);
          await employeeListPage.expectEmployeeListed(
            employee.employeeId,
            employee.firstName,
            employee.lastName,
          );
        } finally {
          await helper.cleanup(employee);
        }
      },
    );

    test(
      "3. admin creates an ESS login for the employee",
      { tag: [TAGS.rbac, TAGS.smoke] },
      async ({ browser, systemUsersPage, addSystemUserPage }) => {
        const employee = DataFactory.employee();
        const essUser = DataFactory.systemUser(employee, "ESS");
        const helper = new EmployeeTestHelper(browser);

        try {
          await helper.createEmployee(employee);

          await systemUsersPage.open();
          await systemUsersPage.searchByUsername(essUser.username);
          await expect(
            systemUsersPage.rowByUsername(essUser.username),
          ).toHaveCount(0);

          await addSystemUserPage.open();
          await addSystemUserPage.createUser(essUser);

          await systemUsersPage.searchByUsername(essUser.username);
          await systemUsersPage.expectUserListed(essUser.username, "ESS");
        } finally {
          await helper.cleanup(employee, essUser);
        }
      },
    );

    test(
      "4. ESS user has restricted access",
      { tag: [TAGS.rbac, TAGS.smoke] },
      async ({ browser }) => {
        const employee = DataFactory.employee();
        const essUser = DataFactory.systemUser(employee, "ESS");
        const helper = new EmployeeTestHelper(browser);
        try {
          await helper.createEmployee(employee);
          await helper.createEssUser(essUser);

          const { context, page } = await loginInNewContext(
            browser,
            essUser.username,
            essUser.password,
          );

          try {
            const details = new PersonalDetailsPage(page);

            await test.step("Logged-in identity is the employee", async () => {
              await expect(details.topBar.loggedInUserName).toContainText(
                employee.firstName,
              );
            });

            await test.step("Admin and PIM modules are hidden from the menu", async () => {
              const menu = await details.sideMenu.getVisibleItems();
              expect(menu).toContain("My Info");
              expect(menu).not.toContain("Admin");
              expect(menu).not.toContain("PIM");
            });

            await test.step("Direct navigation to Admin > Users is blocked", async () => {
              await page.goto(ROUTES.systemUsers);
              await page.waitForLoadState("domcontentloaded");
              await expect(
                page.locator(".oxd-table-filter-header-title", {
                  hasText: "System Users",
                }),
              ).toBeHidden();
              await expect(
                new SystemUsersPage(page).usernameFilter,
              ).toBeHidden();
            });

            await test.step("Direct navigation to PIM is blocked", async () => {
              await page.goto(ROUTES.employeeList);
              await page.waitForLoadState("domcontentloaded");
              await expect(
                new EmployeeListPage(page).employeeIdFilter,
              ).toBeHidden();
              await expect(
                new EmployeeListPage(page).searchButton,
              ).toBeHidden();
            });
          } finally {
            await context.close();
          }
        } finally {
          await helper.cleanup(employee, essUser);
        }
      },
    );

    test("5. admin updates the employee details", async ({
      browser,
      personalDetailsPage,
      employeeListPage,
    }) => {
      const employee = DataFactory.employee();
      const update = DataFactory.employeeUpdate();
      const helper = new EmployeeTestHelper(browser);

      try {
        const empNumber = await helper.createEmployee(employee);

        await personalDetailsPage.open(empNumber);
        await personalDetailsPage.updateDetails(update);

        await personalDetailsPage.open(empNumber);
        await personalDetailsPage.expectDetails(update);

        await employeeListPage.open();
        await employeeListPage.searchByEmployeeId(employee.employeeId);
        await employeeListPage.expectEmployeeListed(
          employee.employeeId,
          employee.firstName,
          update.lastName,
        );
      } finally {
        await helper.cleanup(employee);
      }
    });

    test(
      "6. admin deletes the ESS user and the employee",
      { tag: TAGS.rbac },
      async ({ browser, systemUsersPage, employeeListPage }) => {
        const employee = DataFactory.employee();
        const essUser = DataFactory.systemUser(employee, "ESS");
        const helper = new EmployeeTestHelper(browser);

        try {
          await helper.createEmployee(employee);
          await helper.createEssUser(essUser);

          await systemUsersPage.open();
          await systemUsersPage.searchByUsername(essUser.username);
          await systemUsersPage.deleteUser(essUser.username);
          await systemUsersPage.searchByUsername(essUser.username);
          await systemUsersPage.expectNoRecords();

          await employeeListPage.open();
          await employeeListPage.searchByEmployeeId(employee.employeeId);
          await employeeListPage.deleteEmployee(employee.employeeId);
          await employeeListPage.searchByEmployeeId(employee.employeeId);
          await employeeListPage.expectNoRecords();
        } finally {
          await helper.cleanup(employee, essUser);
        }
      },
    );

    test(
      "7. deleted user can no longer log in",
      { tag: [TAGS.rbac, TAGS.negative] },
      async ({ browser }) => {
        const employee = DataFactory.employee();
        const essUser = DataFactory.systemUser(employee, "ESS");
        const helper = new EmployeeTestHelper(browser);
        let cleanupCompleted = false;

        try {
          await helper.createEmployee(employee);
          await helper.createEssUser(essUser);

          await helper.cleanup(employee, essUser);
          cleanupCompleted = true;

          const { context, page } = await anonymousContext(browser);

          try {
            const loginPage = new LoginPage(page);
            await loginPage.open();
            await loginPage.login(essUser.username, essUser.password);
            await expect(loginPage.errorAlert).toHaveText(
              MESSAGES.invalidCredentials,
            );
            await loginPage.expectOnLoginPage();
          } finally {
            await context.close();
          }
        } finally {
          if (!cleanupCompleted) {
            await helper.cleanup(employee, essUser);
          }
        }
      },
    );
  },
);
