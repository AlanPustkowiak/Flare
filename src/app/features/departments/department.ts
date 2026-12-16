export interface Department {
  id: number;
  name: string;
  description: string | null;
}

export interface DepartmentDraft {
  name: string;
  description: string;
}
