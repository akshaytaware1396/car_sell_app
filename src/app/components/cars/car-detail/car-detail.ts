import { CommonModule, CurrencyPipe, Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Car } from '../../../models/car.model';
import { CarService } from '../../../services/car.service';

@Component({
  selector: 'app-car-detail',
  imports: [CommonModule, CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './car-detail.html',
  styleUrl: './car-detail.css',
})
export class CarDetail {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected location = inject(Location);
  private carService = inject(CarService);

  car = signal<Car | undefined>(undefined);

  // Loan calculator state
  downPayment = signal<number>(5000);
  loanTermMonths = signal<number>(60);
  interestRate = signal<number>(5.5);

  // Inquiry form
  inquiryName = '';
  inquiryEmail = '';
  inquiryPhone = '';
  inquiryMessage = '';
  inquirySubmitted = false;

  // Monthly payment calculation
  readonly monthlyPayment = computed(() => {
    const currentCar = this.car();
    if (!currentCar) return 0;

    const principal = Math.max(0, currentCar.price - this.downPayment());
    const monthlyRate = this.interestRate() / 100 / 12;
    const months = this.loanTermMonths();

    if (monthlyRate === 0) return principal / months;

    const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);

    return isNaN(payment) ? 0 : Math.round(payment);
  });

  get isFav(): boolean {
    const current = this.car();
    return current ? this.carService.isFavorite(current.id) : false;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        const found = this.carService.getCarById(id);
        this.car.set(found);
        if (found) {
          this.downPayment.set(Math.round(found.price * 0.15));
          this.inquiryMessage = `Hello, I'm interested in the ${found.year} ${found.title}. Is it available for a test drive?`;
        }
      }
    });
  }

  toggleFavorite(): void {
    const current = this.car();
    if (current) {
      this.carService.toggleFavorite(current.id);
    }
  }

  toggleSoldStatus(): void {
    const current = this.car();
    if (current) {
      const updatedSold = !current.isSold;
      this.carService.updateCar(current.id, { isSold: updatedSold }).subscribe({
        next: (updated) => this.car.set(updated),
        error: () => {
          // Optimistic update fallback
          this.car.set({ ...current, isSold: updatedSold });
        },
      });
    }
  }

  deleteCar(): void {
    const current = this.car();
    if (current && confirm(`Are you sure you want to delete the listing for "${current.title}"?`)) {
      this.carService.deleteCar(current.id).subscribe({
        next: () => this.router.navigate(['/cars']),
        error: (err: Error) => alert('Delete failed: ' + err.message),
      });
    }
  }

  submitInquiry(): void {
    if (!this.inquiryName || !this.inquiryEmail) return;
    this.inquirySubmitted = true;
  }
}
