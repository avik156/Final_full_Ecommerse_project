import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpResponse
} from '@angular/common/http';

import { Observable } from 'rxjs';


// ==========================================
// Add To Cart Request
// ==========================================

export interface AddToCartRequest {

  productId: number;

  brandId: number;

  quantity: number;

  price: number;

}


// ==========================================
// Cart Item
// ==========================================

export interface CartItem {

  id: number;

  productId: number;

  brandId: number;

  quantity: number;

  price: number;

}


// ==========================================
// Cart
// ==========================================

export interface Cart {

  id: number;

  uuid: string;

  userId: number | null;

  items: CartItem[];

}


// ==========================================
// Cart Service
// ==========================================

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly http = inject(HttpClient);

  private readonly API_URL =
    'http://localhost:8080/api/v1/cart';

  private readonly CART_ID_KEY =
    'cartId';


  // ==========================================
  // ADD PRODUCT TO CART
  // ==========================================

  addToCart(
    request: AddToCartRequest
  ): Observable<HttpResponse<string>> {

    const cartId =
      localStorage.getItem(this.CART_ID_KEY);


    let headers = new HttpHeaders();


    // If cart already exists,
    // send its UUID to backend

    if (cartId) {

      headers = headers.set(
        'X-CART-ID',
        cartId
      );

    }


    return this.http.post(
      `${this.API_URL}/add`,
      request,
      {
        headers: headers,
        observe: 'response',
        responseType: 'text'
      }
    );

  }


  // ==========================================
  // GET CART ID
  // ==========================================

  getCartId(): string | null {

    return localStorage.getItem(
      this.CART_ID_KEY
    );

  }


  // ==========================================
  // SAVE CART ID
  // ==========================================

  setCartId(cartId: string): void {

    localStorage.setItem(
      this.CART_ID_KEY,
      cartId
    );

  }


  // ==========================================
  // GET CART
  // ==========================================

  getCart(): Observable<Cart> {

    const cartId =
      this.getCartId();


    if (!cartId) {

      throw new Error(
        'Cart ID not found'
      );

    }


    return this.http.get<Cart>(
      `${this.API_URL}/${cartId}`
    );

  }


  // ==========================================
  // CLEAR CART
  // ==========================================

  clearCart(): Observable<void> {

    const cartId =
      this.getCartId();


    if (!cartId) {

      throw new Error(
        'Cart ID not found'
      );

    }


    return this.http.delete<void>(
      `${this.API_URL}/${cartId}/clear`
    );

  }

}