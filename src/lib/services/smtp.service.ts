import { fetchData } from '@/lib/api';
import type {
  SaveSmtpConfigurationRequest,
  SmtpConfiguration,
  SmtpTestEmailResult,
} from '@/lib/types/smtp';

const ROOT = '/base/integrations/smtp';

export class SmtpService {
  static getConfiguration() {
    return fetchData<SmtpConfiguration>(ROOT);
  }

  static saveConfiguration(request: SaveSmtpConfigurationRequest) {
    return fetchData<SmtpConfiguration>(ROOT, {
      method: 'PUT',
      body: JSON.stringify(request),
    });
  }

  static testEmail(revision: number, recipient: string) {
    return fetchData<SmtpTestEmailResult>(`${ROOT}/test-email`, {
      method: 'POST',
      headers: {
        'If-Match': revision.toString(),
      },
      body: JSON.stringify({ recipient }),
    });
  }

  static disableConfiguration() {
    return fetchData<SmtpConfiguration>(`${ROOT}/disable`, {
      method: 'POST',
    });
  }
}
