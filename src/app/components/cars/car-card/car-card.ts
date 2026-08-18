import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Car } from '../../../models/car.model';
import { CarService } from '../../../services/car.service';

@Component({
  selector: 'app-car-card',
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './car-card.html',
  styleUrl: './car-card.css',
})
export class CarCard {
  @Input({ required: true }) car!: Car;
  @Output() contactClicked = new EventEmitter<Car>();

  private carService = inject(CarService);

  get isFav(): boolean {
    return this.carService.isFavorite(this.car.id);
  }

  toggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.carService.toggleFavorite(this.car.id);
  }

  onContactClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.contactClicked.emit(this.car);
  }
}
