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
import { getCreditStatus, useCredit, CreditStatus, FREE_CREDITS_PER_DAY } from '@/utils/creditManager';

const WEBHOOK_URL = 'https://eragbaidigital.up.railway.app/webhook/461feb0c-2d1d-4bd0-86d4-091a20748177';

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

  // Mock generation function (replace with actual n8n webhook call)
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
        // Will show dialog after generation completes
        setTimeout(() => setShowCreditsExhausted(true), 3000);
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2500));

      // Mock response (replace with actual API call)
      const mockCoverLetter = `Dear Hiring Manager,

I am writing to express my strong interest in the position at ${companyName || 'your company'}. Having reviewed the job description, I am confident that my skills and experience make me an excellent candidate for this role.

With my background in the industry and proven track record of success, I bring a unique combination of technical expertise and strategic thinking that would be valuable to your team. I am particularly drawn to this opportunity because of the innovative work being done and the chance to contribute to meaningful projects.

Throughout my career, I have demonstrated the ability to:
• Deliver high-quality results under tight deadlines
• Collaborate effectively with cross-functional teams
• Drive process improvements and efficiency gains
• Adapt quickly to new technologies and methodologies

I am excited about the possibility of bringing my expertise to ${companyName || 'your organization'} and would welcome the opportunity to discuss how I can contribute to your team's success.

Thank you for considering my application. I look forward to hearing from you.

Best regards,
[Your Name]`;

      const mockContacts: HRContact[] = [
        {
          name: 'Sarah Johnson',
          title: 'Senior HR Manager',
          email: 'sarah.johnson@company.com',
          linkedin: 'https://linkedin.com/in/sarahjohnson',
          company: companyName || 'Target Company',
        },
        {
          name: 'Michael Chen',
          title: 'Technical Recruiter',
          email: 'michael.chen@company.com',
          linkedin: 'https://linkedin.com/in/michaelchen',
          company: companyName || 'Target Company',
        },
        {
          name: 'Emily Davis',
          title: 'Talent Acquisition Lead',
          email: 'emily.davis@company.com',
          company: companyName || 'Target Company',
        },
      ];

      setCoverLetter(mockCoverLetter);
      setHrContacts(mockContacts);
      setHasGenerated(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);

      toast({
        title: 'Cover Letter Generated! 🎉',
        description: 'Your personalized cover letter is ready. HR contacts have been found.',
      });
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: 'Something went wrong. Please try again.',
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