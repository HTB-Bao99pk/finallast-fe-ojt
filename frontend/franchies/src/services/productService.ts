import { http } from '../utils/axiosClient';

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  quantity: number;
  categoryId: string;
  categoryName: string;
  imageUrl: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  variantId: string;
  variantName: string;
  price: number;
}

export interface ProductPageResponse {
  totalPages: number;
  totalElements: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  size: number;
  number: number;
  empty: boolean;
  content: Product[];
}

export interface GetProductsParams {
  keyword?: string;
  categoryId?: string;
  status?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

function buildProductsQuery(params: GetProductsParams = {}) {
  const query = new URLSearchParams();

  if (params.keyword) query.set('keyword', params.keyword);
  if (params.categoryId) query.set('categoryId', params.categoryId);
  if (params.status) query.set('status', params.status);
  query.set('page', String(params.page ?? 0));
  query.set('size', String(params.size ?? 20));
  query.set('sortBy', params.sortBy ?? 'createdAt');
  query.set('sortDir', params.sortDir ?? 'desc');

  return query.toString();
}

export async function getProducts(params: GetProductsParams = {}) {
  const query = buildProductsQuery(params);
  return http(`/products?${query}`, { skipAuth: true }) as Promise<ProductPageResponse>;
}

export async function getProductById(id: string) {
  return http(`/products/${id}`, { skipAuth: true }) as Promise<Product>;
}

export async function getProductVariants(productId: string) {
  return http(`/products/${productId}/variants`, {
    skipAuth: true,
  }) as Promise<ProductVariant[]>;
}
