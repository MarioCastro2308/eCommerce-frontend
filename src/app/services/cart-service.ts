import { computed, Injectable, signal } from '@angular/core';
import { CartItem } from '../common/cart-item';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private _cartItems = signal<CartItem[]>([]);
  cartItems = this._cartItems.asReadonly();
  totalPrice = computed(() =>
    this._cartItems().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );
  totalQuantity = computed(() => this._cartItems().reduce((sum, item) => sum + item.quantity, 0));

  addToCart(item: CartItem) {
    this._cartItems.update((currentItems) => {
      const existingItem = currentItems.find((tempItem) => tempItem.id === item.id);
      if (existingItem) {
        return currentItems.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      } else {
        return [...currentItems, item];
      }
    });
  }

  decrementQuantity(item: CartItem) {
    this._cartItems.update((currentItems) => {
      const existingItem = currentItems.find((tempItem) => tempItem.id === item.id);
      if (!existingItem) return currentItems;

      if (existingItem.quantity > 1) {
        return currentItems.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i));
      } else {
        return currentItems.filter((tempItem) => tempItem.id !== item.id);
      }
    });
  }

  removeItem(itemId: number) {
    this._cartItems.update((currentItems) => {
      return currentItems.filter((tempItem) => tempItem.id !== itemId);
    });
  }

  resetCart() {
    this._cartItems.set([]);
  }
}
