import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

import { storage } from '../../core/firebase.config';
import { AuthService } from '../../core/auth.service';
import {
  Employee,
  EmployeeCreatePayload,
  EmployeesService,
  Lookup,
} from './employees.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.scss',
})
export class EmployeesComponent implements OnInit {
  readonly employees = signal<Employee[]>([]);
  readonly total = signal(0);
  readonly departments = signal<Lookup[]>([]);
  readonly designations = signal<Lookup[]>([]);
  readonly loading = signal(true);
  readonly showAddForm = signal(false);
  readonly uploading = signal(false);

  search = '';
  departmentFilter = '';
  statusFilter = '';

  form: EmployeeCreatePayload = { name: '' };
  private uploadedPhotoUrl: string | null = null;

  constructor(
    private readonly employeesService: EmployeesService,
    protected readonly auth: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    await Promise.all([this.reload(), this.loadLookups()]);
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    try {
      const result = await this.employeesService.list({
        search: this.search,
        departmentId: this.departmentFilter,
        status: this.statusFilter,
        limit: 100,
      });
      this.employees.set(result.items);
      this.total.set(result.total);
    } finally {
      this.loading.set(false);
    }
  }

  async loadLookups(): Promise<void> {
    const [departments, designations] = await Promise.all([
      this.employeesService.listDepartments(),
      this.employeesService.listDesignations(),
    ]);
    this.departments.set(departments);
    this.designations.set(designations);
  }

  openAddForm(): void {
    this.form = { name: '' };
    this.uploadedPhotoUrl = null;
    this.showAddForm.set(true);
  }

  closeAddForm(): void {
    this.showAddForm.set(false);
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }
    const companyId = this.auth.currentUser()?.companyId ?? 'unknown';
    this.uploading.set(true);
    try {
      const path = `companies/${companyId}/employee-photos/${Date.now()}-${file.name}`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file);
      this.uploadedPhotoUrl = await getDownloadURL(storageRef);
    } finally {
      this.uploading.set(false);
    }
  }

  async submitAddForm(): Promise<void> {
    if (!this.form.name.trim()) {
      return;
    }
    await this.employeesService.create({
      ...this.form,
      photoUrl: this.uploadedPhotoUrl ?? undefined,
    });
    this.showAddForm.set(false);
    await this.reload();
  }

  async deactivate(employee: Employee): Promise<void> {
    await this.employeesService.deactivate(employee.id);
    await this.reload();
  }
}
