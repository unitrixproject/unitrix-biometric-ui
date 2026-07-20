import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import { Designation, DesignationPayload, DesignationsService } from './designations.service';

const EMPTY_FORM: DesignationPayload = {
  name: '',
};

@Component({
  selector: 'app-designations',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './designations.component.html',
  styleUrl: './designations.component.scss',
})
export class DesignationsComponent implements OnInit {
  readonly designations = signal<Designation[]>([]);
  readonly loading = signal(true);
  readonly showForm = signal(false);
  readonly editingDesignation = signal<Designation | null>(null);

  form: DesignationPayload = { ...EMPTY_FORM };

  constructor(
    private readonly designationsService: DesignationsService,
    protected readonly auth: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.reload();
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    try {
      this.designations.set(await this.designationsService.list());
    } finally {
      this.loading.set(false);
    }
  }

  openAddForm(): void {
    this.editingDesignation.set(null);
    this.form = { ...EMPTY_FORM };
    this.showForm.set(true);
  }

  openEditForm(designation: Designation): void {
    this.editingDesignation.set(designation);
    this.form = { name: designation.name };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  async submitForm(): Promise<void> {
    if (!this.form.name.trim()) {
      return;
    }
    const editing = this.editingDesignation();
    if (editing) {
      await this.designationsService.update(editing.id, this.form);
    } else {
      await this.designationsService.create(this.form);
    }
    this.showForm.set(false);
    await this.reload();
  }

  async remove(designation: Designation): Promise<void> {
    await this.designationsService.delete(designation.id);
    await this.reload();
  }
}
