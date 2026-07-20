import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import { Department, DepartmentPayload, DepartmentsService } from './departments.service';

const EMPTY_FORM: DepartmentPayload = {
  name: '',
};

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './departments.component.html',
  styleUrl: './departments.component.scss',
})
export class DepartmentsComponent implements OnInit {
  readonly departments = signal<Department[]>([]);
  readonly loading = signal(true);
  readonly showForm = signal(false);
  readonly editingDepartment = signal<Department | null>(null);

  form: DepartmentPayload = { ...EMPTY_FORM };

  constructor(
    private readonly departmentsService: DepartmentsService,
    protected readonly auth: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.reload();
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    try {
      this.departments.set(await this.departmentsService.list());
    } finally {
      this.loading.set(false);
    }
  }

  openAddForm(): void {
    this.editingDepartment.set(null);
    this.form = { ...EMPTY_FORM };
    this.showForm.set(true);
  }

  openEditForm(department: Department): void {
    this.editingDepartment.set(department);
    this.form = { name: department.name };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  async submitForm(): Promise<void> {
    if (!this.form.name.trim()) {
      return;
    }
    const editing = this.editingDepartment();
    if (editing) {
      await this.departmentsService.update(editing.id, this.form);
    } else {
      await this.departmentsService.create(this.form);
    }
    this.showForm.set(false);
    await this.reload();
  }

  async remove(department: Department): Promise<void> {
    await this.departmentsService.delete(department.id);
    await this.reload();
  }
}
