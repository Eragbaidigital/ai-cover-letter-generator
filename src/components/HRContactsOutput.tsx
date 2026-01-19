import { motion, AnimatePresence } from 'framer-motion';
import { Users, Mail, Linkedin, Copy, Check, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export interface HRContact {
  name: string;
  title: string;
  email?: string;
  linkedin?: string;
  company: string;
}

interface HRContactsOutputProps {
  contacts: HRContact[];
  isVisible: boolean;
}

export const HRContactsOutput = ({ contacts, isVisible }: HRContactsOutputProps) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (email: string, index: number) => {
    await navigator.clipboard.writeText(email);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <AnimatePresence>
      {isVisible && contacts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', duration: 0.5, delay: 0.1 }}
          className="glass-card rounded-2xl p-6 shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-primary flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">HR Contacts Found</h3>
              <p className="text-sm text-muted-foreground">
                {contacts.length} potential contacts discovered
              </p>
            </div>
          </div>
          
          {/* Contacts Grid */}
          <div className="grid gap-4">
            {contacts.map((contact, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                className="p-4 rounded-xl border border-border bg-card/50 hover:bg-card transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{contact.name}</h4>
                    <p className="text-sm text-muted-foreground">{contact.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <Building className="w-3 h-3" />
                      <span>{contact.company}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {contact.email && (
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopy(contact.email!, index)}
                          className="gap-1.5"
                        >
                          <AnimatePresence mode="wait">
                            {copiedIndex === index ? (
                              <motion.div
                                key="check"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                              >
                                <Check className="w-3 h-3 text-success" />
                              </motion.div>
                            ) : (
                              <motion.div
                                key="mail"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                              >
                                <Mail className="w-3 h-3" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                          {copiedIndex === index ? 'Copied!' : 'Email'}
                        </Button>
                      </motion.div>
                    )}
                    
                    {contact.linkedin && (
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="gap-1.5"
                        >
                          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                            <Linkedin className="w-3 h-3" />
                            LinkedIn
                          </a>
                        </Button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {/* Tip */}
          <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-primary">Pro tip:</span> Personalize your 
              outreach by mentioning something specific about the company or role!
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HRContactsOutput;
