import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PiiService } from '../../services/pii.service';
import { Person, PiiRecord } from '../../models/person';
import {
  countPiiItems,
  countDataSources,
  updateStats,
  computeAvailableTypes,
} from '../../utils/stats';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  persons: Person[] = [];
  filtered: Person[] = [];
  search = '';
  selectedTypes: string[] = [];
  availableTypes: string[] = [];

  // Stats
  totalPersons = 0;
  totalPiiItems = 0;
  avgDataSourcesPerPerson = 0;

  constructor(private pii: PiiService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    // React to URL filter changes
    this.route.queryParamMap.subscribe((params) => {
      const q = params.get('q') || '';
      const repeated = params.getAll('type');
      const csv = params.get('types');
      const nextTypes = repeated.length ? repeated : (csv ? csv.split(',').filter(Boolean) : []);

      const typesChanged = !this.arraysEqual(new Set(this.selectedTypes), new Set(nextTypes));
      const searchChanged = this.search !== q;
      if (typesChanged || searchChanged) {
        this.search = q;
        this.selectedTypes = nextTypes;
        if (this.persons.length) this.applyFilters();
      }
    });

    this.pii.getPersons().subscribe((list) => {
      this.persons = list;
      this.totalPersons = list.length;
      this.availableTypes = computeAvailableTypes(list);
      this.updateStats(list);
      this.applyFilters();
    });
  }

  private arraysEqual(a: Set<string>, b: Set<string>): boolean {
    if (a.size !== b.size) return false;
    for (const val of a) if (!b.has(val)) return false;
    return true;
  }

  updateStats(list: Person[]): void {
    const stats = updateStats(list);
    this.totalPiiItems = stats.totalPiiItems;
    this.avgDataSourcesPerPerson = stats.avgDataSourcesPerPerson;
  }

  countPiiItems(pii: PiiRecord): number {
    return countPiiItems(pii);
  }

  countDataSources(person: Person): number {
    return countDataSources(person);
  }

  displayPiiTypes(person: Person): string {
    return Object.keys(person.pii || {}).join(', ');
  }

  onSearchChange(): void {
    this.updateQueryParams();
    this.applyFilters();
  }

  toggleType(type: string, checked: boolean): void {
    if (checked) {
      // Create a new array to avoid in-place mutation issues
      const next = new Set(this.selectedTypes);
      next.add(type);
      this.selectedTypes = Array.from(next);
    } else {
      this.selectedTypes = this.selectedTypes.filter((t) => t !== type);
    }
    this.updateQueryParams();
    this.applyFilters();
  }

  onTypeChange(type: string, event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const checked = !!input && !!input.checked;
    this.toggleType(type, checked);
  }

  clearFilters(): void {
    this.search = '';
    this.selectedTypes = [];
    this.updateQueryParams();
    this.applyFilters();
  }

  private updateQueryParams(): void {
    const trimmed = this.search.trim();
    // Build a fresh params object without nulls so we fully replace the current query string
    const next: any = {};
    if (trimmed) next.q = trimmed;
    if (this.selectedTypes.length) {
      const uniqueSorted = Array.from(new Set(this.selectedTypes)).sort();
      next.type = uniqueSorted;
    }
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: next,
      // No queryParamsHandling: replace the entire set to avoid stale keys
      replaceUrl: true,
    });
  }

  private applyFilters(): void {
    const term = this.search.trim().toLowerCase();
    const types = new Set(this.selectedTypes);
    this.filtered = this.persons.filter((person) => {
      const matchesName = !term || person.name.toLowerCase().includes(term);
      const matchesTypes = types.size === 0 || this.personHasAllTypes(person, types);
      return matchesName && matchesTypes;
    });
    // Update stats based on the filtered set
    this.totalPersons = this.filtered.length;
    this.updateStats(this.filtered);
  }

  private personHasAllTypes(person: Person, selected: Set<string>): boolean {
    const keys = new Set(Object.keys(person.pii || {}));
    for (const type of selected) {
      if (!keys.has(type)) return false;
    }
    return true;
  }
}
