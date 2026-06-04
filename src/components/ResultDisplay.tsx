import type { TransferResult } from '../types';

interface Props {
  result: TransferResult;
}

export function ResultDisplay({ result }: Props) {
  const isDryRun = result.paymentagent_transfer === 2;

  return (
    <div className={`result-display ${isDryRun ? 'dry-run' : 'success'}`}>
      <div className="result-icon">{isDryRun ? '✓' : '✓'}</div>
      <div className="result-body">
        <h3>
          {isDryRun
            ? 'Validation réussie'
            : 'Transfert effectué avec succès'}
        </h3>
        <div className="result-details">
          <div className="result-row">
            <span className="result-label">Destinataire</span>
            <span className="result-value">
              {result.client_to_full_name} ({result.client_to_loginid})
            </span>
          </div>
          {result.transaction_id && (
            <div className="result-row">
              <span className="result-label">Transaction ID</span>
              <span className="result-value">{result.transaction_id}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
