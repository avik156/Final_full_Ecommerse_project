import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Auth } from '../../services/auth';
import { ProductService } from '../../services/product';
import { Product } from '../../models/product';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders implements OnInit {

  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);


  // ==========================================
  // VARIABLES
  // ==========================================

  orders: any[] = [];

  loading = false;

  errorMessage = '';

  successMessage = '';

  userId: number | null = null;

  paymentOrderId: number | null = null;

  productDetails: Record<number, Product> = {};


  // ==========================================
  // INIT
  // ==========================================

  ngOnInit(): void {

    console.log('Orders page opened');


    // ==========================================
    // CHECK PAYMENT RESULT
    // ==========================================

    this.route.queryParams.subscribe(params => {

      const payment =
        params['payment'];

      const orderId =
        params['orderId'];


      console.log(
        'Payment:',
        payment
      );

      console.log(
        'Payment Order ID:',
        orderId
      );


      // ========================================
      // PAYMENT SUCCESS
      // ========================================

      if (
        payment === 'success'
        && orderId
      ) {

        this.paymentOrderId =
          Number(orderId);


        this.successMessage =
          `Payment successful! Order #${orderId} has been confirmed. 🎉`;


        console.log(
          'Payment successful for Order:',
          orderId
        );

      }


      // ========================================
      // PAYMENT CANCELLED
      // ========================================

      if (
        payment === 'cancelled'
      ) {

        this.errorMessage =
          'Payment was cancelled. Please try again if you want to complete your order.';


        console.log(
          'Payment cancelled'
        );

      }

    });


    // ==========================================
    // LOAD ORDERS
    // ==========================================

    this.loadOrders();

  }


  // ==========================================
  // LOAD ORDERS
  // ==========================================

  loadOrders(): void {

    this.loading = true;

    this.errorMessage = '';


    // ------------------------------------------
    // GET LOGGED-IN USER ID
    // ------------------------------------------

    this.userId =
      this.auth.getUserId();


    console.log(
      'Logged in User ID:',
      this.userId
    );


    // ------------------------------------------
    // CHECK USER ID
    // ------------------------------------------

    if (!this.userId) {

      this.loading = false;

      this.errorMessage =
        'Unable to identify the logged-in user. Please login again.';


      console.error(
        'User ID not found.'
      );


      return;

    }


    // ==========================================
    // ORDERS API
    // ==========================================

    const url =
      `http://localhost:8080/api/v1/orders/my-orders?userId=${this.userId}`;


    console.log(
      'Calling Orders API:',
      url
    );


    // ==========================================
    // HTTP REQUEST
    // ==========================================

    this.http.get<any[]>(url)
      .subscribe({

        // --------------------------------------
        // SUCCESS
        // --------------------------------------

        next: (response) => {

          console.log(
            'Orders response:',
            response
          );


          this.orders =
            response || [];


          this.loadProductDetails();


          console.log(
            'Orders loaded:',
            this.orders.length
          );


          // ------------------------------------
          // FIND JUST COMPLETED ORDER
          // ------------------------------------

          if (this.paymentOrderId) {

            const paidOrder =
              this.orders.find(
                order =>
                  Number(order.id) ===
                  this.paymentOrderId
              );


            if (paidOrder) {

              console.log(
                'Paid order found:',
                paidOrder
              );

            }

          }

        },


        // --------------------------------------
        // ERROR
        // --------------------------------------

        error: (error) => {

          console.error(
            'Orders API error:',
            error
          );


          this.loading = false;


          // ------------------------------------
          // UNAUTHORIZED
          // ------------------------------------

          if (error.status === 401) {

            this.errorMessage =
              'Your session has expired. Please login again.';


            return;

          }


          // ------------------------------------
          // NO ORDERS
          // ------------------------------------

          if (error.status === 404) {

            this.orders = [];

            return;

          }


          // ------------------------------------
          // OTHER ERROR
          // ------------------------------------

          this.errorMessage =
            'Unable to load your orders. Please try again.';

        }

      });

  }


  loadProductDetails(): void {

    const productIds = [
      ...new Set(
        this.orders.flatMap(order =>
          (order.items || []).map((item: any) => Number(item.productId))
        )
      )
    ];

    if (productIds.length === 0) {
      this.loading = false;
      return;
    }

    forkJoin(
      productIds.map(productId =>
        this.productService.getProductById(productId)
      )
    ).subscribe({

      next: (responses: any[]) => {
        responses.forEach((response, index) => {
          const product = response?.data as Product | undefined;

          if (product) {
            this.productDetails[productIds[index]] = product;
          }
        });

        this.loading = false;
      },

      error: (error) => {
        console.error('Order product details error:', error);
        this.loading = false;
      }

    });
  }


  getProduct(item: any): Product | null {

    return this.productDetails[Number(item.productId)] || null;

  }


  getProductImage(item: any): string | null {

    return this.getProduct(item)?.brands?.[0]?.brand?.images?.[0]?.url || null;

  }


  getProductBrand(item: any): string {

    return this.getProduct(item)?.brands?.[0]?.brand?.name || `Brand #${item.brandId}`;

  }


  // ==========================================
  // REFRESH ORDERS
  // ==========================================

  refreshOrders(): void {

    console.log(
      'Refreshing orders...'
    );


    this.successMessage = '';

    this.loadOrders();

  }


  // ==========================================
  // STATUS CLASS
  // ==========================================

  getStatusClass(status: string): string {

    if (!status) {

      return 'bg-gray-100 text-gray-600';

    }


    switch (
      status.toUpperCase()
    ) {

      case 'COMPLETED':

        return 'bg-green-100 text-green-700';


      case 'CREATED':

        return 'bg-yellow-100 text-yellow-700';


      case 'PENDING':

        return 'bg-blue-100 text-blue-700';


      case 'CANCELLED':

        return 'bg-red-100 text-red-700';


      default:

        return 'bg-gray-100 text-gray-600';

    }

  }


  // ==========================================
  // FORMAT STATUS
  // ==========================================

  formatStatus(status: string): string {

    if (!status) {

      return 'Unknown';

    }


    return status.charAt(0).toUpperCase()
      + status.slice(1).toLowerCase();

  }

}