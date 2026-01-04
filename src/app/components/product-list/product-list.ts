import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ProductService } from '../../services/product-service';
import { Product } from '../../common/product';
import { ActivatedRoute, Params, RouterLink } from '@angular/router';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import { Observable, switchMap, tap } from 'rxjs';
import { ProductsRes } from '../../model/ProductsRes';
import { CurrencyPipe } from '@angular/common';
import { CartItem } from '../../common/cart-item';
import { CartService } from '../../services/cart-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, NgbPagination, CurrencyPipe],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private destroyRef = inject(DestroyRef);
  private activatedRoute = inject(ActivatedRoute);

  // Component state
  products = signal<Product[]>([]);
  page = signal(1);
  pageSize = signal(5);
  totalElements = signal(0);

  ngOnInit(): void {
    this.activatedRoute.params
      .pipe(
        tap(() => this.page.set(1)), // Reset página al cambiar ruta
        switchMap((params) => this.loadProducts(params)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response) => this.updateState(response),
        error: (error: Error) => console.log('Something went wrong'),
      });
  }

  // Reload the list of products
  private reload() {
    this.loadProducts(this.activatedRoute.snapshot.params).subscribe({
      next: (response) => this.updateState(response),
      error: (error: Error) => console.log('Something went wrong'),
    });
  }

  // Get the list of products for the current page and pageSize based on the params
  private loadProducts(params: Params): Observable<ProductsRes> {
    if (params['id']) {
      return this.productService.findByCategory(params['id'], this.page(), this.pageSize());
    } else if (params['name']) {
      return this.productService.findByName(params['name'], this.page(), this.pageSize());
    }
    return this.productService.findAll(this.page(), this.pageSize());
  }

  private updateState(response: ProductsRes) {
    this.products.set(response._embedded.products);
    this.page.set(response.page.number + 1);
    this.totalElements.set(response.page.totalElements);
  }

  onPageChange(newPageNumber: number) {
    this.page.set(newPageNumber);
    this.reload();
  }

  updatePageSize(newPageSize: number) {
    this.pageSize.set(newPageSize);
    this.page.set(1); // Re-start from page 1
    this.reload();
  }

  addToCart(product: Product) {
    const cartItem = new CartItem(product);
    this.cartService.addToCart(cartItem);
  }
}
