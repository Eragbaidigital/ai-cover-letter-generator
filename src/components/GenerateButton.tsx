import { motion } from 'framer-motion';
import { Loader2, Sparkles, RotateCcw, Trash2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FREE_CREDITS_PER_DAY } from '@/utils/creditManager';
import { useCountdown } from '@/hooks/useCountdown';

interface GenerateButtonProps {
  isLoading: boolean;
  isCheckingCredits?: boolean;
  hasGenerated: boolean;
  canGenerate: boolean;
  creditsUsed: number;
  resetTimestamp?: number | null;
  onGenerate: () => void;
  onRegenerate: () => void;
  onClear: () => void;
}

export const GenerateButton = ({
  isLoading,
  isCheckingCredits = false,
  hasGenerated,
  canGenerate,
  creditsUsed,
  resetTimestamp,
  onGenerate,
  onRegenerate,
  onClear,
}: GenerateButtonProps) => {
  const noCredits = creditsUsed >= FREE_CREDITS_PER_DAY;
  const { formatted } = useCountdown(resetTimestamp);
  const isBusy = isLoading || isCheckingCredits;

  if (noCredits) {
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
          <Clock className="w-5 h-5 mr-2" />
          No Credits Remaining
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Resets in <span className="font-semibold text-primary">{formatted}</span> — Come back for 5 more free generations! 💜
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
          disabled={isBusy || !canGenerate}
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
        disabled={isBusy || !canGenerate}
        className="w-full h-14 text-lg bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity disabled:opacity-50 ripple"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Generating Your Cover Letter...
          </>
        ) : isCheckingCredits ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Checking Availability...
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
