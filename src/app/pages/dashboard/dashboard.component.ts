import { Component, OnInit } from '@angular/core';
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

  constructor(private pii: PiiService) {}

  ngOnInit(): void {
    this.pii.getPersons().subscribe((list) => {
      this.persons = list;
      this.totalPersons = list.length;
      this.availableTypes = computeAvailableTypes(list);
      this.updateStats(list);
      this.applyFilters();
    });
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
    this.applyFilters();
  }

  toggleType(type: string, checked: boolean): void {
    if (checked) {
      if (!this.selectedTypes.includes(type)) this.selectedTypes.push(type);
    } else {
      this.selectedTypes = this.selectedTypes.filter((t) => t !== type);
    }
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
    this.applyFilters();
  }

  private applyFilters(): void {
    const term = this.search.trim().toLowerCase();
    const types = new Set(this.selectedTypes);
    this.filtered = this.persons.filter((person) => {
      const matchesName = !term || person.name.toLowerCase().includes(term);
      const matchesTypes = types.size === 0 || this.personHasAllTypes(person, types);
      return matchesName && matchesTypes;
    });
  }

  private personHasAllTypes(person: Person, selected: Set<string>): boolean {
    const keys = new Set(Object.keys(person.pii || {}));
    for (const type of selected) {
      if (!keys.has(type)) return false;
    }
    return true;
  }
}
