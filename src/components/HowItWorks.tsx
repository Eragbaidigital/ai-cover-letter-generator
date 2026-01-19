import { motion } from 'framer-motion';
import { Upload, FileSearch, Sparkles, Send, CheckCircle } from 'lucide-react';

const steps = [
  {
    icon: Upload,
    title: 'Upload Resume',
    description: 'Drop your PDF or DOCX resume file',
  },
  {
    icon: FileSearch,
    title: 'Paste Job Description',
    description: 'Add the job posting details',
  },
  {
    icon: Sparkles,
    title: 'AI Generation',
    description: 'Our AI creates your personalized letter',
  },
  {
    icon: Send,
    title: 'Apply with Confidence',
    description: 'Get HR contacts and start applying',
  },
];

export const HowItWorks = () => {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            How <span className="gradient-text">LetterGen</span> Works
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Get your personalized cover letter in 4 simple steps
          </p>
        </motion.div>
        
        <div className="grid md:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-10 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary/50 to-accent/50" />
              )}
              
              <motion.div
                whileHover={{ y: -5 }}
                className="relative glass-card rounded-2xl p-6 text-center h-full"
              >
                {/* Step number */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-r from-primary to-accent text-white text-xs font-bold flex items-center justify-center">
                  {index + 1}
                </div>
                
                {/* Icon */}
                <motion.div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4"
                  whileHover={{ rotate: 5, scale: 1.1 }}
                >
                  <step.icon className="w-8 h-8 text-primary" />
                </motion.div>
                
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
