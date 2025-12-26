export type SessionPayload = {
  employeeId: string;
  expires: Date;
};

export type Product = {
  id: string;
  name: string;
  price: number;
};

export type OrderPayload = {
  customerName: string;
  customerPhone: string;
  itemName: string;
  quantity: number;
  paymentMethod: 'COD by PhonePe' | 'UPI' | 'Cash';
};

export type SalePayload = OrderPayload;

export type CustomerHistory = {
  [phone: string]: string[];
};
