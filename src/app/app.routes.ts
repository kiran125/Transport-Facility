import { Routes } from '@angular/router';
import { AddRideComponent } from './components/add-ride/add-ride.component';
import { AvailableRidesComponent } from './components/available-rides/available-rides.component';

export const routes: Routes = [
  { path: '', redirectTo: '/available-rides', pathMatch: 'full' },
  { path: 'add-ride', component: AddRideComponent },
  { path: 'available-rides', component: AvailableRidesComponent },
  { path: '**', redirectTo: '/available-rides' }
];
