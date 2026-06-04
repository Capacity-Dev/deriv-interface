import { useDerivAPI } from './hooks/useDerivAPI';
import { ConnectionStatus } from './components/ConnectionStatus';
import { AuthForm } from './components/AuthForm';
import { TransferForm } from './components/TransferForm';

export default function App() {
  const { status, account, error, transferring, lastResult, connect, disconnect, transfer } = useDerivAPI();

  return (
    <>
      <header className="app-header">
        <div className="app-logo">
          Deriv<span>Transfer</span>
        </div>
        <ConnectionStatus status={status} account={account} />
      </header>

      <main className={`app-content ${status !== 'connected' ? 'auth' : ''}`}>
        {status === 'connected' && account ? (
          <TransferForm
            account={account}
            onTransfer={transfer}
            transferring={transferring}
          />
        ) : (
          <AuthForm
            onConnect={(token) => connect(token)}
            onDisconnect={disconnect}
            status={status}
          />
        )}
      </main>
    </>
  );
}
