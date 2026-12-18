export interface Department {
  id: number;
  name: string;
  description: string | null;
}

export interface DepartmentDraft {
  id?: number;
  name: string;
  description: string;
}

export const toDraft = (department?: Department): DepartmentDraft =>
  department ? { ...department, description: department.description ?? '' } : { name: '', description: '' };
