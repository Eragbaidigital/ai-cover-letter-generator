import { motion } from 'framer-motion';
import { FileText, Heart } from 'lucide-react';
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
        
        {/* Right - Made with love badge */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="hidden sm:inline">Made with</span>
          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
          <span className="hidden sm:inline">for job seekers</span>
        </div>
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
