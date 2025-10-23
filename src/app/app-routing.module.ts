import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { PersonDetailComponent } from './pages/person-detail/person-detail.component';

const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'person/:id', component: PersonDetailComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
