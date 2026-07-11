import { fetchData } from '../api';
import {
  CreateEmailTemplateRequest,
  CreateFormRequest,
  EmailTemplateResponse,
  FormResponse,
  FormType,
  UpdateEmailTemplateRequest,
} from '../types/form';

export class FormService {
  static getForms(type?: FormType) {
    const query = type ? `?type=${encodeURIComponent(type)}` : '';
    return fetchData<FormResponse[]>(`/base/forms${query}`);
  }

  static getFormById(id: string) {
    return fetchData<FormResponse>(`/base/forms/${id}`);
  }

  static createForm(request: CreateFormRequest) {
    return fetchData<FormResponse>('/base/forms', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static addTemplate(formId: string, request: CreateEmailTemplateRequest) {
    return fetchData<EmailTemplateResponse>(`/base/forms/${formId}/templates`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static updateTemplate(templateId: string, request: UpdateEmailTemplateRequest) {
    return fetchData<EmailTemplateResponse>(`/base/forms/templates/${templateId}`, {
      method: 'PUT',
      body: JSON.stringify(request),
    });
  }

  static deleteTemplate(templateId: string) {
    return fetchData<void>(`/base/forms/templates/${templateId}`, {
      method: 'DELETE',
    });
  }

  static cloneSystemForm(formId: string) {
    return fetchData<FormResponse>(`/base/forms/${formId}/clone`, {
      method: 'POST',
    });
  }
}
