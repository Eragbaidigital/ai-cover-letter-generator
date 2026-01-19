import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Sparkles, Zap, Mail, Shield, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { setProSubscription } from '@/utils/creditManager';
import { useToast } from '@/hooks/use-toast';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const freeFeatures = [
  '3 cover letters per day',
  'Basic HR contact discovery',
  'Standard processing',
  'Community support',
];

const proFeatures = [
  'Unlimited cover letters',
  'Advanced HR contact discovery',
  'Priority processing',
  'Email support',
  'No ads',
  'Custom templates (coming soon)',
];

export const PricingModal = ({ isOpen, onClose, onSuccess }: PricingModalProps) => {
  const { toast } = useToast();

  const handleSubscribe = async () => {
    // Mock Stripe checkout - in production, this would redirect to Stripe
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Set pro subscription (1 month)
      setProSubscription(1);
      
      toast({
        title: "Welcome to LetterGen Pro! 🎉",
        description: "You now have unlimited access to all features.",
      });
      
      onSuccess();
      onClose();
    } catch (error) {
      toast({
        title: "Payment failed",
        description: "Please try again or contact support.",
        variant: "destructive",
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
            className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="relative w-full max-w-4xl glass-card rounded-2xl p-8 shadow-2xl">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              {/* Header */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 text-primary mb-4"
                >
                  <Rocket className="w-5 h-5" />
                  <span className="font-semibold">Upgrade Your Job Search</span>
                </motion.div>
                <h2 className="text-3xl font-bold gradient-text mb-2">
                  Choose Your Plan
                </h2>
                <p className="text-muted-foreground">
                  Get unlimited access to land your dream job faster
                </p>
              </div>
              
              {/* Pricing Cards */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Free Plan */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="relative p-6 rounded-xl border border-border bg-card"
                >
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-2">Free</h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold">$0</span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                  </div>
                  
                  <ul className="space-y-3 mb-6">
                    {freeFeatures.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3 text-muted-foreground">
                        <Check className="w-5 h-5 text-muted-foreground/50" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <Button variant="outline" className="w-full" disabled>
                    Current Plan
                  </Button>
                </motion.div>
                
                {/* Pro Plan */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="relative p-6 rounded-xl gradient-border bg-gradient-to-br from-primary/5 to-accent/5 overflow-hidden"
                >
                  {/* Popular badge */}
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-primary to-accent text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                    MOST POPULAR
                  </div>
                  
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <h3 className="text-xl font-bold">Pro</h3>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold gradient-text">$10</span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                  </div>
                  
                  <ul className="space-y-3 mb-6">
                    {proFeatures.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-white ripple"
                    onClick={handleSubscribe}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Subscribe Now
                  </Button>
                </motion.div>
              </div>
              
              {/* Security note */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center gap-2 mt-6 text-sm text-muted-foreground"
              >
                <Shield className="w-4 h-4" />
                <span>Secure payment powered by Stripe</span>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PricingModal;
