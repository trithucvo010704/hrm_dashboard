import { fetchData } from '../api';
import { CategoryResponse, SaveCategoryRequest } from '../types/job';

export class CategoryService {
  static getCategories() {
    return fetchData<CategoryResponse[]>('/base/categories');
  }

  static getPublicCategories() {
    return fetchData<CategoryResponse[]>('/base/categories/public');
  }

  static canManageCategories() {
    return fetchData<boolean>('/base/categories/management-access');
  }

  static createCategory(request: SaveCategoryRequest) {
    return fetchData<CategoryResponse>('/base/categories', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static updateCategory(id: string, request: SaveCategoryRequest) {
    return fetchData<CategoryResponse>(`/base/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(request),
    });
  }

  static deleteCategory(id: string) {
    return fetchData<void>(`/base/categories/${id}`, {
      method: 'DELETE',
    });
  }
}
