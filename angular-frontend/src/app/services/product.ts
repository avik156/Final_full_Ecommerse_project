import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Product } from '../models/product';

export interface ApiResponse<T> {
  status: string;
  id: number;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly http = inject(HttpClient);

  private readonly API_URL =
    'http://localhost:8080/api/v1/product';


  // ==========================================
  // Search Products
  // ==========================================

  searchProducts(
    keyword: string
  ): Observable<ApiResponse<Product[]>> {

    const params = new HttpParams()
      .set('keyword', keyword);

    return this.http.get<ApiResponse<Product[]>>(
      `${this.API_URL}/list/search`,
      { params }
    );
  }


  // ==========================================
  // Get Categories
  // ==========================================

  getCategories(): Observable<ApiResponse<any[]>> {

    return this.http.get<ApiResponse<any[]>>(
      `${this.API_URL}/list/categories`
    );
  }


  // ==========================================
  // Get Product By ID
  // ==========================================

  getProductById(
    id: number
  ): Observable<ApiResponse<Product>> {

    return this.http.get<ApiResponse<Product>>(
      `${this.API_URL}/${id}`
    );
  }

}