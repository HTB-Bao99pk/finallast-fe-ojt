export type Warehouse = {
  id?: string;
  name: string;
  address?: string;
  image?: string;
};

export type Category = {
  id?: string;
  name: string;
};

export type Item = {
  id?: string;
  name: string;
  quantity?: number;
};

export type Location = {
  id?: string;
  name: string;
};

export type Request = {
  id?: string;
  type: "IMPORT" | "EXPORT";
  itemId: string;
  quantity: number;
  status?: string;
};