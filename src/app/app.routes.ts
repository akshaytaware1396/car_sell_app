import { Routes } from '@angular/router';
import { CarList } from './components/cars/car-list/car-list';
import { CarDetail } from './components/cars/car-detail/car-detail';
import { AddCar } from './components/cars/add-car/add-car';
import { Login } from './components/login/login';
import { Signup } from './components/signup/signup';
import { Profile } from './components/profile/profile';
import { MyListings } from './components/my-listings/my-listings';

export const routes: Routes = [
  { path: '', redirectTo: 'cars', pathMatch: 'full' },
  { path: 'cars', component: CarList },
  { path: 'cars/sell', component: AddCar },
  { path: 'cars/:id', component: CarDetail },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'profile', component: Profile },
  { path: 'my-listings', component: MyListings },
  { path: '**', redirectTo: 'cars' },
];

