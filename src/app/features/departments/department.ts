import { EmployeeSummary } from '../employees/employee';

export interface Department {
  id: number;
  name: string;
  description: string | null;
  head: EmployeeSummary | null;
}

export interface DepartmentDraft {
  id?: number;
  name: string;
  description: string;
  head: EmployeeSummary | null;
}

export const toDraft = (department?: Department): DepartmentDraft =>
  department ? { ...department, description: department.description ?? '' } : { name: '', description: '', head: null };
