import { Component, inject } from '@angular/core';
import { CartService } from '../../services/cart-service';
import { CurrencyPipe } from '@angular/common';
import { CartItem } from '../../common/cart-item';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart-details',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart-details.html',
  styleUrl: './cart-details.css',
})
export class CartDetails {
  private cartService = inject(CartService);
  cartItems = this.cartService.cartItems;
  totalQuantity = this.cartService.totalQuantity;
  totalPrice = this.cartService.totalPrice;

  incrementQuantity(item: CartItem) {
    this.cartService.addToCart(item);
  }

  decrementQuantity(item: CartItem) {
    this.cartService.decrementQuantity(item);
  }

  remove(itemId: number) {
    this.cartService.removeItem(itemId);
  }
}
