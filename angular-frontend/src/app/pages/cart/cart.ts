import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
  CartService,
  Cart as CartModel,
  CartItem
} from '../../services/cart';

import {
  ProductService
} from '../../services/product';

import {
  Product
} from '../../models/product';


interface CartProduct {

  cartItem: CartItem;

  product: Product | null;

}


@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart implements OnInit {

  private readonly cartService = inject(CartService);

  private readonly productService = inject(ProductService);

  private readonly router = inject(Router);


  // ==========================================
  // Cart
  // ==========================================

  cart: CartModel | null = null;


  // ==========================================
  // Products inside cart
  // ==========================================

  cartProducts: CartProduct[] = [];


  // ==========================================
  // Loading
  // ==========================================

  loading = true;


  // ==========================================
  // Error
  // ==========================================

  errorMessage = '';


  // ==========================================
  // Total
  // ==========================================

  total = 0;


  // ==========================================
  // INIT
  // ==========================================

  ngOnInit(): void {

    this.loadCart();

  }


  // ==========================================
  // LOAD CART
  // ==========================================

  loadCart(): void {

    this.loading = true;

    this.errorMessage = '';

    this.cartProducts = [];


    const cartId = this.cartService.getCartId();


    console.log('Cart ID:', cartId);


    if (!cartId) {

      this.loading = false;

      this.errorMessage = 'Your cart is empty.';

      return;

    }


    // ==========================================
    // Get Cart
    // ==========================================

    this.cartService.getCart().subscribe({

      next: (cart) => {

        console.log('Cart loaded:', cart);

        this.cart = cart;


        // ==========================================
        // If cart has no items
        // ==========================================

        if (!cart.items || cart.items.length === 0) {

          this.cartProducts = [];

          this.total = 0;

          this.loading = false;

          return;

        }


        // ==========================================
        // Load every product
        // ==========================================

        const productRequests = cart.items.map(

          (cartItem) =>

            this.productService
              .getProductById(cartItem.productId)

        );


        forkJoin(productRequests).subscribe({

          next: (responses: any[]) => {

            console.log(
              'Product responses:',
              responses
            );


            this.cartProducts = cart.items.map(

              (cartItem, index) => ({

                cartItem: cartItem,

                product:
                  responses[index]?.data ?? null

              })

            );


            console.log(
              'Cart products:',
              this.cartProducts
            );


            this.calculateTotal();

            this.loading = false;

          },


          error: (error) => {

            console.error(
              'Error loading cart products:',
              error
            );

            this.errorMessage =
              'Unable to load product details.';

            this.loading = false;

          }

        });

      },


      error: (error) => {

        console.error(
          'Error loading cart:',
          error
        );

        this.errorMessage =
          'Unable to load your cart.';

        this.loading = false;

      }

    });

  }


  // ==========================================
  // CALCULATE TOTAL
  // ==========================================

  calculateTotal(): void {

    this.total = this.cartProducts.reduce(

      (sum, item) =>

        sum +
        (
          item.cartItem.price *
          item.cartItem.quantity
        ),

      0

    );

  }


  // ==========================================
  // GET TOTAL
  // ==========================================

  getTotal(): number {

    return this.total;

  }


  // ==========================================
  // GET ITEM TOTAL
  // ==========================================

  getItemTotal(item: CartItem): number {

    return (
      item.price *
      item.quantity
    );

  }


  // ==========================================
  // GET PRODUCT IMAGE
  // ==========================================

  getProductImage(product: Product): string | null {

    if (
      product.brands &&
      product.brands.length > 0 &&
      product.brands[0].brand &&
      product.brands[0].brand.images &&
      product.brands[0].brand.images.length > 0
    ) {

      return product
        .brands[0]
        .brand
        .images[0]
        .url;

    }

    return null;

  }


  // ==========================================
  // GET BRAND NAME
  // ==========================================

  getBrandName(product: Product): string {

    if (
      product.brands &&
      product.brands.length > 0 &&
      product.brands[0].brand
    ) {

      return product
        .brands[0]
        .brand
        .name;

    }

    return 'Unknown';

  }


  // ==========================================
  // VIEW PRODUCT
  // ==========================================

  viewProduct(product: Product): void {

    console.log(
      'Viewing product:',
      product
    );

    this.router.navigate([
      '/products',
      product.id
    ]);

  }


  // ==========================================
  // CLEAR CART
  // ==========================================

  clearCart(): void {

  if (!this.cart) {
    return;
  }

  this.cartService.clearCart().subscribe({

    next: () => {

      console.log('Cart cleared successfully');

      this.cartProducts = [];

      if (this.cart) {
        this.cart.items = [];
      }

      this.total = 0;

    },

    error: (error) => {

      console.error(
        'Clear cart error:',
        error
      );

      alert('Unable to clear cart');

    }

  });

}


  // ==========================================
  // CONTINUE SHOPPING
  // ==========================================

  continueShopping(): void {

    this.router.navigate([
      '/products'
    ]);

  }


  // ==========================================
  // CHECKOUT
  // ==========================================

  checkout(): void {

    this.router.navigate([
      '/checkout'
    ]);

  }

}