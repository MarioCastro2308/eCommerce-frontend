import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { Product } from '../common/product';
import { ProductsRes } from '../model/ProductsRes';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private baseUrl = 'http://localhost:8080/api/products';
  private httpClient = inject(HttpClient);

  findById(id: number): Observable<Product> {
    const url = `${this.baseUrl}/${id}`;
    return this.httpClient.get<Product>(url).pipe(
      catchError((error) => {
        console.log(error);
        return throwError(() => new Error(error.message));
      })
    );
  }

  // ===== LISTADOS PAGINADOS =====

  findAll(page: number, size: number): Observable<ProductsRes> {
    return this.getPage(this.baseUrl, page, size);
  }

  findByCategory(categoryId: number, page: number, size: number): Observable<ProductsRes> {
    const url = `${this.baseUrl}/search/findByCategoryId?id=${categoryId}`;

    return this.getPage(url, page, size);
  }

  findByName(name: string, page: number, size: number): Observable<ProductsRes> {
    const url = `${this.baseUrl}/search/findByNameContaining?name=${name}`;

    return this.getPage(url, page, size);
  }

  private getPage(url: string, page: number, size: number): Observable<ProductsRes> {
    const params = new HttpParams()
      .set('page', (page - 1).toString()) // Angular 1-based → Spring 0-based
      .set('size', size.toString());

    return this.httpClient.get<ProductsRes>(url, { params });
  }
}
