import { countPiiItems, countDataSources, updateStats, computeAvailableTypes } from './stats';
import { Person } from '../models/person';

describe('stats utils', () => {
  describe('countPiiItems', () => {
    it('returns 0 for empty pii object', () => {
      expect(countPiiItems({})).toBe(0);
    });

    it('counts items across all pii keys', () => {
      const pii = {
        email: ['a@a.com', 'b@b.com'],
        ssn: ['123-45-6789'],
        phone_number: ['+1-555-000-1111', '+1-555-222-3333', '+1-555-444-5555']
      } as Record<string, string[]>;
      expect(countPiiItems(pii)).toBe(6);
    });

    it('handles missing arrays or undefined pii entries gracefully', () => {
      const pii: any = { email: undefined, ssn: ['1'] };
      expect(countPiiItems(pii)).toBe(1);
    });
  });

  describe('computeAvailableTypes', () => {
    it('returns empty array for empty list', () => {
      expect(computeAvailableTypes([])).toEqual([]);
    });

    it('returns sorted unique keys across all persons', () => {
      const list: Person[] = [
        { id: 1, name: 'A', pii: { email: ['a'], ssn: ['1'] }, dataSources: { documents: [], databases: [], emails: [], chats: [] } },
        { id: 2, name: 'B', pii: { phone_number: ['p'], email: ['b'] }, dataSources: { documents: [], databases: [], emails: [], chats: [] } }
      ];
      expect(computeAvailableTypes(list)).toEqual(['email', 'phone_number', 'ssn']);
    });

    it('handles missing pii objects gracefully', () => {
      const list: any[] = [
        { id: 1, name: 'A', pii: undefined, dataSources: { documents: [], databases: [], emails: [], chats: [] } },
        { id: 2, name: 'B', pii: { address: ['x'] }, dataSources: { documents: [], databases: [], emails: [], chats: [] } }
      ];
      expect(computeAvailableTypes(list as Person[])).toEqual(['address']);
    });
  });

  describe('countDataSources', () => {
    const base: Person = {
      id: 1,
      name: 'Test',
      pii: {},
      dataSources: { documents: [], databases: [], emails: [], chats: [] }
    };

    it('returns 0 when all arrays are empty', () => {
      expect(countDataSources(base)).toBe(0);
    });

    it('sums lengths across all data source arrays', () => {
      const p: Person = {
        ...base,
        dataSources: {
          documents: ['a', 'b'],
          databases: ['db'],
          emails: ['e1', 'e2', 'e3'],
          chats: ['c1']
        }
      };
      expect(countDataSources(p)).toBe(2 + 1 + 3 + 1);
    });

    it('handles undefined arrays defensively', () => {
      const p: any = {
        ...base,
        dataSources: { documents: undefined, databases: ['db'], emails: [], chats: undefined }
      };
      expect(countDataSources(p)).toBe(1);
    });
  });

  describe('updateStats', () => {
    it('returns zeros for empty list', () => {
      const res = updateStats([]);
      expect(res.totalPiiItems).toBe(0);
      expect(res.avgDataSourcesPerPerson).toBe(0);
    });

    it('computes totals and average correctly', () => {
      const list: Person[] = [
        {
          id: 1,
          name: 'A',
          pii: { email: ['a@a.com'], ssn: ['111-11-1111', '222-22-2222'] },
          dataSources: { documents: ['d1'], databases: [], emails: ['e1'], chats: [] }
        },
        {
          id: 2,
          name: 'B',
          pii: { phone_number: ['+1'], address: ['X', 'Y', 'Z'] },
          dataSources: { documents: [], databases: ['db1', 'db2'], emails: [], chats: ['c1', 'c2', 'c3'] }
        }
      ];
      const res = updateStats(list);
      // total PII items = 3 (A) + 4 (B) = 7
      expect(res.totalPiiItems).toBe(7);
      // data sources counts: A=2, B=5 => avg = 7/2 = 3.5
      expect(res.avgDataSourcesPerPerson).toBe(3.5);
    });
  });
});
