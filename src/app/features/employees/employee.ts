import { formatDate } from '@angular/common';
import { Department } from '../departments/department';

export type EmployeeStatus = 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';

export const employeeStatusLabels: Record<EmployeeStatus, string> = {
  ACTIVE: 'Aktywny',
  ON_LEAVE: 'Na urlopie',
  TERMINATED: 'Zwolniony',
};

export interface EmployeeFilter {
  query: string;
  status: EmployeeStatus | null;
  departmentId: number | null;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  jobTitle: string;
  dateOfBirth: string | null;
  department: Department;
  workLocation: string | null;
  hireDate: string | null;
  status: EmployeeStatus;
}

export type EmployeeDraft = Omit<Employee, 'id' | 'department' | 'phone' | 'workLocation'> & {
  id?: number;
  department: Department | null;
  phone: string;
  workLocation: string;
};

export const toDraft = (employee?: Employee): EmployeeDraft =>
  employee
    ? { ...employee, phone: employee.phone ?? '', workLocation: employee.workLocation ?? '' }
    : {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        jobTitle: '',
        dateOfBirth: null,
        department: null,
        workLocation: '',
        hireDate: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
        status: 'ACTIVE',
      };
