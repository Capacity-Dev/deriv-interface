export const APP_ID = 1089;
export const WS_URL = `wss://ws.derivws.com/websockets/v3?app_id=${APP_ID}`;

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface AccountInfo {
  loginid: string;
  currency: string;
  balance: number;
  fullname: string;
  email: string;
  is_virtual: boolean;
}

export interface TransferRequest {
  amount: number;
  currency: string;
  transfer_to: string;
  description?: string;
  dry_run?: boolean;
}

export interface TransferResult {
  paymentagent_transfer: 1 | 2;
  client_to_full_name: string;
  client_to_loginid: string;
  transaction_id?: number;
  echo_req: Record<string, unknown>;
  msg_type: 'paymentagent_transfer';
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
}

export interface AuthorizeResponse {
  authorize: {
    loginid: string;
    currency: string;
    balance: number;
    fullname: string;
    email: string;
    is_virtual: 1 | 0;
    scopes: string[];
  };
  msg_type: 'authorize';
  error?: ApiError;
}

export interface SavedRecipient {
  loginid: string;
  name: string;
  lastUsed: number;
}

const STORAGE_KEY = 'deriv_recipients';

export function getSavedRecipients(): SavedRecipient[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRecipient(loginid: string, name?: string): void {
  const recipients = getSavedRecipients().filter((r) => r.loginid !== loginid);
  recipients.unshift({ loginid, name: name || loginid, lastUsed: Date.now() });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipients.slice(0, 20)));
}
