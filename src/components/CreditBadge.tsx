import { motion } from 'framer-motion';
import { Sparkles, Infinity as InfinityIcon, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CreditBadgeProps {
  creditsRemaining: number;
  isPro: boolean;
  animate?: boolean;
  className?: string;
}

export const CreditBadge = ({ creditsRemaining, isPro, animate = false, className }: CreditBadgeProps) => {
  const getColorClasses = () => {
    if (isPro) return 'bg-gradient-to-r from-primary to-accent text-white';
    if (creditsRemaining === 0) return 'bg-destructive/10 text-destructive border-destructive/30';
    if (creditsRemaining === 1) return 'bg-warning/10 text-warning border-warning/30';
    return 'bg-success/10 text-success border-success/30';
  };

  return (
    <motion.div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border backdrop-blur-sm',
        getColorClasses(),
        className
      )}
      animate={animate ? { scale: [1, 1.1, 1] } : {}}
      transition={{ duration: 0.3 }}
    >
      {isPro ? (
        <>
          <Sparkles className="w-4 h-4" />
          <span>Pro</span>
          <InfinityIcon className="w-4 h-4" />
        </>
      ) : (
        <>
          <Zap className="w-4 h-4" />
          <span>Credits: {creditsRemaining}/3</span>
        </>
      )}
    </motion.div>
  );
};

export default CreditBadge;
