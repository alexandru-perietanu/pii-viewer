import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, shareReplay, tap } from 'rxjs';
import { Person } from '../models/person';

@Injectable({
  providedIn: 'root'
})
export class PiiService {
  private readonly dataUrl = 'assets/piis.json';
  private personsCache: Person[] | null = null;
  private personsRequest$?: Observable<Person[]>;

  constructor(private http: HttpClient) { }

  getPersons(): Observable<Person[]> {
    if (this.personsCache) {
      return of(this.personsCache);
    }
    if (!this.personsRequest$) {
      this.personsRequest$ = this.http.get<Person[]>(this.dataUrl).pipe(
        tap(list => {
          this.personsCache = list;
          this.personsRequest$ = undefined;
        }),
        shareReplay(1)
      );
    }
    return this.personsRequest$;
  }

  getPersonById(id: number): Observable<Person | undefined> {
    return this.getPersons().pipe(map(list => list.find(p => p.id === id)));
  }

  // expose a manual refresh if needed in the future
  refresh(): Observable<Person[]> {
    this.personsCache = null;
    this.personsRequest$ = undefined;
    return this.getPersons();
  }
}
