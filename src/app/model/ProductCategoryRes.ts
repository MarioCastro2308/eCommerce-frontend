import { ProductCategory } from '../common/product-category';

export interface ProductCategoryRes {
  _embedded: {
    productCategory: ProductCategory[];
  };
}
