import { Component, inject } from '@angular/core';

import {
  FormsModule,
  NgForm
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  Auth
} from '../../services/auth';


@Component({
  selector: 'app-login',

  standalone: true,

  imports: [
    FormsModule
  ],

  templateUrl: './login.html',

  styleUrl: './login.css'
})
export class Login {

  private readonly auth =
    inject(Auth);

  private readonly router =
    inject(Router);

  private readonly route =
    inject(ActivatedRoute);


  userName = '';

  password = '';

  loading = false;

  errorMessage = '';


  // ==========================================
  // LOGIN
  // ==========================================

  login(form: NgForm): void {

    if (form.invalid) {
      return;
    }


    this.loading = true;

    this.errorMessage = '';


    const request = {

      userName: this.userName,

      password: this.password

    };


    console.log(
      'Login request:',
      request
    );


    this.auth.login(request).subscribe({

      next: (response) => {

        console.log(
          'Login response:',
          response
        );


        // ======================================
        // SAVE JWT
        // ======================================

        const token =
          response.data;

        this.auth.saveToken(token);


        // ======================================
        // GET USER ID FROM JWT
        // ======================================

        try {

          const payload =
            JSON.parse(
              atob(
                token
                  .split('.')[1]
                  .replace(/-/g, '+')
                  .replace(/_/g, '/')
              )
            );

          console.log(
            'JWT payload:',
            payload
          );


          const userId =
            payload.userId ||
            payload.id ||
            payload.user_id;


          if (userId) {

            this.auth.saveUserId(
              Number(userId)
            );

            console.log(
              'User ID saved:',
              userId
            );

          } else {

            console.warn(
              'No userId found inside JWT'
            );

          }

        } catch (error) {

          console.error(
            'Unable to decode JWT:',
            error
          );

        }


        this.loading = false;


        // ======================================
        // RETURN TO PREVIOUS PAGE
        // ======================================

        const returnUrl =
          this.route.snapshot
            .queryParamMap
            .get('returnUrl');


        if (returnUrl) {

          this.router.navigateByUrl(
            returnUrl
          );

        } else {

          this.router.navigate(
            ['/']
          );

        }

      },


      error: (error) => {

        console.error(
          'Login error:',
          error
        );


        this.loading = false;


        if (error.status === 401) {

          this.errorMessage =
            'Invalid username or password.';

        } else {

          this.errorMessage =
            'Unable to login. Please try again.';

        }

      }

    });

  }


  // ==========================================
  // REGISTER
  // ==========================================

  goToRegister(): void {

    const returnUrl =
      this.route.snapshot
        .queryParamMap
        .get('returnUrl');


    if (returnUrl) {

      this.router.navigate(
        ['/register'],
        {
          queryParams: {
            returnUrl: returnUrl
          }
        }
      );

    } else {

      this.router.navigate(
        ['/register']
      );

    }

  }

}