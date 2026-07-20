import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import { Location, LocationPayload, LocationsService } from './locations.service';

const EMPTY_FORM: LocationPayload = {
  name: '',
  address: '',
  lat: 0,
  lng: 0,
  radiusMeters: 150,
  allowsRemote: false,
};

@Component({
  selector: 'app-locations',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './locations.component.html',
  styleUrl: './locations.component.scss',
})
export class LocationsComponent implements OnInit {
  readonly locations = signal<Location[]>([]);
  readonly loading = signal(true);
  readonly showForm = signal(false);
  readonly editingLocation = signal<Location | null>(null);

  form: LocationPayload = { ...EMPTY_FORM };

  constructor(
    private readonly locationsService: LocationsService,
    protected readonly auth: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.reload();
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    try {
      this.locations.set(await this.locationsService.list());
    } finally {
      this.loading.set(false);
    }
  }

  openAddForm(): void {
    this.editingLocation.set(null);
    this.form = { ...EMPTY_FORM };
    this.showForm.set(true);
  }

  openEditForm(location: Location): void {
    this.editingLocation.set(location);
    this.form = {
      name: location.name,
      address: location.address ?? '',
      lat: location.lat,
      lng: location.lng,
      radiusMeters: location.radiusMeters,
      allowsRemote: location.allowsRemote,
    };
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  async submitForm(): Promise<void> {
    if (!this.form.name.trim()) {
      return;
    }
    const editing = this.editingLocation();
    if (editing) {
      await this.locationsService.update(editing.id, this.form);
    } else {
      await this.locationsService.create(this.form);
    }
    this.showForm.set(false);
    await this.reload();
  }

  async remove(location: Location): Promise<void> {
    await this.locationsService.delete(location.id);
    await this.reload();
  }
}
