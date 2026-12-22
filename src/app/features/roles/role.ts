import { Permission } from '../../core/auth/auth';

export interface PermissionInfo {
  code: Permission;
  group: string;
  label: string;
  description: string;
}

export interface Role {
  id: number;
  name: string;
  description: string | null;
  systemAdmin: boolean;
  permissions: Permission[];
  accountCount: number;
}

export interface RoleDraft {
  id?: number;
  name: string;
  description: string;
  permissions: Permission[];
}

export const toDraft = (role?: Role): RoleDraft =>
  role
    ? {
        id: role.id,
        name: role.name,
        description: role.description ?? '',
        permissions: [...role.permissions],
      }
    : { name: '', description: '', permissions: [] };
