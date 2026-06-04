import type { ConnectionStatus as CS } from '../types';

interface Props {
  status: CS;
  account?: { loginid: string; currency: string; balance: number } | null;
}

const labels: Record<CS, string> = {
  disconnected: 'Déconnecté',
  connecting: 'Connexion…',
  connected: 'Connecté',
  error: 'Erreur',
};

export function ConnectionStatus({ status, account }: Props) {
  return (
    <div className={`connection-status status-${status}`}>
      <span className="status-dot" />
      <span className="status-label">{labels[status]}</span>
      {status === 'connected' && account && (
        <span className="account-badge">
          {account.loginid} · {account.balance} {account.currency}
        </span>
      )}
    </div>
  );
}
