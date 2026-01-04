import { inject, Injectable } from '@angular/core';
import { PurchaseRequest } from '../model/api/purchase-request';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class CheckoutService {
  private baseUrl = 'http://localhost:8080/api/checkout';
  private httpClient = inject(HttpClient);

  placeOrder(purchase: PurchaseRequest): Observable<any> {
    return this.httpClient.post<PurchaseRequest>(`${this.baseUrl}/purchase`, purchase);
  }
}
