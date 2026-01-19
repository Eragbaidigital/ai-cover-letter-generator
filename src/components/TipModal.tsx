import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface TipModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WALLET_ADDRESS = '0x34f234535e469a8ffe535db62462949f2e0b81ae';
const NETWORK = 'BSC (BNB Smart Chain - BEP20)';

const cryptoOptions = [
  { name: 'USDT', network: NETWORK },
  { name: 'USDC', network: NETWORK },
];

export const TipModal = ({ isOpen, onClose }: TipModalProps) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(WALLET_ADDRESS);
      setCopied(true);
      toast({
        title: 'Address Copied!',
        description: 'Wallet address copied to clipboard',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: 'Failed to copy',
        description: 'Please copy the address manually',
        variant: 'destructive',
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="glass-card rounded-2xl p-6 shadow-2xl border border-border/50 w-full max-w-md relative">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute right-4 top-4 p-2 rounded-full hover:bg-muted/50 transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
              
              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4">
                  <Wallet className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold gradient-text">Support LetterGen</h2>
                <p className="text-muted-foreground mt-2">
                  Your tips help keep this tool free for job seekers! 💜
                </p>
              </div>
              
              {/* Crypto Options */}
              <div className="space-y-4">
                <div className="text-sm font-medium text-muted-foreground">
                  Send crypto via:
                </div>
                
                <div className="flex gap-3">
                  {cryptoOptions.map((crypto) => (
                    <div
                      key={crypto.name}
                      className="flex-1 p-3 rounded-xl bg-muted/30 border border-border/50 text-center"
                    >
                      <div className="font-semibold text-primary">{crypto.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">BEP20</div>
                    </div>
                  ))}
                </div>
                
                {/* Network Info */}
                <div className="p-3 rounded-xl bg-muted/30 border border-border/50">
                  <div className="text-xs text-muted-foreground mb-1">Network</div>
                  <div className="font-medium text-sm">{NETWORK}</div>
                </div>
                
                {/* Wallet Address */}
                <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                  <div className="text-xs text-muted-foreground mb-2">Wallet Address</div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <code className="block text-xs break-all font-mono bg-background/50 p-3 rounded-lg select-all">
                        0x34f234535e469a8ffe535db62462949f2e0b81ae
                      </code>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleCopyAddress}
                      className="shrink-0 h-10 w-10"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Warning */}
                <p className="text-xs text-muted-foreground text-center">
                  ⚠️ Only send USDT or USDC on BNB Smart Chain (BEP20)
                </p>
              </div>
              
              {/* Close Button */}
              <Button
                onClick={onClose}
                variant="outline"
                className="w-full mt-6"
              >
                Close
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TipModal;
