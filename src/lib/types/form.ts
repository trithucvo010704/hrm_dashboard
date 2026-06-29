export type FormType = 'APPLY_CONFIRM' | 'PASS' | 'FAIL';

export interface EmailTemplateResponse {
  id: string;
  formId: string;
  subject: string;
  content: string;
}

export interface FormResponse {
  id: string;
  formName: string;
  type: FormType;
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
