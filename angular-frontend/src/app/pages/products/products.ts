import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ProductService } from '../../services/product';
import { Product } from '../../models/product';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  products: Product[] = [];

  searchKeyword = '';

  loading = false;

  errorMessage = '';

  addingToCartId: number | null = null;

  cartMessage = '';


  constructor(
    private productService: ProductService,
    private router: Router,
    private cartService: CartService
  ) {}


  ngOnInit(): void {
    this.loadProducts();
  }


  loadProducts(): void {

    this.loading = true;
    this.errorMessage = '';

    this.productService.searchProducts('').subscribe({

      next: (response: any) => {

        console.log('Products response:', response);

        this.products = response.data || [];

        this.loading = false;
      },

      error: (error) => {

        console.error('Error loading products:', error);

        this.errorMessage =
          'Unable to load products. Please make sure the backend is running.';

        this.loading = false;
      }

    });
  }


  search(): void {

    this.loading = true;
    this.errorMessage = '';

    this.productService
      .searchProducts(this.searchKeyword)
      .subscribe({

        next: (response: any) => {

          console.log('Search response:', response);

          this.products = response.data || [];

          this.loading = false;
        },

        error: (error) => {

          console.error('Search error:', error);

          this.errorMessage =
            'Unable to search products. Please try again.';

          this.loading = false;
        }

      });
  }


  viewProduct(product: Product): void {

    console.log('Selected product:', product);

    console.log('Product ID:', product.id);

    this.router.navigate([
      '/products',
      product.id
    ]);

  }

  addToCart(product: Product): void {

    const brand = product.brands?.[0]?.brand;

    if (!brand) {
      this.cartMessage = 'This product is unavailable.';
      return;
    }

    this.addingToCartId = product.id;
    this.cartMessage = '';

    this.cartService.addToCart({
      productId: product.id,
      brandId: brand.id,
      quantity: 1,
      price: brand.price
    }).subscribe({
      next: (response) => {
        const cartId = response.headers.get('X-CART-ID');

        if (cartId) {
          this.cartService.setCartId(cartId);
        }

        this.addingToCartId = null;
        this.cartMessage = `${product.name} added to cart.`;
      },
      error: (error) => {
        console.error('Add to cart error:', error);
        this.addingToCartId = null;
        this.cartMessage = 'Unable to add this product to your cart.';
      }
    });
  }

}