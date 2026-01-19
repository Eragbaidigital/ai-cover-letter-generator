import { motion } from 'framer-motion';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'How does LetterGen create personalized cover letters?',
    answer: 'Our AI analyzes your resume and the job description to identify key skills and experiences that match the role. It then crafts a professional cover letter that highlights your relevant qualifications while maintaining your unique voice.',
  },
  {
    question: 'What file formats are supported for resume uploads?',
    answer: 'We currently support PDF and DOCX file formats. Your resume should be under 5MB in size. We recommend using PDF for best results as it preserves formatting.',
  },
  {
    question: 'How accurate are the HR contacts?',
    answer: 'Our HR contact discovery uses multiple data sources to find relevant hiring managers and recruiters. While we strive for accuracy, we recommend verifying contact information before reaching out.',
  },
  {
    question: 'How many cover letters can I generate for free?',
    answer: 'Free users get 3 cover letter generations per day. Credits reset at midnight. For unlimited access, you can upgrade to our Pro plan for $10/month.',
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes! We take privacy seriously. Your resume and generated content are processed securely and are not stored permanently. We never share your personal information with third parties.',
  },
  {
    question: 'Can I edit the generated cover letter?',
    answer: 'Absolutely! The generated cover letter is a starting point. We encourage you to review and personalize it further. You can copy the text and edit it in your preferred word processor.',
  },
];

export const FAQSection = () => {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-muted-foreground">
            Everything you need to know about LetterGen
          </p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="glass-card rounded-xl px-6 border-none"
              >
                <AccordionTrigger className="text-left hover:no-underline py-4">
                  <span className="font-medium">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQSection;
