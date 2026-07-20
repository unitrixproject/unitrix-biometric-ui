import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface Role {
  id: string;
  name: string;
  isSystemRole: boolean;
  permissionKeys: string[];
}

export interface RoleCreatePayload {
  name: string;
  permissionKeys: string[];
}

export interface RoleUpdatePayload {
  name?: string;
  permissionKeys?: string[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  roleId: string | null;
  roleName: string | null;
}

export interface UserCreatePayload {
  name: string;
  email: string;
  password: string;
  roleId: string;
}

export interface UserUpdatePayload {
  roleId?: string;
  isActive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class RolesService {
  constructor(private readonly http: HttpClient) {}

  listRoles(): Promise<Role[]> {
    return firstValueFrom(this.http.get<Role[]>(`${API_BASE_URL}/roles`));
  }

  createRole(payload: RoleCreatePayload): Promise<Role> {
    return firstValueFrom(this.http.post<Role>(`${API_BASE_URL}/roles`, payload));
  }

  updateRole(id: string, payload: RoleUpdatePayload): Promise<Role> {
    return firstValueFrom(this.http.patch<Role>(`${API_BASE_URL}/roles/${id}`, payload));
  }

  listUsers(): Promise<UserAccount[]> {
    return firstValueFrom(this.http.get<UserAccount[]>(`${API_BASE_URL}/roles/users`));
  }

  createUser(payload: UserCreatePayload): Promise<UserAccount> {
    return firstValueFrom(this.http.post<UserAccount>(`${API_BASE_URL}/roles/users`, payload));
  }

  updateUser(id: string, payload: UserUpdatePayload): Promise<UserAccount> {
    return firstValueFrom(this.http.patch<UserAccount>(`${API_BASE_URL}/roles/users/${id}`, payload));
  }
}
