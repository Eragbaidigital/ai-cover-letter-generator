import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import ReactConfetti from 'react-confetti';
import { Building, User, Briefcase } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import FileUpload from '@/components/FileUpload';
import GenerateButton from '@/components/GenerateButton';
import CoverLetterOutput from '@/components/CoverLetterOutput';
import HRContactsOutput, { HRContact } from '@/components/HRContactsOutput';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';
import TipModal from '@/components/TipModal';
import CreditsExhaustedDialog from '@/components/CreditsExhaustedDialog';
import { getCreditStatus, useCredit, refundCredit, CreditStatus, FREE_CREDITS_PER_DAY } from '@/utils/creditManager';

const WEBHOOK_URL = 'https://eragbaidigital.up.railway.app/webhook-test/461feb0c-2d1d-4bd0-86d4-091a20748177';

const Index = () => {
  const { toast } = useToast();
  
  // Credit system state
  const [creditStatus, setCreditStatus] = useState<CreditStatus>(() => getCreditStatus());
  const [creditAnimating, setCreditAnimating] = useState(false);
  const [showCreditsExhausted, setShowCreditsExhausted] = useState(false);
  
  // Form state
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [fullName, setFullName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  
  // Generation state
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [hrContacts, setHrContacts] = useState<HRContact[]>([]);
  
  // UI state
  const [showConfetti, setShowConfetti] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);
  
  // Window size for confetti
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check if form is valid
  const canGenerate = file !== null && jobDescription.trim().length > 0 && !fileError;

  // Refresh credit status
  const refreshCredits = useCallback(() => {
    setCreditStatus(getCreditStatus());
  }, []);

  // Generate cover letter via n8n webhook
  const generateCoverLetter = async () => {
    // Check credits first
    if (creditStatus.creditsUsed >= FREE_CREDITS_PER_DAY) {
      setShowCreditsExhausted(true);
      return;
    }

    if (!canGenerate) {
      toast({
        title: 'Missing Information',
        description: 'Please upload a resume and enter a job description.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      // Use credit
      const creditUsed = useCredit();
      if (!creditUsed) {
        setShowCreditsExhausted(true);
        return;
      }
      setCreditAnimating(true);
      setTimeout(() => setCreditAnimating(false), 500);
      refreshCredits();
      
      // Check if this was the last credit
      const newStatus = getCreditStatus();
      if (newStatus.creditsUsed >= FREE_CREDITS_PER_DAY) {
        setTimeout(() => setShowCreditsExhausted(true), 3000);
      }

      // Prepare form data for webhook
      const formData = new FormData();
      if (file) {
        formData.append('resume', file);
      }
      formData.append('jobDescription', jobDescription);
      formData.append('companyName', companyName);
      formData.append('fullName', fullName);
      formData.append('targetRole', targetRole);

      // Call n8n webhook
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Webhook error: ${response.status}`);
      }

      const rawText = await response.text();

      // n8n sometimes returns oddly-shaped JSON (nested objects, stringified keys, etc.).
      // Parse defensively and then extract fields by searching recursively.
      let parsed: unknown = rawText;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        // If it isn't JSON, we keep the raw text (still useful as a cover letter fallback).
      }

      const normalizeKey = (key: string) => key.trim().toLowerCase();

      const isPlainObject = (v: unknown): v is Record<string, unknown> =>
        typeof v === 'object' && v !== null && !Array.isArray(v);

      const flattenEntries = (input: unknown) => {
        const out: Array<[string, unknown]> = [];
        const visit = (node: unknown) => {
          if (Array.isArray(node)) {
            node.forEach(visit);
            return;
          }
          if (!isPlainObject(node)) return;
          for (const [k, v] of Object.entries(node)) {
            out.push([k, v]);
            visit(v);
          }
        };
        visit(input);
        return out;
      };

      const entries = flattenEntries(parsed);

      const getStringByKeys = (keys: string[]) => {
        for (const wanted of keys) {
          const wantedNorm = normalizeKey(wanted);
          for (const [k, v] of entries) {
            if (normalizeKey(k) === wantedNorm && typeof v === 'string' && v.trim()) {
              return v.trim();
            }
          }
        }
        return '';
      };

      const splitCsv = (value: string) =>
        value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

      // Prefer the inner "Cover Letter" field if present (this is what your workflow shows).
      const generatedLetter =
        getStringByKeys(['Cover Letter']) ||
        getStringByKeys(['coverLetter', 'cover_letter']) ||
        (typeof parsed === 'string' ? parsed.trim() : '');

      const contactNames = splitCsv(
        getStringByKeys(['HR Contact Names', 'hrContactNames', 'hr_contact_names'])
      );
      const contactEmails = splitCsv(getStringByKeys(['HR Emails', 'hrEmails', 'hr_emails']));
      const linkedInUrls = splitCsv(
        getStringByKeys(['HR LinkedIn', 'HR LinkedIn ', 'hrLinkedIn', 'hr_linkedin'])
      );

      const companyFromResponse = getStringByKeys(['Company', 'companyName', 'company']);
      const companyForContacts = companyName || companyFromResponse || '';

      const maxLen = Math.max(contactNames.length, contactEmails.length, linkedInUrls.length);
      const contacts: HRContact[] = Array.from({ length: maxLen }, (_, index) => {
        const email = contactEmails[index];
        const name = contactNames[index] || (email ? email.split('@')[0] : 'HR Contact');
        return {
          name,
          title: 'HR Contact',
          email: email || undefined,
          linkedin: linkedInUrls[index] || undefined,
          company: companyForContacts,
        };
      }).filter((c) => c.email || c.linkedin || c.name);

      // Fallback: if we still couldn't find the cover letter, show something rather than a blank output.
      const coverLetterForUI =
        generatedLetter || (typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2));

      setCoverLetter(coverLetterForUI);
      setHrContacts(contacts);
      setHasGenerated(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);

      toast({
        title: 'Cover Letter Generated! 🎉',
        description: 'Your personalized cover letter is ready. HR contacts have been found.',
      });
    } catch (error) {
      console.error('Generation error:', error);
      // Refund the credit since generation failed
      refundCredit();
      refreshCredits();
      toast({
        title: 'Generation Failed',
        description: 'Something went wrong. Please try again. Your credit has been refunded.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    generateCoverLetter();
  };

  const handleClear = () => {
    setFile(null);
    setFileError(null);
    setJobDescription('');
    setCompanyName('');
    setFullName('');
    setTargetRole('');
    setCoverLetter('');
    setHrContacts([]);
    setHasGenerated(false);
    
    toast({
      title: 'Form Cleared',
      description: 'Ready for a new cover letter!',
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Confetti */}
      {showConfetti && (
        <ReactConfetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
          colors={['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b']}
        />
      )}

      {/* Tip Modal */}
      <TipModal isOpen={showTipModal} onClose={() => setShowTipModal(false)} />

      {/* Credits Exhausted Dialog */}
      <CreditsExhaustedDialog 
        isOpen={showCreditsExhausted} 
        onClose={() => setShowCreditsExhausted(false)} 
      />

      {/* Header */}
      <Header
        creditsUsed={creditStatus.creditsUsed}
        creditAnimating={creditAnimating}
        onTipClick={() => setShowTipModal(true)}
      />

      {/* Hero Section */}
      <HeroSection />

      {/* Main Content */}
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {/* Input Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="glass-card rounded-2xl p-6 shadow-xl h-full">
                <h2 className="text-xl font-bold mb-4 gradient-text">
                  Create Your Cover Letter
                </h2>
                
                {/* Full Name */}
                <div>
                  <Label htmlFor="fullName" className="text-sm font-medium flex items-center gap-1">
                    <User className="w-4 h-4 text-muted-foreground" />
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <div className="mt-2">
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Jane Doe"
                      className="h-11 bg-card/50 border-border focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                {/* Company Name */}
                <div className="mt-4">
                  <Label htmlFor="companyName" className="text-sm font-medium flex items-center gap-1">
                    <Building className="w-4 h-4 text-muted-foreground" />
                    Company Name
                  </Label>
                  <div className="mt-2">
                    <Input
                      id="companyName"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Google"
                      className="h-11 bg-card/50 border-border focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                {/* Target Role */}
                <div className="mt-4">
                  <Label htmlFor="targetRole" className="text-sm font-medium flex items-center gap-1">
                    <Briefcase className="w-4 h-4 text-muted-foreground" />
                    Target Role
                  </Label>
                  <div className="mt-2">
                    <Input
                      id="targetRole"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Senior Frontend Engineer"
                      className="h-11 bg-card/50 border-border focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                {/* File Upload */}
                <div className="mt-4">
                  <FileUpload
                    file={file}
                    onFileChange={setFile}
                    error={fileError}
                    onError={setFileError}
                  />
                </div>
                
                {/* Job Description */}
                <div className="mt-4">
                  <Label htmlFor="jobDescription" className="text-sm font-medium">
                    Job Description <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="jobDescription"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job description here..."
                    className="mt-2 min-h-[140px] bg-card/50 border-border focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                  />
                </div>
                
                {/* Generate Button */}
                <div className="mt-4">
                  <GenerateButton
                    isLoading={isLoading}
                    hasGenerated={hasGenerated}
                    canGenerate={canGenerate}
                    creditsUsed={creditStatus.creditsUsed}
                    onGenerate={generateCoverLetter}
                    onRegenerate={handleRegenerate}
                    onClear={handleClear}
                  />
                </div>
              </div>
            </motion.div>
            
            {/* Cover Letter Output - Middle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {isLoading ? (
                <div className="glass-card rounded-2xl p-6 h-full animate-pulse">
                  <div className="h-6 bg-muted rounded w-1/2 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-muted rounded w-full"></div>
                    <div className="h-4 bg-muted rounded w-5/6"></div>
                    <div className="h-4 bg-muted rounded w-4/5"></div>
                  </div>
                </div>
              ) : hasGenerated ? (
                <CoverLetterOutput
                  content={coverLetter}
                  isVisible={hasGenerated}
                />
              ) : (
                <div className="glass-card rounded-2xl p-6 h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    >
                      <svg
                        className="w-8 h-8 text-muted-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </motion.div>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Ready to Write</h3>
                  <p className="text-sm text-muted-foreground">
                    Fill out the form on the left and your tailored cover letter will appear here.
                  </p>
                </div>
              )}
            </motion.div>
            
            {/* HR Contacts - Right */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <HRContactsOutput
                contacts={hrContacts}
                isVisible={hasGenerated}
                companyName={companyName}
              />
            </motion.div>
          </div>
        </div>
      </main>

      {/* How It Works */}
      <HowItWorks />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;