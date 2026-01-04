import { Routes } from '@angular/router';
import { ProductList } from './components/product-list/product-list';
import { ProductDetails } from './components/product-details/product-details';
import { productResolver } from './resolvers/product-resolver';
import { CartDetails } from './components/cart-details/cart-details';
import { Checkout } from './components/checkout/checkout';

export const routes: Routes = [
  {
    path: 'checkout',
    component: Checkout,
  },
  {
    path: 'cart-details',
    component: CartDetails,
  },
  {
    path: 'products/:id',
    component: ProductDetails,
    resolve: {
      product: productResolver,
    },
  },
  {
    path: 'products/search/:name',
    component: ProductList,
  },
  {
    path: 'products/category/:id',
    component: ProductList,
  },
  {
    path: 'products',
    component: ProductList,
  },
  {
    path: '',
    redirectTo: '/products',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/products',
    pathMatch: 'full',
  },
];
