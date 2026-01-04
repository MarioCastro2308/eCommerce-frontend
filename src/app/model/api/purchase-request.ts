import { Customer } from '../entities/Customer';
import { Address } from '../entities/Address';
import { Order } from '../entities/Order';
import { OrderItem } from '../entities/OrderItem';

export interface PurchaseRequest {
  customer: Customer;
  shippingAddress: Address;
  billingAddress: Address;
  order: Order;
  orderItems: OrderItem[];
}
