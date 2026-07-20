import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import {
  Role,
  RolesService,
  UserAccount,
  UserCreatePayload,
} from './roles.service';

export const PERMISSION_KEYS = [
  '*',
  'employees.view',
  'employees.manage',
  'attendance.view',
  'attendance.correct',
  'leave.view',
  'leave.approve',
  'leave.manage',
  'shifts.manage',
  'locations.manage',
  'reports.view',
  'roles.manage',
  'settings.manage',
  'billing.manage',
  'audit.view',
  'integrations.manage',
];

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './roles.component.html',
  styleUrl: './roles.component.scss',
})
export class RolesComponent implements OnInit {
  readonly permissionKeys = PERMISSION_KEYS;

  readonly roles = signal<Role[]>([]);
  readonly users = signal<UserAccount[]>([]);
  readonly loading = signal(true);

  readonly showRoleForm = signal(false);
  readonly editingRole = signal<Role | null>(null);
  roleName = '';
  roleSelectedPermissions = new Set<string>();

  readonly showUserForm = signal(false);
  userForm: UserCreatePayload = { name: '', email: '', password: '', roleId: '' };

  constructor(
    private readonly rolesService: RolesService,
    protected readonly auth: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    if (!this.auth.hasPermission('roles.manage')) {
      this.loading.set(false);
      return;
    }
    await this.reload();
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    try {
      const [roles, users] = await Promise.all([
        this.rolesService.listRoles(),
        this.rolesService.listUsers(),
      ]);
      this.roles.set(roles);
      this.users.set(users);
    } finally {
      this.loading.set(false);
    }
  }

  openCreateRoleForm(): void {
    this.editingRole.set(null);
    this.roleName = '';
    this.roleSelectedPermissions = new Set<string>();
    this.showRoleForm.set(true);
  }

  openEditRoleForm(role: Role): void {
    if (role.isSystemRole) {
      return;
    }
    this.editingRole.set(role);
    this.roleName = role.name;
    this.roleSelectedPermissions = new Set(role.permissionKeys);
    this.showRoleForm.set(true);
  }

  closeRoleForm(): void {
    this.showRoleForm.set(false);
  }

  togglePermission(key: string): void {
    if (this.roleSelectedPermissions.has(key)) {
      this.roleSelectedPermissions.delete(key);
    } else {
      this.roleSelectedPermissions.add(key);
    }
  }

  async submitRoleForm(): Promise<void> {
    if (!this.roleName.trim()) {
      return;
    }
    const permissionKeys = Array.from(this.roleSelectedPermissions);
    const editing = this.editingRole();
    if (editing) {
      await this.rolesService.updateRole(editing.id, { name: this.roleName, permissionKeys });
    } else {
      await this.rolesService.createRole({ name: this.roleName, permissionKeys });
    }
    this.showRoleForm.set(false);
    await this.reload();
  }

  openInviteForm(): void {
    this.userForm = { name: '', email: '', password: '', roleId: this.roles()[0]?.id ?? '' };
    this.showUserForm.set(true);
  }

  closeInviteForm(): void {
    this.showUserForm.set(false);
  }

  async submitInviteForm(): Promise<void> {
    if (!this.userForm.name.trim() || !this.userForm.email.trim() || !this.userForm.roleId) {
      return;
    }
    await this.rolesService.createUser(this.userForm);
    this.showUserForm.set(false);
    await this.reload();
  }

  async changeUserRole(user: UserAccount, roleId: string): Promise<void> {
    if (!roleId || roleId === user.roleId) {
      return;
    }
    await this.rolesService.updateUser(user.id, { roleId });
    await this.reload();
  }

  async toggleUserActive(user: UserAccount): Promise<void> {
    await this.rolesService.updateUser(user.id, { isActive: !user.isActive });
    await this.reload();
  }
}
