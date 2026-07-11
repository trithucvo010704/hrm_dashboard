export type FormType = 'APPLY_CONFIRM' | 'PASS' | 'FAIL';
export type FormScope = 'SYSTEM' | 'COMPANY';

export interface EmailTemplateResponse {
  id: string;
  formId: string;
  subject: string;
  content: string;
  isDefault?: boolean;
}

export interface FormResponse {
  id: string;
  formName: string;
  type: FormType;
  scope: FormScope;
  editable: boolean;
  templates: EmailTemplateResponse[];
}

export interface CreateFormRequest {
  formName: string;
  type: FormType;
}

export interface CreateEmailTemplateRequest {
  subject: string;
  content: string;
}

export type UpdateEmailTemplateRequest = Partial<CreateEmailTemplateRequest>;
