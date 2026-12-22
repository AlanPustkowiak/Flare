import { EmployeeSummary } from '../employees/employee';

export interface RoleSummary {
  id: number;
  name: string;
  systemAdmin: boolean;
}

export interface Account {
  id: number;
  employee: EmployeeSummary | null;
  email: string;
  roles: RoleSummary[];
  enabled: boolean;
  mustChangePassword: boolean;
  locked: boolean;
  lastLoginAt: string | null;
}

export interface AvailableEmployee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
}

export interface AccountFilter {
  query: string;
  enabled: boolean | null;
  roleId: number | null;
}

export interface CreateAccountPayload {
  employeeId: number;
  roleIds: number[];
  temporaryPassword: string;
}

export interface UpdateAccountPayload {
  roleIds: number[];
  enabled: boolean;
}

export const accountDisplayName = (account: Account): string =>
  account.employee ? `${account.employee.firstName} ${account.employee.lastName}` : 'Administrator (konto techniczne)';
