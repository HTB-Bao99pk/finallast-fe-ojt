import { http } from '../utils/axiosClient';
import type {
  ProductAvailabilityRequest,
  ProductCreateRequest,
  ProductResponse,
  ProductUpdateRequest,
} from '@/types/product';

const API_BASE = '/products';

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
  id: string;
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
  query?: string;
  categoryId?: string;
  status?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  isActive?: boolean;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

function buildProductsQuery(params: GetProductsParams = {}) {
  const query = new URLSearchParams();

  if (params.keyword) query.set('keyword', params.keyword);
  if (!params.keyword && params.query) query.set('keyword', params.query);
  if (params.categoryId) query.set('categoryId', params.categoryId);
  if (params.minPrice !== undefined && params.minPrice !== '') {
    query.set('minPrice', String(params.minPrice));
  }
  if (params.maxPrice !== undefined && params.maxPrice !== '') {
    query.set('maxPrice', String(params.maxPrice));
  }

  if (params.status) {
    query.set('status', params.status);
  } else if (typeof params.isActive === 'boolean') {
    query.set('status', params.isActive ? 'ACTIVE' : 'INACTIVE');
  }

  query.set('page', String(params.page ?? 0));
  query.set('size', String(params.size ?? 20));
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.sortDir) query.set('sortDir', params.sortDir);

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

export async function createProduct(data: ProductCreateRequest): Promise<ProductResponse> {
  try {
    const payload = {
      ...data,
      variants: data.variants.map((variant) => ({
        name: variant.name,
        price: variant.price,
        isDefault: variant.isDefault,
      })),
    };

    return (await http(`${API_BASE}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })) as ProductResponse;
  } catch (error: any) {
    const errMsg =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Create product failed';
    throw new Error(errMsg);
  }
}

export async function toggleProductAvailability(
  productId: string,
  isAvailable: boolean,
): Promise<any> {
  try {
    return await http(`${API_BASE}/${productId}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ isAvailable } as ProductAvailabilityRequest),
    });
  } catch (error: any) {
    const errMsg =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Toggle product availability failed';
    throw new Error(errMsg);
  }
}

export async function updateProductById(
  id: string,
  updateData: ProductUpdateRequest,
): Promise<ProductResponse> {
  try {
    return (await http(`${API_BASE}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    })) as ProductResponse;
  } catch (error: any) {
    const errMsg =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Unable to update product.';
    throw new Error(errMsg);
  }
}

export async function updateProductImage(
  id: string,
  imageUrl: string,
): Promise<any> {
  try {
    return await http(`${API_BASE}/${id}/image`, {
      method: 'PUT',
      body: JSON.stringify({ imageUrl }),
    });
  } catch (error: any) {
    const errMsg =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Update product image failed';
    throw new Error(errMsg);
  }
}
