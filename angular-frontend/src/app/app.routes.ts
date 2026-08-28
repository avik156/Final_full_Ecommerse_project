import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Products } from './pages/products/products';
import { ProductDetails } from './pages/product-details/product-details';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { Orders } from './pages/orders/orders';
import { Payment } from './pages/payment/payment';


export const routes: Routes = [

  // ==========================================
  // HOME
  // ==========================================

  {
    path: '',
    component: Home
  },


  // ==========================================
  // AUTH
  // ==========================================

  {
    path: 'login',
    component: Login
  },

  {
    path: 'register',
    component: Register
  },


  // ==========================================
  // PRODUCTS
  // ==========================================

  {
    path: 'products',
    component: Products
  },

  {
    path: 'products/:id',
    component: ProductDetails
  },


  // ==========================================
  // CART
  // ==========================================

  {
    path: 'cart',
    component: Cart
  },


  // ==========================================
  // CHECKOUT
  // ==========================================

  {
    path: 'checkout',
    component: Checkout
  },


  // ==========================================
  // PAYMENT
  // ==========================================

  {
    path: 'payment/:orderId',
    component: Payment
  },


  // ==========================================
  // ORDERS
  // ==========================================

  {
    path: 'orders',
    component: Orders
  },


  // ==========================================
  // INVALID ROUTE
  // ==========================================

  {
    path: '**',
    redirectTo: ''
  }

];