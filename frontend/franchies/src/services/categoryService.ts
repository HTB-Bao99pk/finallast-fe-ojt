import { http } from '../utils/axiosClient';

export interface Category {
  id: string;
  name: string;
  slug?: string;
  parentId?: string;
  status?: string;
  topping?: boolean;
}

export interface CategoryCreateRequest {
  name: string;
  parentId?: string;
  isTopping?: boolean;
}

export async function getCategories(isTopping?: boolean): Promise<Category[]> {
  const query = new URLSearchParams();
  if (typeof isTopping === 'boolean') query.set('isTopping', String(isTopping));

  const suffix = query.toString() ? `?${query}` : '';
  const data = (await http(`/products/categories${suffix}`)) as any;
  const result = data?.result ?? data;
  return Array.isArray(result) ? (result as Category[]) : [];
}

export async function createCategory(request: CategoryCreateRequest): Promise<Category> {
  const data = (await http('/products/categories', {
    method: 'POST',
    body: JSON.stringify(request),
  })) as any;
  return (data?.result ?? data) as Category;
}
