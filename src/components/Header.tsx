import { motion } from 'framer-motion';
import { FileText, Heart, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreditBadge } from './CreditBadge';

interface HeaderProps {
  creditsUsed: number;
  creditAnimating: boolean;
  onTipClick: () => void;
}

export const Header = ({
  creditsUsed,
  creditAnimating,
  onTipClick,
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
            creditsUsed={creditsUsed} 
            animate={creditAnimating}
          />
        </div>
        
        {/* Right - Tip Me Button with attention-grabbing animation */}
        <motion.div
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="relative"
        >
          {/* Animated glow ring */}
          <motion.div
            className="absolute -inset-1 rounded-full bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 opacity-75 blur-sm"
            animate={{
              opacity: [0.5, 0.8, 0.5],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          
          {/* Sparkle effects */}
          <motion.div
            className="absolute -top-1 -right-1"
            animate={{
              scale: [0.8, 1.2, 0.8],
              opacity: [0.6, 1, 0.6],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Sparkles className="w-4 h-4 text-yellow-400" />
          </motion.div>
          
          <Button 
            size="sm"
            className="relative gap-2 bg-gradient-to-r from-pink-500 via-red-500 to-orange-500 hover:from-pink-600 hover:via-red-600 hover:to-orange-600 text-white border-0 shadow-lg font-semibold px-4"
            onClick={onTipClick}
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Heart className="w-4 h-4 fill-current" />
            </motion.div>
            <span className="hidden sm:inline">Support</span>
            <span className="sm:hidden">❤️</span>
          </Button>
        </motion.div>
      </div>
      
      {/* Mobile Credits Badge */}
      <div className="md:hidden px-4 pb-3">
        <CreditBadge 
          creditsUsed={creditsUsed} 
          animate={creditAnimating}
          className="w-full justify-center"
        />
      </div>
    </motion.header>
  );
};

export default Header;
