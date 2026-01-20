import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Copy, Check, Download, Minimize2, Maximize2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CoverLetterOutputProps {
  content: string;
  isVisible: boolean;
}

type LengthMode = 'full' | 'concise';

export const CoverLetterOutput = ({ content, isVisible }: CoverLetterOutputProps) => {
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<LengthMode>('full');
  const [conciseContent, setConciseContent] = useState<string | null>(null);
  const [isShortening, setIsShortening] = useState(false);
  const { toast } = useToast();

  const displayedContent = mode === 'concise' && conciseContent ? conciseContent : content;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([displayedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'concise' ? 'cover-letter-concise.txt' : 'cover-letter.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleModeChange = async (newMode: LengthMode) => {
    if (newMode === 'concise' && !conciseContent) {
      // Generate concise version
      setIsShortening(true);
      try {
        const { data, error } = await supabase.functions.invoke('shorten-letter', {
          body: { coverLetter: content },
        });

        if (error) throw error;

        if (data.shortenedLetter) {
          setConciseContent(data.shortenedLetter);
          setMode('concise');
          toast({
            title: 'Shortened Successfully',
            description: 'Your concise cover letter is ready!',
          });
        }
      } catch (error) {
        console.error('Error shortening letter:', error);
        toast({
          title: 'Shortening Failed',
          description: 'Could not shorten the letter. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setIsShortening(false);
      }
    } else {
      setMode(newMode);
    }
  };

  // Reset concise content when original content changes
  const handleContentReset = () => {
    setConciseContent(null);
    setMode('full');
  };

  return (
    <AnimatePresence>
      {isVisible && content && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="glass-card rounded-2xl p-6 shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Your Cover Letter</h3>
                <p className="text-sm text-muted-foreground">AI-generated & personalized</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="gap-2"
                >
                  <AnimatePresence mode="wait">
                    {copied ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <Check className="w-4 h-4 text-success" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="copy"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <Copy className="w-4 h-4" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </motion.div>
            </div>
          </div>

          {/* Length Toggle */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex bg-muted/50 rounded-lg p-1 w-full">
              <button
                onClick={() => handleModeChange('full')}
                disabled={isShortening}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  mode === 'full'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Maximize2 className="w-4 h-4" />
                Full Version
              </button>
              <button
                onClick={() => handleModeChange('concise')}
                disabled={isShortening}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  mode === 'concise'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {isShortening ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Minimize2 className="w-4 h-4" />
                )}
                {isShortening ? 'Shortening...' : 'Concise'}
              </button>
            </div>
          </div>

          {/* Mode indicator */}
          {mode === 'concise' && conciseContent && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-3 flex items-center gap-2 text-sm text-primary"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Showing concise version (~{Math.round((conciseContent.length / content.length) * 100)}% of original)</span>
            </motion.div>
          )}
          
          {/* Content */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl" />
            <div className="relative p-4 rounded-xl border border-border bg-card/50 max-h-[400px] overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="wait">
                <motion.pre
                  key={mode}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="whitespace-pre-wrap font-sans text-foreground leading-relaxed"
                >
                  {displayedContent}
                </motion.pre>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CoverLetterOutput;
