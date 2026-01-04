import { Component, DestroyRef, inject, OnInit, Signal, signal } from '@angular/core';
import { ProductCategory } from '../../common/product-category';
import { ProductCategoryService } from '../../services/product-category-service';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-product-category-menu',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './product-category-menu.html',
  styleUrl: './product-category-menu.css',
})
export class ProductCategoryMenu implements OnInit {
  private categoryService = inject(ProductCategoryService);
  private destroyRef = inject(DestroyRef);

  productCategories = signal<ProductCategory[]>([]);

  ngOnInit(): void {
    this.categoryService
      .getCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.productCategories.set(data),
        error: (error: Error) => console.log('Something went wrong'),
      });
  }
}
