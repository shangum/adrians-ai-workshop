import { AsyncLocalStorage } from 'async_hooks';

export interface UserContext {
  id: string;
  role: string;
  lineOfServiceId: string | null;
}

export const userContextStorage = new AsyncLocalStorage<UserContext>();
