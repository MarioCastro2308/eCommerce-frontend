import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ShopFormService } from '../../services/shop-form-service';
import { CartService } from '../../services/cart-service';
import { CurrencyPipe } from '@angular/common';
import { Country } from '../../common/country';
import { State } from '../../common/state';
import { ShopValidators } from '../../validators/shop-validators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CheckoutService } from '../../services/checkout-service';
import { Router } from '@angular/router';
import { Order } from '../../model/entities/Order';
import { OrderItem } from '../../model/entities/OrderItem';
import { PurchaseRequest } from '../../model/api/purchase-request';

type AddressGN = 'shippingAddress' | 'billingAddress';
type GroupNames = 'customer' | AddressGN | 'creditCard';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  private shopFormService = inject(ShopFormService);
  private cartService = inject(CartService);
  private destroyRef = inject(DestroyRef);
  private chekoutService = inject(CheckoutService);
  private router = inject(Router);

  cardMonths = this.shopFormService.cardMonths;
  cardYears = this.shopFormService.cardYears;
  totalQuantity = this.cartService.totalQuantity;
  totalPrice = this.cartService.totalPrice;

  countries = signal<Country[]>([]);
  statesForShippingAddress = signal<State[]>([]);
  statesForBillingAddress = signal<State[]>([]);
  isProcessingOrder = signal(false);

  checkoutFG = new FormGroup({
    customer: new FormGroup({
      firstName: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(2),
          ShopValidators.notOnlyWhitespace,
        ],
      }),
      lastName: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(2),
          ShopValidators.notOnlyWhitespace,
        ],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$'),
        ],
      }),
    }),
    shippingAddress: this.createAddressGroup(),
    billingAddress: this.createAddressGroup(),
    creditCard: new FormGroup({
      cardType: new FormControl('', [Validators.required]),
      nameOnCard: new FormControl('', [
        Validators.required,
        Validators.minLength(2),
        ShopValidators.notOnlyWhitespace,
      ]),
      cardNumber: new FormControl('', [Validators.required, Validators.pattern('[0-9]{16}')]),
      securityCode: new FormControl('', [Validators.required, Validators.pattern('[0-9]{3}')]),
      expirationMonth: new FormControl<number>(this.shopFormService.currentMonth),
      expirationYear: new FormControl<number>(this.shopFormService.currentYear),
    }),
  });

  ngOnInit(): void {
    this.shopFormService
      .getCountries()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.countries.set(data);
        },
      });
  }

  private createAddressGroup() {
    return new FormGroup({
      street: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(2),
          ShopValidators.notOnlyWhitespace,
        ],
      }),
      city: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(2),
          ShopValidators.notOnlyWhitespace,
        ],
      }),
      state: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      country: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      zipCode: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(2),
          ShopValidators.notOnlyWhitespace,
        ],
      }),
    });
  }

  reuseAddress(reuse: boolean) {
    if (reuse) {
      this.checkoutFG.controls.billingAddress.patchValue(
        this.checkoutFG.controls.shippingAddress.value
      );
      this.statesForBillingAddress.set(this.statesForShippingAddress());
    } else {
      this.checkoutFG.controls.billingAddress.reset();
      this.statesForBillingAddress.set([]);
    }
  }

  handleDate(selectedYear: number, selectedMonth: number) {
    this.shopFormService.selectedYear.set(selectedYear);
    if (selectedYear === this.shopFormService.currentYear) {
      if (selectedMonth && !this.shopFormService.cardMonths().includes(selectedMonth)) {
        this.checkoutFG.controls.creditCard.controls.expirationMonth.setValue(
          this.shopFormService.currentMonth
        );
      }
    }
  }

  getStates(addressType: AddressGN) {
    const formGroup = this.checkoutFG.get(addressType) as FormGroup;
    const country: Country = formGroup.get('country')!.value;

    const stateSignal =
      addressType === 'shippingAddress'
        ? this.statesForShippingAddress
        : this.statesForBillingAddress;

    if (country && country.code) {
      console.log(country.code);
      this.shopFormService.getStates(country.code).subscribe((data) => stateSignal.set(data));
    }
  }

  isValidField(groupName: GroupNames, fieldName: string): boolean | null {
    const control = this.checkoutFG.get(`${groupName}.${fieldName}`);
    return control ? control.errors && control.touched : false;
  }

  getFieldError(groupName: GroupNames, fieldName: string): string | null {
    const control = this.checkoutFG.get(`${groupName}.${fieldName}`);
    if (!control || !control.errors) return null;

    const errors = control.errors;

    for (const key of Object.keys(errors)) {
      switch (key) {
        case 'required':
        case 'notOnlyWhitespace':
          return 'Este campo es obligatorio.';
        case 'pattern':
          return `El formato del ${fieldName}  es invalido`;
        case 'minlength':
          return `Mínimo ${errors['minlength'].requiredLength} caracteres.`;
      }
    }
    return null;
  }

  resetCart() {
    this.cartService.resetCart();
    this.checkoutFG.reset();
    this.router.navigateByUrl('/products');
  }

  onSubmit() {
    if (this.checkoutFG.invalid) {
      this.checkoutFG.markAllAsTouched();
      return;
    }

    if (this.isProcessingOrder()) {
      return;
    }

    this.isProcessingOrder.set(true);

    let order: Order = {
      totalPrice: this.totalPrice(),
      totalQuantity: this.totalQuantity(),
    };

    const cartItems = this.cartService.cartItems();

    let orderItems: OrderItem[] = cartItems.map((item) => new OrderItem(item));

    const shipping = this.checkoutFG.controls.shippingAddress.getRawValue();
    const billing = this.checkoutFG.controls.billingAddress.getRawValue();

    let purchase: PurchaseRequest = {
      customer: this.checkoutFG.controls.customer.getRawValue(),
      shippingAddress: { ...shipping, country: (shipping.country as any).name },
      billingAddress: { ...billing, country: (billing.country as any).name },
      order: order,
      orderItems: orderItems,
    };

    console.log(purchase);
    this.chekoutService.placeOrder(purchase).subscribe({
      next: (response) => {
        alert(`Order received.\nOrder tracking number: ${response.orderTrackingNumber}`);
        this.resetCart();
      },
      error: (err) => {
        alert(`There was an error: ${err.message}`);
      },
    });
  }
}
