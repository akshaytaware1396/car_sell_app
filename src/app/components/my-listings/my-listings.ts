import { CommonModule, CurrencyPipe } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { CarService } from "../../services/car.service";
import { Car } from "../../models/car.model";

@Component({
  selector: "app-my-listings",
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: "./my-listings.html",
  styleUrl: "./my-listings.css",
})
export class MyListings {
  private authService = inject(AuthService);
  private carService = inject(CarService);
  private router = inject(Router);

  readonly currentUser = this.authService.currentUser;
  readonly myListings = signal<Car[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(["/login"], { queryParams: { returnUrl: "/my-listings" } });
      return;
    }
    this.loadMyListings();
  }

  loadMyListings(): void {
    const user = this.currentUser();
    if (!user) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.carService.getMyListings(user.id).subscribe({
      next: (cars) => {
        this.myListings.set(cars);
        this.isLoading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message || "Failed to load your listings.");
        this.isLoading.set(false);
        // Fallback: filter from the already-loaded cars list
        const allCars = this.carService.cars();
        this.myListings.set(allCars.filter((c) => c.createdByUserId === user.id));
      },
    });
  }

  toggleSold(car: Car): void {
    this.carService.updateCar(car.id, { isSold: !car.isSold }).subscribe({
      next: (updated) => {
        this.myListings.update((list) =>
          list.map((c) => (c.id === updated.id ? updated : c))
        );
      },
      error: () => {
        // Optimistic fallback
        this.myListings.update((list) =>
          list.map((c) => (c.id === car.id ? { ...c, isSold: !c.isSold } : c))
        );
      },
    });
  }

  deleteListing(car: Car): void {
    if (!confirm(`Delete listing for "${car.title}"? This cannot be undone.`)) return;

    this.carService.deleteCar(car.id).subscribe({
      next: () => {
        this.myListings.update((list) => list.filter((c) => c.id !== car.id));
      },
      error: (err: Error) => {
        alert("Failed to delete: " + err.message);
      },
    });
  }

  get activeCars(): Car[] {
    return this.myListings().filter((c) => !c.isSold);
  }

  get soldCars(): Car[] {
    return this.myListings().filter((c) => c.isSold);
  }
}
