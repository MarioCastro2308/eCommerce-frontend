import { inject, Injectable } from '@angular/core';
import { ProductCategory } from '../common/product-category';
import { catchError, map, Observable, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ProductCategoryRes } from '../model/ProductCategoryRes';

@Injectable({
  providedIn: 'root',
})
export class ProductCategoryService {
  private baseUrl = 'http://localhost:8080/api/product-category';
  private httpClient = inject(HttpClient);

  getCategories(): Observable<ProductCategory[]> {
    return this.httpClient.get<ProductCategoryRes>(this.baseUrl).pipe(
      map((response) => response._embedded.productCategory),
      catchError((error) => {
        console.log(error);
        return throwError(() => new Error(error.message));
      })
    );
  }
}
