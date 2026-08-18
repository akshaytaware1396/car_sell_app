import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Car, CarFilter } from '../../../models/car.model';
import { CarService } from '../../../services/car.service';
import { CarCard } from '../car-card/car-card';

@Component({
  selector: 'app-car-list',
  imports: [CommonModule, FormsModule, RouterLink, CarCard],
  templateUrl: './car-list.html',
  styleUrl: './car-list.css',
})
export class CarList {
  protected carService = inject(CarService);

  readonly cars = this.carService.filteredCars;
  readonly totalCarsCount = this.carService.cars().length;
  readonly brands = this.carService.availableBrands;
  readonly favoritesCount = this.carService.favoritesCount;

  // Filter model bound with ngModel
  filterModel: CarFilter = {
    searchQuery: '',
    brand: '',
    bodyType: '',
    fuelType: '',
    transmission: '',
    maxPrice: null,
    minYear: null,
    onlyFavorites: false,
    sortBy: 'featured',
  };

  // Selected car for contact seller modal
  selectedCarForContact: Car | null = null;
  contactName = '';
  contactEmail = '';
  contactPhone = '';
  contactMessage = '';
  contactSentSuccess = false;

  bodyTypes = ['SUV', 'Sedan', 'Hatchback', 'Coupe', 'Electric'];
  fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
  transmissions = ['Automatic', 'Manual'];

  ngOnInit(): void {
    // Sync current filter
    this.filterModel = { ...this.carService.currentFilter() };
  }

  applyFilters(): void {
    this.carService.updateFilter(this.filterModel);
  }

  setQuickCategory(category: string): void {
    if (category === 'favorites') {
      this.filterModel.onlyFavorites = !this.filterModel.onlyFavorites;
    } else {
      this.filterModel.onlyFavorites = false;
      this.filterModel.bodyType = this.filterModel.bodyType === category ? '' : category;
    }
    this.applyFilters();
  }

  resetAllFilters(): void {
    this.carService.resetFilter();
    this.filterModel = { ...this.carService.currentFilter() };
  }

  openContactModal(car: Car): void {
    this.selectedCarForContact = car;
    this.contactSentSuccess = false;
    this.contactMessage = `Hi ${car.sellerName}, I am interested in your ${car.year} ${car.title} listed for $${car.price.toLocaleString()}. Is it still available?`;
  }

  closeContactModal(): void {
    this.selectedCarForContact = null;
    this.contactSentSuccess = false;
  }

  sendSellerMessage(): void {
    if (!this.contactName || !this.contactEmail) return;
    this.contactSentSuccess = true;
    setTimeout(() => {
      this.closeContactModal();
    }, 2000);
  }
}
