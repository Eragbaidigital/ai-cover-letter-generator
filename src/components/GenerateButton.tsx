import { motion } from 'framer-motion';
import { Loader2, Sparkles, RotateCcw, Trash2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GenerateButtonProps {
  isLoading: boolean;
  hasGenerated: boolean;
  canGenerate: boolean;
  creditsRemaining: number;
  isPro: boolean;
  onGenerate: () => void;
  onRegenerate: () => void;
  onClear: () => void;
  onUpgradeClick: () => void;
}

export const GenerateButton = ({
  isLoading,
  hasGenerated,
  canGenerate,
  creditsRemaining,
  isPro,
  onGenerate,
  onRegenerate,
  onClear,
  onUpgradeClick,
}: GenerateButtonProps) => {
  const showUpgradePrompt = !isPro && creditsRemaining === 0;

  if (showUpgradePrompt) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        <Button
          disabled
          className="w-full h-14 text-lg bg-muted text-muted-foreground cursor-not-allowed"
        >
          <Lock className="w-5 h-5 mr-2" />
          No Credits Remaining
        </Button>
        <Button
          onClick={onUpgradeClick}
          className="w-full h-12 bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity animate-pulse-glow"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          Upgrade to Pro - Unlimited Generations
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Your credits reset at midnight. Upgrade for unlimited access!
        </p>
      </motion.div>
    );
  }

  if (hasGenerated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-3"
      >
        <Button
          onClick={onRegenerate}
          disabled={isLoading || !canGenerate}
          className="flex-1 h-14 text-lg bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity ripple"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Regenerating...
            </>
          ) : (
            <>
              <RotateCcw className="w-5 h-5 mr-2" />
              Create Another
            </>
          )}
        </Button>
        <Button
          onClick={onClear}
          variant="outline"
          disabled={isLoading}
          className="h-14 px-6 text-lg border-2 hover:bg-muted"
        >
          <Trash2 className="w-5 h-5 mr-2" />
          Clear
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: canGenerate ? 1.02 : 1 }}
      whileTap={{ scale: canGenerate ? 0.98 : 1 }}
    >
      <Button
        onClick={onGenerate}
        disabled={isLoading || !canGenerate}
        className="w-full h-14 text-lg bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity disabled:opacity-50 ripple"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Generating Your Cover Letter...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 mr-2" />
            Generate My Cover Letter
          </>
        )}
      </Button>
    </motion.div>
  );
};

export default GenerateButton;
