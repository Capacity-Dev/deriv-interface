import { useState, useEffect, useRef } from 'react';
import type { AccountInfo, SavedRecipient, TransferResult } from '../types';
import { getSavedRecipients } from '../types';
import { ResultDisplay } from './ResultDisplay';

interface Props {
  account: AccountInfo;
  onTransfer: (req: {
    amount: number;
    currency: string;
    transfer_to: string;
    description?: string;
    dry_run?: boolean;
  }) => Promise<TransferResult>;
  transferring: boolean;
}

export function TransferForm({ account, onTransfer, transferring }: Props) {
  const [transferTo, setTransferTo] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(account.currency);
  const [description, setDescription] = useState('');
  const [dryRun, setDryRun] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TransferResult | null>(null);
  const [recipients, setRecipients] = useState<SavedRecipient[]>([]);
  const [showRecipients, setShowRecipients] = useState(false);
  const recipientRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecipients(getSavedRecipients());
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (recipientRef.current && !recipientRef.current.contains(e.target as Node)) {
        setShowRecipients(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const filteredRecipients = recipients.filter((r) =>
    r.loginid.toLowerCase().includes(transferTo.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Montant invalide');
      return;
    }
    if (!transferTo.trim()) {
      setError('Compte destinataire requis');
      return;
    }

    try {
      const res = await onTransfer({
        amount: numAmount,
        currency,
        transfer_to: transferTo.trim(),
        description: description.trim() || undefined,
        dry_run: dryRun,
      });
      setResult(res);

      if (!dryRun) {
        setAmount('');
        setDescription('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de transfert');
    }
  };

  const handleClearResult = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="transfer-section">
      <div className="account-summary">
        <span className="label">Compte source</span>
        <span className="value">
          {account.loginid} · {account.balance} {account.currency}
        </span>
      </div>

      <form className="transfer-form" onSubmit={handleSubmit}>
        <div className="form-group" ref={recipientRef}>
          <label htmlFor="transfer-to">Compte destinataire</label>
          <input
            id="transfer-to"
            type="text"
            value={transferTo}
            onChange={(e) => {
              setTransferTo(e.target.value);
              setShowRecipients(true);
            }}
            onFocus={() => setShowRecipients(true)}
            placeholder="Ex: CR1234567"
            disabled={transferring}
          />
          {showRecipients && filteredRecipients.length > 0 && (
            <ul className="recipient-dropdown">
              {filteredRecipients.map((r) => (
                <li
                  key={r.loginid}
                  onClick={() => {
                    setTransferTo(r.loginid);
                    setShowRecipients(false);
                  }}
                >
                  <span className="recipient-name">{r.name}</span>
                  <span className="recipient-loginid">{r.loginid}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="amount">Montant</label>
            <input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="0"
              step="0.01"
              disabled={transferring}
            />
          </div>
          <div className="form-group form-group-currency">
            <label htmlFor="currency">Devise</label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              disabled={transferring}
            >
              <option value={account.currency}>{account.currency}</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description <span className="optional">(optionnelle)</span></label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Motif du transfert…"
            maxLength={250}
            disabled={transferring}
          />
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={dryRun}
            onChange={(e) => setDryRun(e.target.checked)}
            disabled={transferring}
          />
          <span>Dry run (validation sans exécution)</span>
        </label>

        {error && (
          <div className="form-error">
            <span>{error}</span>
            <button type="button" className="btn-close" onClick={handleClearResult}>
              ×
            </button>
          </div>
        )}

        {result && <ResultDisplay result={result} />}

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={transferring || !transferTo.trim() || !amount}
        >
          {transferring
            ? 'Transfert en cours…'
            : dryRun
              ? 'Valider'
              : 'Transférer'}
        </button>
      </form>
    </div>
  );
}
