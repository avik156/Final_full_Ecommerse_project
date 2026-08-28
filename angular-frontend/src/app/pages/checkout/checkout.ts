import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  Router
} from '@angular/router';

import {
  HttpClient
} from '@angular/common/http';

import {
  forkJoin
} from 'rxjs';

import {
  Auth
} from '../../services/auth';

import {
  CartService,
  CartItem
} from '../../services/cart';

import {
  ProductService
} from '../../services/product';

import {
  Product
} from '../../models/product';


interface CheckoutItem {

  cartItem: CartItem;

  product: Product | null;

}


interface OrderResponse {

  message: string;

  orderId: number;

  totalAmount: number;

}


@Component({
  selector: 'app-checkout',

  standalone: true,

  imports: [],

  templateUrl: './checkout.html',

  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {


  private readonly auth =
    inject(Auth);

  private readonly router =
    inject(Router);

  private readonly http =
    inject(HttpClient);

  private readonly cartService =
    inject(CartService);

  private readonly productService =
    inject(ProductService);


  // =========================================================
  // VARIABLES
  // =========================================================

  loading = false;

  errorMessage = '';

  successMessage = '';

  cartId = '';

  checkoutItems: CheckoutItem[] = [];

  total = 0;


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    console.log(
      'Checkout page opened'
    );


    // ---------------------------------------------------------
    // CHECK LOGIN
    // ---------------------------------------------------------

    if (!this.auth.isLoggedIn()) {

      console.log(
        'User is not logged in. Redirecting to login...'
      );


      this.router.navigate(
        ['/login'],
        {
          queryParams: {
            returnUrl: '/checkout'
          }
        }
      );

      return;
    }


    console.log(
      'User is logged in. Showing checkout.'
    );


    // ---------------------------------------------------------
    // GET CART ID
    // ---------------------------------------------------------

    this.cartId =
      localStorage.getItem('cartId') || '';


    console.log(
      'Cart ID:',
      this.cartId
    );


    // ---------------------------------------------------------
    // CHECK CART
    // ---------------------------------------------------------

    if (!this.cartId) {

      this.errorMessage =
        'Cart not found. Please go back to your cart.';

      console.error(
        'Cart ID not found in localStorage.'
      );

    }

    if (this.cartId) {
      this.loadCheckoutItems();
    }

  }


  loadCheckoutItems(): void {

    this.loading = true;

    this.cartService.getCart().subscribe({

      next: (cart) => {

        if (!cart.items || cart.items.length === 0) {
          this.loading = false;
          this.errorMessage = 'Your cart is empty.';
          return;
        }

        const productRequests = cart.items.map((item) =>
          this.productService.getProductById(item.productId)
        );

        forkJoin(productRequests).subscribe({

          next: (responses: any[]) => {
            this.checkoutItems = cart.items.map((cartItem, index) => ({
              cartItem,
              product: responses[index]?.data ?? null
            }));

            this.total = this.checkoutItems.reduce(
              (sum, item) => sum + item.cartItem.price * item.cartItem.quantity,
              0
            );

            this.loading = false;
          },

          error: (error) => {
            console.error('Checkout product loading error:', error);
            this.loading = false;
            this.errorMessage = 'Unable to load your checkout details.';
          }

        });
      },

      error: (error) => {
        console.error('Checkout cart loading error:', error);
        this.loading = false;
        this.errorMessage = 'Unable to load your checkout details.';
      }

    });
  }


  getProductImage(product: Product | null): string | null {

    return product?.brands?.[0]?.brand?.images?.[0]?.url ?? null;

  }


  // =========================================================
  // PLACE ORDER
  // =========================================================

  placeOrder(): void {

    console.log(
      'Place Order clicked'
    );


    // ---------------------------------------------------------
    // CHECK LOGIN
    // ---------------------------------------------------------

    if (!this.auth.isLoggedIn()) {

      this.router.navigate(
        ['/login'],
        {
          queryParams: {
            returnUrl: '/checkout'
          }
        }
      );

      return;
    }


    // ---------------------------------------------------------
    // CHECK CART
    // ---------------------------------------------------------

    if (!this.cartId) {

      this.errorMessage =
        'Cart not found. Please go back to your cart.';

      return;
    }


    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';


    // =========================================================
    // STEP 1 — CREATE ORDER
    // =========================================================

    const orderUrl =
      'http://localhost:8080/api/v1/orders/place';


    console.log(
      'Calling Order API:',
      orderUrl
    );


    console.log(
      'Cart ID:',
      this.cartId
    );


    this.http.post<OrderResponse>(

      orderUrl,

      {},

      {
        headers: {
          'X-CART-ID': this.cartId
        }
      }

    )
    .subscribe({

      next: (orderResponse) => {

        console.log(
          'Order response:',
          orderResponse
        );


        const orderId =
          orderResponse.orderId;


        const totalAmount =
          orderResponse.totalAmount;


        console.log(
          'Created Order ID:',
          orderId
        );


        console.log(
          'Order Amount:',
          totalAmount
        );


        // -----------------------------------------------------
        // REMOVE CART ID
        // -----------------------------------------------------

        localStorage.removeItem(
          'cartId'
        );


        // =====================================================
        // STEP 2 — CREATE STRIPE PAYMENT
        // =====================================================

        this.createStripePayment(
          orderId,
          totalAmount
        );

      },


      error: (error) => {

        console.error(
          'Place order error:',
          error
        );


        this.loading = false;


        // -----------------------------------------------------
        // 401
        // -----------------------------------------------------

        if (error.status === 401) {

          this.errorMessage =
            'Your session has expired. Please login again.';


          this.auth.logout();


          this.router.navigate(
            ['/login'],
            {
              queryParams: {
                returnUrl: '/checkout'
              }
            }
          );


          return;
        }


        // -----------------------------------------------------
        // 400
        // -----------------------------------------------------

        if (error.status === 400) {

          this.errorMessage =
            'Your cart is empty.';

          return;
        }


        // -----------------------------------------------------
        // OTHER ERROR
        // -----------------------------------------------------

        this.errorMessage =
          'Unable to place order. Please try again.';

      }

    });

  }


  // =========================================================
  // CREATE STRIPE PAYMENT
  // =========================================================

  private createStripePayment(

    orderId: number,

    amount: number

  ): void {


    console.log(
      'Creating Stripe payment...'
    );


    console.log(
      'Order ID:',
      orderId
    );


    console.log(
      'Amount:',
      amount
    );


    // ---------------------------------------------------------
    // PAYMENT SERVICE
    // ---------------------------------------------------------

    const paymentUrl =
      `http://localhost:8080/api/v1/payment/checkout/${orderId}`
      + `?amount=${amount}`;


    console.log(
      'Calling Payment API:',
      paymentUrl
    );


    this.http.post(

      paymentUrl,

      null,

      {
        responseType: 'text'
      }

    )
    .subscribe({

      next: (stripeUrl) => {

        console.log(
          'Stripe Checkout URL:',
          stripeUrl
        );


        this.loading = false;


        // =====================================================
        // DIRECTLY REDIRECT TO STRIPE
        // =====================================================

        window.location.href =
          stripeUrl;

      },


      error: (error) => {

        console.error(
          'Payment creation error:',
          error
        );


        this.loading = false;


        this.errorMessage =
          'Unable to start payment. Please try again.';

      }

    });

  }


  // =========================================================
  // BACK TO CART
  // =========================================================

  backToCart(): void {

    this.router.navigate(
      ['/cart']
    );

  }

}