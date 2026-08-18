import { Injectable, signal, computed, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";
import { Car, CarFilter } from "../models/car.model";
import { API_BASE_URL } from "./api.service";

@Injectable({
  providedIn: "root",
})
export class CarService {
  private http = inject(HttpClient);
  private readonly FAVORITES_STORAGE_KEY = "ng_cars_favorites_data";

  // Reactive state signals
  readonly cars = signal<Car[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly favoriteIds = signal<string[]>(this.loadInitialFavorites());

  // Filter signal
  readonly currentFilter = signal<CarFilter>({
    searchQuery: "",
    brand: "",
    bodyType: "",
    fuelType: "",
    transmission: "",
    maxPrice: null,
    minYear: null,
    onlyFavorites: false,
    sortBy: "featured",
  });

  // Computed filtered & sorted cars
  readonly filteredCars = computed(() => {
    const list = this.cars();
    const filter = this.currentFilter();
    const favs = new Set(this.favoriteIds());

    return list
      .filter((car) => {
        if (filter.searchQuery) {
          const q = filter.searchQuery.toLowerCase().trim();
          const matchTitle = car.title.toLowerCase().includes(q);
          const matchBrand = car.brand.toLowerCase().includes(q);
          const matchModel = car.model.toLowerCase().includes(q);
          const matchLoc = car.location.toLowerCase().includes(q);
          if (!matchTitle && !matchBrand && !matchModel && !matchLoc) return false;
        }
        if (filter.brand && car.brand.toLowerCase() !== filter.brand.toLowerCase()) return false;
        if (filter.bodyType && car.bodyType.toLowerCase() !== filter.bodyType.toLowerCase()) return false;
        if (filter.fuelType && car.fuelType.toLowerCase() !== filter.fuelType.toLowerCase()) return false;
        if (filter.transmission && car.transmission.toLowerCase() !== filter.transmission.toLowerCase()) return false;
        if (filter.maxPrice !== null && car.price > filter.maxPrice) return false;
        if (filter.minYear !== null && car.year < filter.minYear) return false;
        if (filter.onlyFavorites && !favs.has(car.id)) return false;
        return true;
      })
      .sort((a, b) => {
        switch (filter.sortBy) {
          case "priceLow": return a.price - b.price;
          case "priceHigh": return b.price - a.price;
          case "yearNew": return b.year - a.year;
          case "mileageLow": return a.mileage - b.mileage;
          case "featured":
          default:
            if (a.isFeatured && !b.isFeatured) return -1;
            if (!a.isFeatured && b.isFeatured) return 1;
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  });

  readonly favoritesCount = computed(() => this.favoriteIds().length);

  readonly availableBrands = computed(() => {
    const brands = new Set(this.cars().map((c) => c.brand));
    return Array.from(brands).sort();
  });

  constructor() {
    this.loadCars();
  }

  // ── API Methods ──────────────────────────────────────────────

  loadCars(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.http.get<Car[]>(`${API_BASE_URL}/cars`).subscribe({
      next: (cars) => {
        this.cars.set(cars);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || "Failed to load cars.");
        this.isLoading.set(false);
        // Fallback to localStorage if API is unavailable
        this.loadFromLocalStorage();
      },
    });
  }

  getCarById(id: string): Car | undefined {
    return this.cars().find((c) => c.id === id);
  }

  fetchCarById(id: string): Observable<Car> {
    return this.http.get<Car>(`${API_BASE_URL}/cars/${id}`);
  }

  addCar(carData: Omit<Car, "id" | "createdAt">): Observable<Car> {
    return this.http.post<Car>(`${API_BASE_URL}/cars`, carData).pipe(
      tap((newCar) => {
        this.cars.update((list) => [newCar, ...list]);
      })
    );
  }

  updateCar(id: string, updates: Partial<Car>): Observable<Car> {
    return this.http.put<Car>(`${API_BASE_URL}/cars/${id}`, updates).pipe(
      tap((updatedCar) => {
        this.cars.update((list) =>
          list.map((c) => (c.id === id ? updatedCar : c))
        );
      })
    );
  }

  deleteCar(id: string): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/cars/${id}`).pipe(
      tap(() => {
        this.cars.update((list) => list.filter((c) => c.id !== id));
        this.saveFavorites(this.favoriteIds().filter((favId) => favId !== id));
      })
    );
  }

  getMyListings(userId: string): Observable<Car[]> {
    return this.http.get<Car[]>(`${API_BASE_URL}/cars?userId=${userId}`);
  }

  // ── Favorites (local, no backend needed) ─────────────────────

  private loadInitialFavorites(): string[] {
    try {
      const stored = localStorage.getItem(this.FAVORITES_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private saveFavorites(favs: string[]): void {
    this.favoriteIds.set(favs);
    localStorage.setItem(this.FAVORITES_STORAGE_KEY, JSON.stringify(favs));
  }

  toggleFavorite(carId: string): void {
    const current = this.favoriteIds();
    if (current.includes(carId)) {
      this.saveFavorites(current.filter((id) => id !== carId));
    } else {
      this.saveFavorites([...current, carId]);
    }
  }

  isFavorite(carId: string): boolean {
    return this.favoriteIds().includes(carId);
  }

  // ── Filter Methods ────────────────────────────────────────────

  updateFilter(partialFilter: Partial<CarFilter>): void {
    this.currentFilter.update((f) => ({ ...f, ...partialFilter }));
  }

  resetFilter(): void {
    this.currentFilter.set({
      searchQuery: "",
      brand: "",
      bodyType: "",
      fuelType: "",
      transmission: "",
      maxPrice: null,
      minYear: null,
      onlyFavorites: false,
      sortBy: "featured",
    });
  }

  // ── LocalStorage Fallback ─────────────────────────────────────

  private loadFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem("ng_cars_marketplace_data");
      if (stored) {
        this.cars.set(JSON.parse(stored));
        return;
      }
    } catch (e) {
      console.error(e);
    }
    this.cars.set(this.getDefaultSeedCars());
  }

  private getDefaultSeedCars(): Car[] {
    return [
      {
        id: "car-1",
        title: "2023 BMW 3 Series 330i M Sport",
        brand: "BMW",
        model: "3 Series 330i",
        year: 2023,
        price: 48500,
        mileage: 14500,
        fuelType: "Petrol",
        transmission: "Automatic",
        bodyType: "Sedan",
        color: "Portimao Blue",
        location: "San Francisco, CA",
        imageUrl: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
        description: "Pristine condition BMW 330i with M Sport Package, Panoramic Sunroof, Harman Kardon Sound.",
        features: ["Leather Seats", "Navigation System", "Apple CarPlay", "Sunroof", "Heated Seats"],
        sellerName: "Bay Area Premium Motors",
        sellerPhone: "+1 (555) 234-5678",
        sellerEmail: "sales@bayareapremium.com",
        sellerType: "Dealer",
        isFeatured: true,
        createdAt: "2026-08-10T10:00:00.000Z",
      },
      {
        id: "car-2",
        title: "2024 Tesla Model Y Long Range AWD",
        brand: "Tesla",
        model: "Model Y",
        year: 2024,
        price: 43900,
        mileage: 8200,
        fuelType: "Electric",
        transmission: "Automatic",
        bodyType: "SUV",
        color: "Pearl White",
        location: "Austin, TX",
        imageUrl: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80",
        description: "Like-new Tesla Model Y Long Range with Dual Motor AWD. Enhanced Autopilot included.",
        features: ["Full Self-Driving", "All-Glass Roof", "Premium Audio", "360 Cameras"],
        sellerName: "Alex Rivera",
        sellerPhone: "+1 (555) 876-5432",
        sellerEmail: "alex.rivera@email.com",
        sellerType: "Individual",
        isFeatured: true,
        createdAt: "2026-08-12T14:30:00.000Z",
      },
    ];
  }
}
