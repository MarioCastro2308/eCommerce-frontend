import { Component, inject } from '@angular/core';
import { ProductService } from '../../services/product-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-search',
  imports: [],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  private router = inject(Router);

  searchProducts(text: string) {
    this.router.navigate(['/products/search', text]);
  }
}
