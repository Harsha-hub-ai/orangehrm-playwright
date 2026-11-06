/** Application routes, relative to BASE_URL */
const APP = '/web/index.php';

export const ROUTES = {
  login: `${APP}/auth/login`,
  dashboard: `${APP}/dashboard/index`,
  employeeList: `${APP}/pim/viewEmployeeList`,
  addEmployee: `${APP}/pim/addEmployee`,
  personalDetails: (empNumber: string) => `${APP}/pim/viewPersonalDetails/empNumber/${empNumber}`,
  systemUsers: `${APP}/admin/viewSystemUsers`,
  addSystemUser: `${APP}/admin/saveSystemUser`,
} as const;
