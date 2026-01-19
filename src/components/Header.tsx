import { motion } from 'framer-motion';
import { FileText, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreditBadge } from './CreditBadge';

interface HeaderProps {
  creditsRemaining: number;
  creditAnimating: boolean;
}

export const Header = ({
  creditsRemaining,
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
        <div className="hidden md:flex items-center gap-3">
          <CreditBadge 
            creditsRemaining={creditsRemaining} 
            animate={creditAnimating}
          />
        </div>
        
        {/* Right - Tip Me Button */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button 
            variant="outline"
            size="sm"
            className="gap-2 border-primary/30 hover:bg-primary/10 hover:border-primary/50"
            onClick={() => window.open('https://buymeacoffee.com', '_blank')}
          >
            <Coffee className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline">Tip Me</span>
          </Button>
        </motion.div>
      </div>
      
      {/* Mobile Credits Badge */}
      <div className="md:hidden px-4 pb-3">
        <CreditBadge 
          creditsRemaining={creditsRemaining} 
          animate={creditAnimating}
          className="w-full justify-center"
        />
      </div>
    </motion.header>
  );
};

export default Header;
