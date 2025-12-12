import { ConnectButton } from 'thirdweb/react';
import { thirdwebClient, supportedChains } from '../../lib/thirdweb';
import { Wallet } from 'lucide-react';

export default function WalletConnect() {
  return (
    <ConnectButton
      client={thirdwebClient}
      chains={supportedChains}
      connectButton={{
        label: 'Connect Wallet',
        className: 'glass px-4 py-2 rounded-lg hover:glass-strong transition-all flex items-center gap-2',
      }}
      detailsButton={{
        className: 'glass px-4 py-2 rounded-lg hover:glass-strong transition-all',
      }}
    />
  );
}
