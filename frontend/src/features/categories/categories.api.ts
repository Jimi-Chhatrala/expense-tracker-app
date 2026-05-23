import { api } from '../../lib/api';
import { ApiResponse, Category } from '../../types/api';

export async function listCategories() {
  const { data } = await api.get<ApiResponse<Category[]>>('/categories');
  return data.data;
}

export async function createCategory(payload: { name: string; color: string }) {
  const { data } = await api.post<ApiResponse<Category>>('/categories', payload);
  return data.data;
}

export async function updateCategory(id: string, payload: { name?: string; color?: string }) {
  const { data } = await api.patch<ApiResponse<Category>>(`/categories/${id}`, payload);
  return data.data;
}

export async function deleteCategory(id: string) {
  const { data } = await api.delete<ApiResponse<Category>>(`/categories/${id}`);
  return data.data;
}
