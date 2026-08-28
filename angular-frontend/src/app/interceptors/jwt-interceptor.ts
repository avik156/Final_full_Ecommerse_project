import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {

  const token = sessionStorage.getItem('jwtToken');

  // ==========================================
  // PUBLIC AUTH APIs
  // ==========================================

  const isAuthRequest =
    req.url.includes('/api/v1/auth/login') ||
    req.url.includes('/api/v1/auth/customer_signup') ||
    req.url.includes('/api/v1/auth/store_signup');

  // Do NOT send JWT for login/register
  if (isAuthRequest) {
    return next(req);
  }


  // ==========================================
  // NO TOKEN
  // ==========================================

  if (!token) {
    return next(req);
  }


  // ==========================================
  // ADD JWT
  // ==========================================

  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(authReq);

};