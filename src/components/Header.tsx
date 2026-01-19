import { motion } from 'framer-motion';
import { FileText, Crown, User, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreditBadge } from './CreditBadge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  creditsRemaining: number;
  isPro: boolean;
  subscriptionExpires: Date | null;
  onUpgradeClick: () => void;
  creditAnimating: boolean;
}

export const Header = ({
  creditsRemaining,
  isPro,
  subscriptionExpires,
  onUpgradeClick,
  creditAnimating,
}: HeaderProps) => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-40 w-full glass-card border-b border-border/50"
    >
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <motion.div 
          className="flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">LetterGen</span>
        </motion.div>
        
        {/* Center - Credits */}
        <div className="hidden md:block">
          <CreditBadge 
            creditsRemaining={creditsRemaining} 
            isPro={isPro}
            animate={creditAnimating}
          />
        </div>
        
        {/* Right - Actions */}
        <div className="flex items-center gap-3">
          {!isPro && (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={onUpgradeClick}
                className="bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity shadow-lg animate-pulse-glow"
                size="sm"
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade to Pro
              </Button>
            </motion.div>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <User className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 glass-card">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>My Account</span>
                  <span className="text-xs text-muted-foreground font-normal">
                    {isPro ? 'Pro Member' : 'Free Plan'}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              {!isPro && (
                <DropdownMenuItem className="text-muted-foreground">
                  Credits: {creditsRemaining}/3 today
                </DropdownMenuItem>
              )}
              
              {isPro && subscriptionExpires && (
                <DropdownMenuItem className="text-muted-foreground">
                  Expires: {subscriptionExpires.toLocaleDateString()}
                </DropdownMenuItem>
              )}
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem>
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </DropdownMenuItem>
              
              {!isPro && (
                <DropdownMenuItem onClick={onUpgradeClick} className="text-primary">
                  <Crown className="w-4 h-4 mr-2" />
                  Upgrade to Pro
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {/* Mobile Credits Badge */}
      <div className="md:hidden px-4 pb-3">
        <CreditBadge 
          creditsRemaining={creditsRemaining} 
          isPro={isPro}
          animate={creditAnimating}
          className="w-full justify-center"
        />
      </div>
    </motion.header>
  );
};

export default Header;
