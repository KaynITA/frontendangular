import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../models/product.model';
import { ProductsService } from '../../services/products.service';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-page.html',
  styleUrl: './product-page.scss'
})
export class ProductPage implements OnInit {
  private readonly productsService = inject(ProductsService);
  readonly products = signal<Product[]>([]);

  get isLoading() {
    return this.productsService.isLoading;
  }

  get error() {
    return this.productsService.error;
  }

  async ngOnInit(): Promise<void> {
    try {
      const products = await this.productsService.getProducts();
      this.products.set(products);
    } catch (error) {
      console.error(error);
    }
  }
}

