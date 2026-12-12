import type { Browser } from "@playwright/test";
import { adminContext } from "./session";
import {
  AddEmployeePage,
  AddSystemUserPage,
  EmployeeListPage,
  SystemUsersPage,
} from "../pages";
import type { EmployeeData, SystemUserData } from "../types";
import { logger } from "./logger";

export class EmployeeTestHelper {
  constructor(private readonly browser: Browser) {}

  async createEmployee(employee: EmployeeData): Promise<string> {
    const { context, page } = await adminContext(this.browser);

    try {
      const addEmployeePage = new AddEmployeePage(page);
      await addEmployeePage.open();
      return await addEmployeePage.createEmployee(employee);
    } finally {
      await context.close();
    }
  }

  async createEssUser(user: SystemUserData): Promise<void> {
    const { context, page } = await adminContext(this.browser);

    try {
      const addSystemUserPage = new AddSystemUserPage(page);
      await addSystemUserPage.open();
      await addSystemUserPage.createUser(user);
    } finally {
      await context.close();
    }
  }

  async cleanup(employee: EmployeeData, user?: SystemUserData): Promise<void> {
    const { context, page } = await adminContext(this.browser);

    let userCleanupError: unknown;
    let employeeCleanupError: unknown;

    try {
      if (user) {
        try {
          const systemUsersPage = new SystemUsersPage(page);
          await systemUsersPage.open();
          await systemUsersPage.searchByUsername(user.username);

          if (await systemUsersPage.rowByUsername(user.username).count()) {
            await systemUsersPage.deleteUser(user.username);
          }
        } catch (error) {
          userCleanupError = error;
          logger.error(`ESS user cleanup failed for ${user.username}`, error);
        }
      }

      try {
        const employeeListPage = new EmployeeListPage(page);
        await employeeListPage.open();
        await employeeListPage.searchByEmployeeId(employee.employeeId);

        if (
          await employeeListPage.rowByEmployeeId(employee.employeeId).count()
        ) {
          await employeeListPage.deleteEmployee(employee.employeeId);
        }
      } catch (error) {
        employeeCleanupError = error;
        logger.error(
          `Employee cleanup failed for ${employee.employeeId}`,
          error,
        );
      }
    } finally {
      await context.close();
    }

    if (userCleanupError || employeeCleanupError) {
      throw new Error(
        `Cleanup incomplete for employee ${employee.employeeId}. ` +
          `ESS user cleanup: ${userCleanupError ? "failed" : "passed"}. ` +
          `Employee cleanup: ${employeeCleanupError ? "failed" : "passed"}.`,
        { cause: userCleanupError ?? employeeCleanupError },
      );
    }

    logger.info(`Test data cleanup completed for ${employee.employeeId}`);
  }
}
