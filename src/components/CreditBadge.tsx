import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FREE_CREDITS_PER_DAY } from '@/utils/creditManager';

interface CreditBadgeProps {
  creditsUsed: number;
  animate?: boolean;
  className?: string;
}

export const CreditBadge = ({ creditsUsed, animate = false, className }: CreditBadgeProps) => {
  const getColorClasses = () => {
    if (creditsUsed >= FREE_CREDITS_PER_DAY) return 'bg-destructive/10 text-destructive border-destructive/30';
    if (creditsUsed >= 3) return 'bg-warning/10 text-warning border-warning/30';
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
      <Zap className="w-4 h-4" />
      <span>Credits: {creditsUsed}/{FREE_CREDITS_PER_DAY}</span>
    </motion.div>
  );
};

export default CreditBadge;
