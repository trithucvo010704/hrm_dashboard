import { fetchData } from '../api';
import { BusinessResponse, UpdateBusinessRequest } from '../types/business';

export class BusinessService {
  static getProfile() {
    return fetchData<BusinessResponse>('/base/business/profile');
  }

  static updateProfile(request: UpdateBusinessRequest) {
    return fetchData<BusinessResponse>('/base/business/profile', {
      method: 'PUT',
      body: JSON.stringify(request),
    });
  }
}
