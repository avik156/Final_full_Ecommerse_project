import { Component, inject } from '@angular/core';
import {
  FormsModule,
  NgForm
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // ==========================================
  // FORM DATA
  // ==========================================

  name = '';

  userName = '';

  email = '';

  password = '';

  confirmPassword = '';

  loading = false;

  errorMessage = '';

  successMessage = '';


  // ==========================================
  // REGISTER
  // ==========================================

  register(form: NgForm): void {

    if (form.invalid) {
      return;
    }

    // Check password
    if (this.password !== this.confirmPassword) {

      this.errorMessage =
        'Passwords do not match.';

      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';


    // ==========================================
    // REQUEST
    // ==========================================

    const request = {

      name: this.name,

      userName: this.userName,

      email: this.email,

      password: this.password

    };


    console.log(
      'Register request:',
      request
    );


    // ==========================================
    // CALL BACKEND
    // ==========================================

    this.auth.register(request).subscribe({

      next: (response) => {

        console.log(
          'Registration response:',
          response
        );

        this.loading = false;

        this.successMessage =
          'Registration successful!';


        // Get return URL
        const returnUrl =
          this.route.snapshot.queryParamMap
            .get('returnUrl');


        // Go to login
        setTimeout(() => {

          if (returnUrl) {

            this.router.navigate(
              ['/login'],
              {
                queryParams: {
                  returnUrl: returnUrl
                }
              }
            );

          } else {

            this.router.navigate(
              ['/login']
            );

          }

        }, 1500);

      },


      error: (error) => {

        console.error(
          'Registration error:',
          error
        );

        this.loading = false;


        if (
          error.status === 500 &&
          error.error?.data
        ) {

          this.errorMessage =
            error.error.data;

        } else if (
          error.status === 403
        ) {

          this.errorMessage =
            'Registration is forbidden. Please check the backend security configuration.';

        } else {

          this.errorMessage =
            'Unable to register. Please try again.';

        }

      }

    });

  }


  // ==========================================
  // GO TO LOGIN
  // ==========================================

  goToLogin(): void {

    const returnUrl =
      this.route.snapshot.queryParamMap
        .get('returnUrl');


    if (returnUrl) {

      this.router.navigate(
        ['/login'],
        {
          queryParams: {
            returnUrl: returnUrl
          }
        }
      );

    } else {

      this.router.navigate(
        ['/login']
      );

    }

  }

}