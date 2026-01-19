import { motion, AnimatePresence } from 'framer-motion';
import { Users, Mail, Linkedin, Check, Building, Circle } from 'lucide-react';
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
  companyName?: string;
}

export const HRContactsOutput = ({ contacts, isVisible, companyName }: HRContactsOutputProps) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (email: string, index: number) => {
    await navigator.clipboard.writeText(email);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const hasContacts = contacts.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card rounded-2xl p-6 shadow-lg h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-secondary to-primary flex items-center justify-center">
          <Users className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-semibold text-lg text-foreground">HR Contacts</h3>
      </div>

      <AnimatePresence mode="wait">
        {!isVisible || !hasContacts ? (
          /* Empty State */
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center mb-4">
              <Circle className="w-6 h-6 text-muted-foreground/40" strokeDasharray="4 4" />
            </div>
            <p className="text-muted-foreground font-medium mb-1">
              HR contacts will appear here
            </p>
            <p className="text-sm text-muted-foreground/70">
              {companyName ? 'Generate to find contacts' : 'Add company name for better results.'}
            </p>
          </motion.div>
        ) : (
          /* Contacts List */
          <motion.div
            key="contacts"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            <p className="text-sm text-muted-foreground mb-4">
              {contacts.length} potential contact{contacts.length !== 1 ? 's' : ''} discovered
            </p>
            
            {contacts.map((contact, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl border border-border bg-card/50 hover:bg-card hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">{contact.name}</h4>
                    <p className="text-sm text-muted-foreground truncate">{contact.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <Building className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{contact.company}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {contact.email && (
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopy(contact.email!, index)}
                          className="gap-1.5 h-8 px-3"
                        >
                          <AnimatePresence mode="wait">
                            {copiedIndex === index ? (
                              <motion.div
                                key="check"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                              >
                                <Check className="w-3 h-3 text-emerald-500" />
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
                          <span className="text-xs">{copiedIndex === index ? 'Copied!' : 'Email'}</span>
                        </Button>
                      </motion.div>
                    )}
                    
                    {contact.linkedin && (
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="gap-1.5 h-8 px-3"
                        >
                          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                            <Linkedin className="w-3 h-3" />
                            <span className="text-xs">LinkedIn</span>
                          </a>
                        </Button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Pro Tip */}
            <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-primary">Pro tip:</span> Personalize your 
                outreach by mentioning something specific about the company or role!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HRContactsOutput;
