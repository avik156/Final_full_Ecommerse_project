import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-navbar',

  standalone: true,

  imports: [],

  templateUrl: './navbar.html',

  styleUrl: './navbar.css'
})
export class Navbar {

  private readonly router = inject(Router);

  readonly auth = inject(Auth);


  // ==========================================
  // HOME
  // ==========================================

  goHome(): void {

    this.router.navigate(['/']);

  }


  // ==========================================
  // PRODUCTS
  // ==========================================

  goProducts(): void {

    this.router.navigate(['/products']);

  }


  // ==========================================
  // ORDERS
  // ==========================================

  goOrders(): void {

    this.router.navigate(['/orders']);

  }


  // ==========================================
  // CART
  // ==========================================

  goCart(): void {

    this.router.navigate(['/cart']);

  }


  // ==========================================
  // LOGIN
  // ==========================================

  goLogin(): void {

    this.router.navigate(['/login']);

  }


  // ==========================================
  // REGISTER
  // ==========================================

  goRegister(): void {

    this.router.navigate(['/register']);

  }


  // ==========================================
  // LOGOUT
  // ==========================================

  logout(): void {

    this.auth.logout();

    this.router.navigate(['/']);

  }

}