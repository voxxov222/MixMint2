import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Button } from '../ui/button';
import WalletConnect from '../features/WalletConnect';
import UserMenu from '../features/UserMenu';
import { useActiveAccount } from 'thirdweb/react';

export default function Header() {
  const location = useLocation();
  const activeAccount = useActiveAccount();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 glass-strong">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-gradient-web3 group-hover:animate-glow transition-all">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gradient">MixMint</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive('/') ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              Home
            </Link>
            <Link
              to="/generate"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive('/generate') ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              Generate
            </Link>
            <Link
              to="/gallery"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive('/gallery') ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              Gallery
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {activeAccount ? (
              <>
                <UserMenu />
                <Link to="/generate">
                  <Button className="bg-gradient-web3 hover:opacity-90 transition-opacity">
                    Create NFT
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <WalletConnect />
                <Link to="/generate">
                  <Button className="bg-gradient-web3 hover:opacity-90 transition-opacity">
                    Create NFT
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
