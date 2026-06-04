import { WS_URL, type AccountInfo, type TransferRequest, type TransferResult, type ApiError } from '../types';

type MessageHandler = (msg: Record<string, unknown>) => void;

let ws: WebSocket | null = null;
let messageHandlers = new Set<MessageHandler>();

function handleMessage(event: MessageEvent) {
  const data = JSON.parse(event.data);
  messageHandlers.forEach((h) => h(data));
}

export function connect(token: string): Promise<AccountInfo> {
  return new Promise((resolve, reject) => {
    if (ws) {
      ws.close();
      ws = null;
    }

    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      authorize(token).then(resolve).catch(reject);
    };

    ws.onerror = () => {
      reject(new Error('WebSocket connection failed'));
    };

    ws.onmessage = handleMessage;
  });
}

export function disconnect(): void {
  if (ws) {
    ws.close();
    ws = null;
  }
  messageHandlers.clear();
}

function authorize(token: string): Promise<AccountInfo> {
  return new Promise((resolve, reject) => {
    const handler = (msg: Record<string, unknown>) => {
      if (msg.msg_type === 'authorize') {
        const auth = msg as unknown as { authorize: AccountInfo & { scopes?: string[] }; error?: ApiError };
        if (auth.error) {
          reject(new Error(auth.error.message));
          return;
        }
        const info = auth.authorize;
        if (!info.scopes?.includes('payments')) {
          reject(new Error('API token must have "Payments" scope'));
          return;
        }
        messageHandlers.delete(handler);
        resolve({
          loginid: info.loginid,
          currency: info.currency,
          balance: info.balance,
          fullname: info.fullname,
          email: info.email,
          is_virtual: info.is_virtual,
        });
      }
    };

    messageHandlers.add(handler);

    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ authorize: token }));
    }
  });
}

export function sendTransfer(req: TransferRequest): Promise<TransferResult> {
  return new Promise((resolve, reject) => {
    const payload: Record<string, unknown> = {
      paymentagent_transfer: 1,
      amount: req.amount,
      currency: req.currency,
      transfer_to: req.transfer_to,
    };
    if (req.description) payload.description = req.description;
    if (req.dry_run) payload.dry_run = 1;

    const handler = (msg: Record<string, unknown>) => {
      if (msg.msg_type === 'paymentagent_transfer') {
        messageHandlers.delete(handler);
        const res = msg as unknown as TransferResult;
        if (res.error) {
          reject(new Error(res.error.message));
          return;
        }
        resolve(res);
      }
    };

    messageHandlers.add(handler);

    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    } else {
      reject(new Error('Not connected'));
    }
  });
}

export function isConnected(): boolean {
  return ws?.readyState === WebSocket.OPEN;
}
