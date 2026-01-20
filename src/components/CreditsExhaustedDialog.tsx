import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Clock, Zap } from 'lucide-react';
import { useCountdown } from '@/hooks/useCountdown';

interface CreditsExhaustedDialogProps {
  isOpen: boolean;
  onClose: () => void;
  resetTimestamp?: number | null;
}

export const CreditsExhaustedDialog = ({ isOpen, onClose, resetTimestamp }: CreditsExhaustedDialogProps) => {
  const { formatted } = useCountdown(resetTimestamp);

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <Zap className="w-8 h-8 text-destructive" />
          </div>
          <AlertDialogTitle className="text-center text-xl">
            All Credits Used! 
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center space-y-3">
            <p>
              You've used all 5 of your free daily credits.
            </p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <Clock className="w-5 h-5 text-primary" />
              <span className="text-lg font-semibold text-foreground">
                Resets in: {formatted}
              </span>
            </div>
            <p className="text-sm mt-2">
              Come back tomorrow for 5 more free cover letter generations!
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center">
          <AlertDialogAction onClick={onClose} className="min-w-[120px]">
            Got it!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CreditsExhaustedDialog;
