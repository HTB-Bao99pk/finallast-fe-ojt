export type OrderItemViewModel = {
  name: string;
  quantity: number;
  price: number;
};

export type OrderViewModel = {
  id: string;
  status: string;
  customer: string;
  payment: string;
  codAmount: number;
  items: OrderItemViewModel[];
};
