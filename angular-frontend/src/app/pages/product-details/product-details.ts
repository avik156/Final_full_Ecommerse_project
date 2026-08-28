import { Component, OnInit, inject } from '@angular/core';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';

import {
  CommonModule
} from '@angular/common';

import {
  Auth
} from '../../services/auth';

import { Product } from '../../models/product';


@Component({
  selector: 'app-product-details',

  standalone: true,

  imports: [
    CommonModule
  ],

  templateUrl: './product-details.html',

  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {


  // ======================================================
  // INJECT SERVICES
  // ======================================================

  private readonly http = inject(HttpClient);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly auth = inject(Auth);


  // ======================================================
  // API URL
  // ======================================================

  private readonly API_URL =
    'http://localhost:8080';


  // ======================================================
  // VARIABLES
  // ======================================================

  product: Product | null = null;

  loading = false;

  addingToCart = false;

  errorMessage = '';

  successMessage = '';

  quantity = 1;


  // ======================================================
  // SELECTED SIZE
  // ======================================================

  selectedSize: any = null;


  // ======================================================
  // ON INIT
  // ======================================================

  ngOnInit(): void {

    console.log(
      'Product details page opened'
    );

    this.loadProduct();

  }


  // ======================================================
  // LOAD PRODUCT
  // ======================================================

  loadProduct(): void {

    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';

    // -----------------------------------------------
    // GET PRODUCT ID FROM URL
    // -----------------------------------------------

    const productId =
      this.route.snapshot.paramMap.get('id');


    console.log(
      'Product ID:',
      productId
    );


    if (!productId) {

      this.loading = false;

      this.errorMessage =
        'Product ID not found.';

      console.error(
        'Product ID not found in URL.'
      );

      return;

    }


    // -----------------------------------------------
    // PRODUCT API
    // -----------------------------------------------

    const url =
      `${this.API_URL}/api/v1/product/${productId}`;


    console.log(
      'Calling Product Details API:',
      url
    );


    // -----------------------------------------------
    // CALL API
    // -----------------------------------------------

    this.http.get<any>(url)
      .subscribe({

        // ==========================================
        // SUCCESS
        // ==========================================

        next: (response) => {

          console.log(
            'Product details response:',
            response
          );


          // -----------------------------------------
          // HANDLE API RESPONSE
          // -----------------------------------------

          if (response?.data) {

            this.product =
              response.data;

          } else {

            this.product =
              response;

          }


          console.log(
            'Product loaded:',
            this.product
          );


          this.loading = false;

        },


        // ==========================================
        // ERROR
        // ==========================================

        error: (error) => {

          console.error(
            'Error loading product:',
            error
          );


          this.loading = false;

          this.errorMessage =
            'Unable to load product details.';

        }

      });

  }


  // ======================================================
  // SELECT SIZE
  // ======================================================

  selectSize(size: any): void {

    if (!size) {
      return;
    }


    // -----------------------------------------------
    // OUT OF STOCK
    // -----------------------------------------------

    if (size.quantity <= 0) {

      console.log(
        'Selected size is out of stock:',
        size
      );

      return;

    }


    // -----------------------------------------------
    // SAVE SELECTED SIZE
    // -----------------------------------------------

    this.selectedSize = size;


    // -----------------------------------------------
    // CLEAR OLD MESSAGES
    // -----------------------------------------------

    this.errorMessage = '';

    this.successMessage = '';


    console.log(
      'Selected size:',
      this.selectedSize
    );

  }


  // ======================================================
  // INCREASE QUANTITY
  // ======================================================

  increaseQuantity(): void {

    this.quantity++;

  }


  // ======================================================
  // DECREASE QUANTITY
  // ======================================================

  decreaseQuantity(): void {

    if (this.quantity > 1) {

      this.quantity--;

    }

  }


  // ======================================================
  // ADD TO CART
  // ======================================================

  addToCart(): void {

    console.log(
      'Add to cart clicked'
    );


    // ==================================================
    // CHECK PRODUCT
    // ==================================================

    if (!this.product) {

      console.error(
        'Product is not loaded.'
      );

      this.errorMessage =
        'Product information is not available.';

      return;

    }


    // ==================================================
    // CHECK SIZE
    // ==================================================

    const sizes =
      this.product.brands?.[0]?.sizes ?? [];


    // If product has sizes,
    // user MUST select one.

    if (
      sizes.length > 0 &&
      !this.selectedSize
    ) {

      this.errorMessage =
        'Please select an available option first.';

      return;

    }


    // ==================================================
    // CHECK SELECTED SIZE STOCK
    // ==================================================

    if (
      this.selectedSize &&
      this.selectedSize.quantity <= 0
    ) {

      this.errorMessage =
        'The selected option is out of stock.';

      return;

    }


    // ==================================================
    // CHECK LOGIN
    // ==================================================

    if (!this.auth.isLoggedIn()) {

      console.log(
        'User is not logged in.'
      );


      this.router.navigate(
        ['/login'],
        {
          queryParams: {
            returnUrl:
              this.router.url
          }
        }
      );


      return;

    }


    // ==================================================
    // GET USER ID
    // ==================================================

    const userId =
      this.auth.getUserId();


    console.log(
      'Logged in User ID:',
      userId
    );


    // ==================================================
    // USER ID CHECK
    // ==================================================

    if (!userId) {

      console.error(
        'User ID not found in localStorage.'
      );


      this.errorMessage =
        'User information not found. Please login again.';


      this.auth.logout();


      this.router.navigate(
        ['/login'],
        {
          queryParams: {
            returnUrl:
              this.router.url
          }
        }
      );


      return;

    }


    // ==================================================
    // CHECK QUANTITY
    // ==================================================

    if (this.quantity <= 0) {

      this.errorMessage =
        'Quantity must be at least 1.';

      return;

    }


    // ==================================================
    // GET BRAND
    // ==================================================

    const brand =
      this.product.brands?.[0]?.brand;


    if (!brand) {

      this.errorMessage =
        'Product brand information is unavailable.';

      return;

    }


    // ==================================================
    // CREATE REQUEST
    // ==================================================

    const request = {

      productId:
        this.product.id,

      brandId:
        brand.id,

      quantity:
        this.quantity,

      price:
        brand.price,

      userId:
        userId

    };


    console.log(
      'Selected size:',
      this.selectedSize
    );


    console.log(
      'Adding product to cart:',
      request
    );


    // ==================================================
    // CART ID
    // ==================================================

    const cartId =
      localStorage.getItem('cartId');


    console.log(
      'Existing Cart ID:',
      cartId
    );


    // ==================================================
    // HEADERS
    // ==================================================

    let headers =
      new HttpHeaders();


    if (cartId) {

      headers =
        headers.set(
          'X-CART-ID',
          cartId
        );

    }


    // ==================================================
    // LOADING
    // ==================================================

    this.addingToCart = true;

    this.errorMessage = '';

    this.successMessage = '';


    // ==================================================
    // CART API
    // ==================================================

    const url =
      `${this.API_URL}/api/v1/cart/add`;


    console.log(
      'Calling Cart API:',
      url
    );


    // ==================================================
    // SEND REQUEST
    // ==================================================

    this.http.post(
      url,
      request,
      {
        headers: headers,

        observe: 'response',

        responseType: 'text'
      }
    )
    .subscribe({

      // =================================================
      // SUCCESS
      // =================================================

      next: (response) => {

        console.log(
          'Cart response:',
          response
        );


        this.addingToCart = false;


        // -----------------------------------------------
        // GET CART ID FROM RESPONSE HEADER
        // -----------------------------------------------

        const newCartId =
          response.headers.get(
            'X-CART-ID'
          );


        console.log(
          'New Cart ID:',
          newCartId
        );


        // -----------------------------------------------
        // SAVE CART ID
        // -----------------------------------------------

        if (newCartId) {

          localStorage.setItem(
            'cartId',
            newCartId
          );


          console.log(
            'Cart ID saved:',
            newCartId
          );

        }


        // -----------------------------------------------
        // SUCCESS MESSAGE
        // -----------------------------------------------

        this.successMessage =
          this.selectedSize
            ? `${this.product?.name} (${this.selectedSize.size}) added to cart successfully!`
            : `${this.product?.name} added to cart successfully!`;


        console.log(
          'Product added to cart successfully.'
        );


        // -----------------------------------------------
        // GO TO CART
        // -----------------------------------------------

        setTimeout(() => {

          this.router.navigate(
            ['/cart']
          );

        }, 700);

      },


      // =================================================
      // ERROR
      // =================================================

      error: (error) => {

        console.error(
          'Add to cart error:',
          error
        );


        this.addingToCart = false;


        // -----------------------------------------------
        // UNAUTHORIZED
        // -----------------------------------------------

        if (error.status === 401) {

          this.errorMessage =
            'Your session has expired. Please login again.';


          this.auth.logout();


          this.router.navigate(
            ['/login'],
            {
              queryParams: {
                returnUrl:
                  this.router.url
              }
            }
          );


          return;

        }


        // -----------------------------------------------
        // FORBIDDEN
        // -----------------------------------------------

        if (error.status === 403) {

          this.errorMessage =
            'You are not authorized to add products to cart.';

          return;

        }


        // -----------------------------------------------
        // BAD REQUEST
        // -----------------------------------------------

        if (error.status === 400) {

          this.errorMessage =
            'Invalid cart request. Please try again.';

          return;

        }


        // -----------------------------------------------
        // GENERAL ERROR
        // -----------------------------------------------

        this.errorMessage =
          'Unable to add product to cart. Please try again.';

      }

    });

  }


  // ======================================================
  // BUY NOW
  // ======================================================

  buyNow(): void {

    console.log(
      'Buy Now clicked'
    );


    if (!this.product) {

      this.errorMessage =
        'Product information is not available.';

      return;

    }


    const sizes =
      this.product.brands?.[0]?.sizes ?? [];


    // Check size

    if (
      sizes.length > 0 &&
      !this.selectedSize
    ) {

      this.errorMessage =
        'Please select an available option first.';

      return;

    }


    // For now, use the same cart flow.
    // Later we can make this directly
    // go to checkout.

    this.addToCart();

  }


  // ======================================================
  // GO TO CART
  // ======================================================

  goToCart(): void {

    this.router.navigate(
      ['/cart']
    );

  }


  // ======================================================
  // GO BACK TO PRODUCTS
  // ======================================================

  goBack(): void {

    this.router.navigate(
      ['/products']
    );

  }

}