import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PiiService } from '../../services/pii.service';
import { Person } from '../../models/person';

@Component({
  selector: 'app-person-detail',
  templateUrl: './person-detail.component.html',
  styleUrls: ['./person-detail.component.scss'],
})
export class PersonDetailComponent implements OnInit {
  person?: Person;
  notFound = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pii: PiiService,
    private location: Location,
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? +idParam : NaN;
    if (isNaN(id)) {
      this.notFound = true;
      return;
    }
    this.pii.getPersonById(id).subscribe((person) => {
      if (!person) {
        this.notFound = true;
      } else {
        this.person = person;
      }
    });
  }

  back(): void {
    this.location.back();
  }

  hasPii(person: Person | undefined | null): boolean {
    if (!person || !person.pii) return false;
    return Object.keys(person.pii).length > 0;
  }
}
