export type SmtpSecurityMode = 'STARTTLS' | 'SSL_TLS';

export type SmtpConfigurationStatus =
  | 'NOT_CONFIGURED'
  | 'UNVERIFIED'
  | 'READY'
  | 'DISABLED';

export type SmtpTestStatus = 'SUCCESS' | 'FAILED';

export interface SmtpConfiguration {
  configured: boolean;
  revision: number | null;
  host: string | null;
  port: number | null;
  securityMode: SmtpSecurityMode | null;
  username: string | null;
  passwordConfigured: boolean;
  fromName: string | null;
  fromEmail: string | null;
  replyTo: string | null;
  status: SmtpConfigurationStatus;
  lastTestAt: string | null;
  lastTestStatus: SmtpTestStatus | null;
  lastTestRecipient: string | null;
  lastTestErrorCode: string | null;
  lastTestMessage: string | null;
  updatedAt: string | null;
}

export interface SaveSmtpConfigurationRequest {
  host: string;
  port: number;
  securityMode: SmtpSecurityMode;
  username: string;
  password?: string;
  fromName: string;
  fromEmail: string;
  replyTo: string;
}

export interface SmtpTestEmailResult {
  status: 'READY';
  recipient: string;
  sentAt: string;
}
