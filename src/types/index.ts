export type UserRole = 'Admin' | 'ESS';
export type UserStatus = 'Enabled' | 'Disabled';

export interface EmployeeData {
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
}

export interface EmployeeUpdateData {
  lastName: string;
  otherId: string;
  driversLicense: string;
  maritalStatus: 'Single' | 'Married' | 'Other';
}

export interface SystemUserData {
  role: UserRole;
  status: UserStatus;
  employeeName: string; // text typed into the "Employee Name" autocomplete
  username: string;
  password: string;
}
