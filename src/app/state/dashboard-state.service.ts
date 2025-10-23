import { Injectable } from '@angular/core';

export interface DashboardFiltersState {
  search: string;
  selectedTypes: string[];
}

@Injectable({ providedIn: 'root' })
export class DashboardStateService {
  private state: DashboardFiltersState = {
    search: '',
    selectedTypes: [],
  };

  // Optional light persistence across reloads; comment out if not desired
  private readonly storageKey = 'dashboardFilters';

  constructor() {
    try {
      const raw = sessionStorage.getItem(this.storageKey);
      if (raw) this.state = JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
  }

  get(): DashboardFiltersState {
    return { ...this.state, selectedTypes: [...this.state.selectedTypes] };
  }

  set(partial: Partial<DashboardFiltersState>): void {
    this.state = { ...this.state, ...partial };
    this.persist();
  }

  clear(): void {
    this.state = { search: '', selectedTypes: [] };
    this.persist();
  }

  private persist(): void {
    try {
      sessionStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch {
      // ignore storage errors
    }
  }
}
