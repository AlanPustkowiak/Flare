import { Employee } from './employee';

export const employee: Employee = {
  id: 1,
  firstName: 'Jan',
  lastName: 'Kowalski',
  email: 'jan@flare.pl',
  phone: null,
  jobTitle: 'Developer',
  dateOfBirth: null,
  department: { id: 1, name: 'IT', description: null, head: null },
  manager: null,
  workLocation: null,
  hireDate: '2025-03-01',
  status: 'ON_LEAVE',
};
