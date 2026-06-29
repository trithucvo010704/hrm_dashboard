import { fetchData } from '../api';
import { CategoryResponse } from '../types/job';

export class CategoryService {
  static getCategories() {
    return fetchData<CategoryResponse[]>('/base/categories');
  }

  static getPublicCategories() {
    return fetchData<CategoryResponse[]>('/base/categories/public');
  }
}
