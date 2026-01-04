import { ResolveFn, Router } from '@angular/router';
import { Product } from '../common/product';
import { ProductService } from '../services/product-service';
import { inject } from '@angular/core';
import { catchError, EMPTY } from 'rxjs';

export const productResolver: ResolveFn<Product> = (route, state) => {
  const productService = inject(ProductService);
  const productId = route.paramMap.get('id')!;
  const router = inject(Router);

  return productService.findById(+productId).pipe(
    catchError(() => {
      router.navigate(['/products']);
      return EMPTY;
    })
  );
};
