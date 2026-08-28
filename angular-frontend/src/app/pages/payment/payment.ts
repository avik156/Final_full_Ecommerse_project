import { Component, inject } from '@angular/core';
import {
  ActivatedRoute,
  Router
} from '@angular/router';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [],
  templateUrl: './payment.html',
  styleUrl: './payment.css'
})
export class Payment {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);


  // ==========================================
  // ORDER DETAILS
  // ==========================================

  orderId: number | null = null;

  totalAmount: number = 0;


  // ==========================================
  // PAYMENT METHOD
  // ==========================================

  selectedPaymentMethod = 'UPI';


  // ==========================================
  // UI STATE
  // ==========================================

  processingPayment = false;

  errorMessage = '';


  // ==========================================
  // INITIALIZE
  // ==========================================

  ngOnInit(): void {

    this.orderId = Number(
      this.route.snapshot.paramMap.get('orderId')
    );


    const amount =
      this.route.snapshot.queryParamMap.get('amount');


    if (amount) {

      this.totalAmount = Number(amount);

    }


    console.log(
      'Payment page opened'
    );

    console.log(
      'Order ID:',
      this.orderId
    );

    console.log(
      'Amount:',
      this.totalAmount
    );

  }


  // ==========================================
  // SELECT PAYMENT METHOD
  // ==========================================

  selectPaymentMethod(
    method: string
  ): void {

    this.selectedPaymentMethod = method;

    console.log(
      'Selected payment method:',
      method
    );

  }


  // ==========================================
  // PAY NOW
  // ==========================================

  payNow(): void {

    if (!this.orderId) {

      this.errorMessage =
        'Invalid order.';

      return;

    }


    if (this.totalAmount <= 0) {

      this.errorMessage =
        'Invalid payment amount.';

      return;

    }


    this.processingPayment = true;

    this.errorMessage = '';


    console.log(
      'Starting payment...'
    );

    console.log(
      'Order ID:',
      this.orderId
    );

    console.log(
      'Amount:',
      this.totalAmount
    );

    console.log(
      'Payment method:',
      this.selectedPaymentMethod
    );


    /*
     * PAYMENT SERVICE WILL BE CALLED HERE
     *
     * For now we are only creating
     * the payment page.
     *
     * Later:
     *
     * this.http.post(...)
     */


    setTimeout(() => {

      this.processingPayment = false;

      console.log(
        'Payment simulation successful'
      );


      // TEMPORARY
      // Later this will happen only
      // after Payment Service confirms payment.

      this.router.navigate(
        ['/orders']
      );

    }, 1500);

  }


  // ==========================================
  // BACK TO CHECKOUT
  // ==========================================

  backToCheckout(): void {

    this.router.navigate(
      ['/checkout']
    );

  }

}