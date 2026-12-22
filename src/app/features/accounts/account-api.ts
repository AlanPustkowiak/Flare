import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Page } from '../../core/page';
import { Account, AccountFilter, AvailableEmployee, CreateAccountPayload, UpdateAccountPayload } from './account';

@Service()
export class AccountApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/accounts';

  list(request: () => AccountFilter & { page: number; size: number }) {
    return httpResource<Page<Account>>(() => {
      const { enabled, roleId, ...params } = request();
      return {
        url: this.url,
        params: {
          ...params,
          ...(enabled === null ? {} : { enabled }),
          ...(roleId === null ? {} : { roleId }),
        },
      };
    });
  }

  get(id: () => string | undefined) {
    return httpResource<Account>(() => {
      const accountId = id();
      return accountId ? `${this.url}/${accountId}` : undefined;
    });
  }

  availableEmployees(query: () => string | undefined) {
    return httpResource<AvailableEmployee[]>(
      () => {
        const value = query();
        return value === undefined ? undefined : { url: `${this.url}/available-employees`, params: { query: value } };
      },
      { defaultValue: [] },
    );
  }

  create(payload: CreateAccountPayload) {
    return this.http.post<Account>(this.url, payload);
  }

  update(id: number, payload: UpdateAccountPayload) {
    return this.http.put<Account>(`${this.url}/${String(id)}`, payload);
  }

  resetPassword(id: number, temporaryPassword: string) {
    return this.http.put(`${this.url}/${String(id)}/password`, { temporaryPassword });
  }
}
