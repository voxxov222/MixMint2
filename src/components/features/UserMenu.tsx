import { useActiveAccount, useDisconnect } from 'thirdweb/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { User, Wallet, LogOut, Images, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../../stores/userStore';

export default function UserMenu() {
  const activeAccount = useActiveAccount();
  const { disconnect } = useDisconnect();
  const navigate = useNavigate();
  const { profile } = useUserStore();

  if (!activeAccount) return null;

  const address = activeAccount.address;
  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;

  const handleDisconnect = async () => {
    disconnect();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="glass hover:glass-strong gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-web3 flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <span className="hidden md:inline-block">{shortAddress}</span>
          <ChevronDown className="w-4 h-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 glass-strong">
        <DropdownMenuLabel>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-web3 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{shortAddress}</p>
              <p className="text-xs text-muted-foreground">Connected Wallet</p>
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />

        <div className="px-2 py-2 space-y-1">
          <div className="flex justify-between items-center px-2 py-1">
            <span className="text-xs text-muted-foreground">NFTs Minted</span>
            <span className="text-xs font-medium">{profile.totalMinted}</span>
          </div>
          <div className="flex justify-between items-center px-2 py-1">
            <span className="text-xs text-muted-foreground">Animated</span>
            <span className="text-xs font-medium">{profile.totalAnimated}</span>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
          <User className="w-4 h-4 mr-2" />
          Profile
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => navigate('/gallery')} className="cursor-pointer">
          <Images className="w-4 h-4 mr-2" />
          My Gallery
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
          <Wallet className="w-4 h-4 mr-2" />
          Wallet & Assets
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleDisconnect} className="cursor-pointer text-red-400 focus:text-red-400">
          <LogOut className="w-4 h-4 mr-2" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
