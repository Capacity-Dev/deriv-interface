import { useState, useCallback, useRef } from 'react';
import { connect, disconnect, sendTransfer, isConnected } from '../utils/deriv';
import { saveRecipient } from '../types';
import type {
  ConnectionStatus,
  AccountInfo,
  TransferRequest,
  TransferResult,
} from '../types';

export function useDerivAPI() {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [transferring, setTransferring] = useState(false);
  const [lastResult, setLastResult] = useState<TransferResult | null>(null);
  const accountRef = useRef<AccountInfo | null>(null);

  const handleConnect = useCallback(async (token: string) => {
    setStatus('connecting');
    setError(null);
    try {
      const info = await connect(token);
      setAccount(info);
      accountRef.current = info;
      setStatus('connected');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Connection failed';
      setError(msg);
      setStatus('error');
    }
  }, []);

  const handleDisconnect = useCallback(() => {
    disconnect();
    setAccount(null);
    setStatus('disconnected');
    setError(null);
    setLastResult(null);
  }, []);

  const handleTransfer = useCallback(async (req: TransferRequest) => {
    setTransferring(true);
    setError(null);
    setLastResult(null);
    try {
      if (!isConnected()) throw new Error('Not connected');
      const result = await sendTransfer(req);
      setLastResult(result);
      saveRecipient(req.transfer_to, result.client_to_full_name);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Transfer failed';
      setError(msg);
      throw err;
    } finally {
      setTransferring(false);
    }
  }, []);

  return {
    status,
    account,
    error,
    transferring,
    lastResult,
    connect: handleConnect,
    disconnect: handleDisconnect,
    transfer: handleTransfer,
  };
}
