import { EmployeeData, EmployeeUpdateData, SystemUserData, UserRole } from '../types';

const FIRST_NAMES = ['Liam', 'Olivia', 'Noah', 'Emma', 'Ethan', 'Ava', 'Lucas', 'Mia', 'Aria', 'Leo'];
const LAST_NAMES = ['Carter', 'Hughes', 'Patel', 'Nguyen', 'Silva', 'Murphy', 'Brooks', 'Reyes'];
const MIDDLE_NAMES = ['James', 'Rose', 'Kai', 'Jade', 'Lee'];

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

/** Lowercase letters only - keeps names realistic and searchable. */
export function randomLetters(length = 6): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

/** OrangeHRM Employee Id allows max 10 characters. */
export function uniqueEmployeeId(): string {
  return `${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;
}

/**
 * Test data builders. Every value carries a random suffix so runs never collide
 * on a shared environment (the public demo is used by many people at once).
 */
export const DataFactory = {
  employee(overrides: Partial<EmployeeData> = {}): EmployeeData {
    return {
      firstName: `${pick(FIRST_NAMES)}${randomLetters(5)}`,
      middleName: pick(MIDDLE_NAMES),
      lastName: `${pick(LAST_NAMES)}qa`,
      employeeId: uniqueEmployeeId(),
      ...overrides,
    };
  },

  employeeUpdate(overrides: Partial<EmployeeUpdateData> = {}): EmployeeUpdateData {
    return {
      lastName: `Updated${randomLetters(4)}`,
      otherId: `OID-${randomLetters(4).toUpperCase()}`,
      driversLicense: `DL${Date.now().toString().slice(-7)}`,
      maritalStatus: 'Married',
      ...overrides,
    };
  },

  systemUser(employee: EmployeeData, role: UserRole = 'ESS', overrides: Partial<SystemUserData> = {}): SystemUserData {
    return {
      role,
      status: 'Enabled',
      employeeName: employee.firstName,
      username: `qa.${employee.firstName.toLowerCase()}.${randomLetters(3)}`,
      password: `Qa@${randomLetters(4)}${Math.floor(Math.random() * 900 + 100)}X`,
      ...overrides,
    };
  },
};
