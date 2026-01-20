import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const messages = [
  { title: 'Generating...', subtitle: 'Analyzing your resume and matching it with the job description.' },
  { title: 'Crafting...', subtitle: 'Writing personalized paragraphs that highlight your strengths.' },
  { title: 'Polishing...', subtitle: 'Fine-tuning the tone and language for maximum impact.' },
  { title: 'Finalizing...', subtitle: 'Adding the finishing touches to your cover letter.' },
];

export const GeneratingSpinner = () => {
  return (
    <div className="glass-card rounded-2xl p-8 h-full flex flex-col items-center justify-center text-center min-h-[400px]">
      {/* Spinner Container */}
      <div className="relative w-20 h-20 mb-6">
        {/* Outer rotating gradient arc */}
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <svg className="w-full h-full" viewBox="0 0 80 80">
            <defs>
              <linearGradient id="spinnerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="1" />
                <stop offset="50%" stopColor="hsl(var(--accent))" stopOpacity="0.8" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="url(#spinnerGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="180 360"
            />
          </svg>
        </motion.div>

        {/* Static background circle */}
        <div className="absolute inset-0">
          <svg className="w-full h-full" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="2"
              opacity="0.3"
            />
          </svg>
        </div>

        {/* Center sparkle icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360],
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              ease: 'easeInOut',
            }}
          >
            <Sparkles className="w-7 h-7 text-primary" />
          </motion.div>
        </div>

        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-primary/60"
            style={{
              left: '50%',
              top: '50%',
            }}
            animate={{
              x: [0, Math.cos((i * 60 * Math.PI) / 180) * 45],
              y: [0, Math.sin((i * 60 * Math.PI) / 180) * 45],
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: 'easeOut',
            }}
          />
        ))}
      </div>

      {/* Animated text */}
      <motion.div
        key="generating"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <motion.h3 
          className="text-xl font-bold text-foreground"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          Generating...
        </motion.h3>
        <motion.p 
          className="text-sm text-muted-foreground max-w-[250px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Analyzing your resume and matching it with the job description.
        </motion.p>
      </motion.div>

      {/* Progress dots */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-primary"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default GeneratingSpinner;
