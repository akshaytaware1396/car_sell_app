import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Car } from '../../../models/car.model';
import { AuthService } from '../../../services/auth.service';
import { CarService } from '../../../services/car.service';

@Component({
  selector: 'app-add-car',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './add-car.html',
  styleUrl: './add-car.css',
})
export class AddCar {
  private carService = inject(CarService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Form model
  carForm: Omit<Car, 'id' | 'createdAt'> = {
    title: '',
    brand: 'Toyota',
    model: '',
    year: new Date().getFullYear(),
    price: 25000,
    mileage: 20000,
    bodyType: 'SUV',
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'White',
    location: '',
    imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80',
    description: '',
    features: ['Bluetooth', 'Backup Camera', 'Apple CarPlay / Android Auto'],
    sellerName: '',
    sellerPhone: '',
    sellerEmail: '',
    sellerType: 'Individual',
    isFeatured: false,
  };

  isSubmitting = false;
  successMessage = '';

  presetImages = [
    { label: 'White SUV', url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Black Sedan', url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Red Sports Coupe', url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Blue Luxury', url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Silver Electric', url: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Dark Gray SUV', url: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=80' },
  ];

  availableFeatures = [
    'Leather Seats',
    'Sunroof / Moonroof',
    'Navigation System',
    'Apple CarPlay / Android Auto',
    'Bluetooth',
    'Backup Camera',
    '360 Parking Sensors',
    'Adaptive Cruise Control',
    'Lane Keep Assist',
    'Blind Spot Monitor',
    'Heated Front Seats',
    'Premium Audio System',
    'Keyless Entry & Start',
    'Alloy Wheels',
  ];

  brands = ['Toyota', 'Honda', 'BMW', 'Mercedes-Benz', 'Audi', 'Tesla', 'Porsche', 'Ford', 'Hyundai', 'Nissan', 'Volkswagen'];
  bodyTypes: Car['bodyType'][] = ['SUV', 'Sedan', 'Hatchback', 'Coupe', 'Electric', 'Truck'];
  fuelTypes: Car['fuelType'][] = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
  transmissions: Car['transmission'][] = ['Automatic', 'Manual'];

  ngOnInit(): void {
    // Autofill seller info if user is authenticated
    const currentUser = this.authService.currentUser();
    if (currentUser) {
      this.carForm.sellerName = currentUser.name;
      this.carForm.sellerEmail = currentUser.email;
      this.carForm.createdByUserId = currentUser.id;
    }
  }

  selectPresetImage(url: string): void {
    this.carForm.imageUrl = url;
  }

  toggleFeature(feature: string): void {
    const idx = this.carForm.features.indexOf(feature);
    if (idx > -1) {
      this.carForm.features.splice(idx, 1);
    } else {
      this.carForm.features.push(feature);
    }
  }

  isFeatureSelected(feature: string): boolean {
    return this.carForm.features.includes(feature);
  }

  autoGenerateTitle(): void {
    if (this.carForm.brand && this.carForm.model) {
      this.carForm.title = `${this.carForm.year} ${this.carForm.brand} ${this.carForm.model}`;
    }
  }

  onSubmit(): void {
    if (!this.carForm.title) {
      this.autoGenerateTitle();
    }

    this.isSubmitting = true;

    this.carService.addCar(this.carForm).subscribe({
      next: (created) => {
        this.isSubmitting = false;
        this.successMessage = 'Your car has been listed successfully!';
        setTimeout(() => {
          this.router.navigate(['/cars', created.id]);
        }, 1000);
      },
      error: (err: Error) => {
        this.isSubmitting = false;
        console.error('Failed to add car:', err.message);
        this.successMessage = 'Error: ' + err.message;
      },
    });
  }
}
