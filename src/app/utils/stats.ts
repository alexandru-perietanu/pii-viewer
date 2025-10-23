import { Person, PiiRecord } from '../models/person';

export function countPiiItems(pii: PiiRecord): number {
  let total = 0;
  const values = Object.values(pii || {});
  for (const arr of values) {
    total += (arr?.length || 0);
  }
  return total;
}

export function countDataSources(p: Person): number {
  const ds = p.dataSources;
  return (ds.documents?.length || 0) + (ds.databases?.length || 0) + (ds.emails?.length || 0) + (ds.chats?.length || 0);
}

export function updateStats(list: Person[]): { totalPiiItems: number; avgDataSourcesPerPerson: number } {
  let piiCount = 0;
  let dsTotal = 0;
  for (const p of list) {
    piiCount += countPiiItems(p.pii);
    dsTotal += countDataSources(p);
  }
  const avg = list.length ? +(dsTotal / list.length).toFixed(2) : 0;
  return { totalPiiItems: piiCount, avgDataSourcesPerPerson: avg };
}

export function computeAvailableTypes(list: Person[]): string[] {
  const set = new Set<string>();
  for (const p of list) {
    const keys = Object.keys(p.pii || {});
    for (const k of keys) {
      set.add(k);
    }
  }
  return Array.from(set).sort();
}
