export interface Car {
  id: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number; // in km
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  transmission: 'Automatic' | 'Manual';
  bodyType: 'SUV' | 'Sedan' | 'Hatchback' | 'Coupe' | 'Electric' | 'Truck';
  color: string;
  location: string;
  imageUrl: string;
  description: string;
  features: string[];
  sellerName: string;
  sellerPhone: string;
  sellerEmail: string;
  sellerType: 'Dealer' | 'Individual';
  isFeatured?: boolean;
  isSold?: boolean;
  createdAt: string;
  createdByUserId?: string;
}

export interface CarFilter {
  searchQuery: string;
  brand: string;
  bodyType: string;
  fuelType: string;
  transmission: string;
  maxPrice: number | null;
  minYear: number | null;
  onlyFavorites: boolean;
  sortBy: 'featured' | 'priceLow' | 'priceHigh' | 'yearNew' | 'mileageLow';
}
