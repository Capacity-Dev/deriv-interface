import { useState } from 'react';
import type { ConnectionStatus } from '../types';

interface Props {
  onConnect: (token: string) => Promise<void>;
  onDisconnect: () => void;
  status: ConnectionStatus;
}

export function AuthForm({ onConnect, onDisconnect, status }: Props) {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await onConnect(token.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'connected') {
    return (
      <div className="auth-connected">
        <span className="check-icon">✓</span>
        <span>Authentifié</span>
        <button className="btn btn-outline btn-sm" onClick={onDisconnect}>
          Déconnexion
        </button>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>Connexion</h2>
      <p className="form-hint">
        Saisissez votre token API Deriv avec le scope <strong>Payments</strong>.
      </p>
      <div className="form-group">
        <label htmlFor="api-token">API Token</label>
        <input
          id="api-token"
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Saisissez votre token…"
          disabled={loading}
          autoFocus
        />
      </div>
      {error && <div className="form-error">{error}</div>}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading || !token.trim()}
      >
        {loading ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  );
}
