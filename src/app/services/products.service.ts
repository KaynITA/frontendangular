import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Product } from '../models/product.model';
import { ProductsApiService } from './products-api.service';
import { API_CONFIG } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  private readonly productsApi = inject(ProductsApiService);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  async getProducts(): Promise<Product[]> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      if (API_CONFIG.features.useMockProducts) {
        return this.getMockProducts();
      }
      return await firstValueFrom(this.productsApi.getProducts());
    } catch (error) {
      this.error.set('Errore durante il caricamento prodotti.');
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  private getMockProducts(): Product[] {
    return [
      {
        id: 1,
        name: 'Starter Kit',
        description: 'Pacchetto base per iniziare velocemente.',
        price: '29 EUR'
      },
      {
        id: 2,
        name: 'Pro Bundle',
        description: 'Funzionalita complete per team e progetto.',
        price: '79 EUR'
      },
      {
        id: 3,
        name: 'Enterprise Plan',
        description: 'Supporto avanzato e integrazione dedicata.',
        price: '149 EUR'
      }
    ];
  }
}

