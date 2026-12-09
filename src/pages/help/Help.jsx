import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, Code2, Flame, Mail, MessageSquare, Phone, ShieldAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Header } from '@/components/layout/Header';
import { DISEASE_LABELS } from '@/constants/diseaseLabels';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/Accordion';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
const FAQS = [
  {
    q: 'Which classes are supported?',
    a: `The current model classifies chest X-rays into 15 NIH ChestX-ray14 classes: ${DISEASE_LABELS.join(', ')}. Each prediction includes the full probability distribution.`,
  },
  {
    q: 'How is uncertainty calculated?',
    a: 'Uncertainty is derived from the model’s predicted class probability p as 0.5 × p × (1 − p), reflecting how close the prediction is to the decision boundary.',
  },
  {
    q: 'How should I read the Grad-CAM heatmap?',
    a: 'Warm colours (red, yellow) show regions that most influenced the prediction. Heatmaps explain model attention — they are not segmentation masks and should not be used to measure lesion size.',
  },
  {
    q: 'Which file formats are supported?',
    a: 'PNG and JPEG chest X-ray images up to 25 MB. Images are decoded to RGB and resized to 224×224 server-side before inference.',
  },
  {
    q: 'Can LungXAI replace a radiologist?',
    a: 'No. LungXAI is a decision-support tool. All findings must be reviewed and confirmed by a qualified clinician before use in patient care.',
  },
  {
    q: 'Is patient data secure?',
    a: 'Data is encrypted in transit (TLS 1.3) and at rest (AES-256). Role-based access and full audit logs are available for compliance teams.',
  },
];
const DOCS = [
  { icon: BookOpen, title: 'Getting started', desc: 'Upload your first scan and read the result in 5 minutes.' },
  { icon: Flame, title: 'Explainability guide', desc: 'Interpreting Grad-CAM++ maps responsibly.' },
  { icon: ShieldAlert, title: 'Uncertainty & triage', desc: 'Using uncertainty to prioritise expert review.' },
  { icon: Code2, title: 'API reference', desc: 'Integrate LungXAI with your PACS or EHR via REST.' },
];
const contactSchema = z.object({
  subject: z.string().trim().min(3, 'Add a short subject'),
  message: z.string().trim().min(10, 'Tell us a bit more (10+ characters)'),
});
export default function Help() {
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(contactSchema), defaultValues: { subject: '', message: '' } });
  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 600));
    reset();
    toast.success('Message sent', { description: 'Our clinical support team replies within 4 business hours.' });
  };
  return (
    <div data-testid="help-page">
      <Header
        title="Help & documentation"
        description="Answers, guides and a direct line to our clinical support team."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Help' }]}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Documentation">
        {DOCS.map((d) => (
          <a
            key={d.title}
            href="#"
            onClick={(e) => (e.preventDefault(), toast.info(`${d.title}`, { description: 'Documentation portal opens once connected.' }))}
            className="group rounded-2xl"
            data-testid={`help-doc-${d.title.toLowerCase().replace(/[^a-z]+/g, '-')}`}
          >
            <Card className="h-full p-5 transition-[box-shadow,transform] group-hover:-translate-y-0.5 group-hover:shadow-pop">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <d.icon className="size-5" />
              </span>
              <p className="mt-4 font-bold">{d.title}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">{d.desc}</p>
            </Card>
          </a>
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7" data-testid="help-faqs">
          <CardHeader title="Frequently asked questions" />
          <CardContent>
            <Accordion type="single" collapsible defaultValue="0">
              {FAQS.map((f, i) => (
                <AccordionItem key={f.q} value={String(i)}>
                  <AccordionTrigger data-testid={`faq-trigger-${i}`}>{f.q}</AccordionTrigger>
                  <AccordionContent>{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <Card className="xl:col-span-5" id="contact" data-testid="help-contact">
          <CardHeader icon={<MessageSquare />} title="Contact support" description={`Replying to ${user?.email ?? 'your email'}`} />
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" data-testid="contact-form">
              <Field label="Subject" htmlFor="subject" error={errors.subject?.message}>
                <Input id="subject" aria-invalid={!!errors.subject} {...register('subject')} data-testid="contact-subject-input" />
              </Field>
              <Field label="Message" htmlFor="message" error={errors.message?.message}>
                <Textarea
                  id="message"
                  rows={5}
                  aria-invalid={!!errors.message}
                  {...register('message')}
                  data-testid="contact-message-input"
                />
              </Field>
              <Button type="submit" className="w-full" loading={isSubmitting} data-testid="contact-submit-button">
                Send message
              </Button>
            </form>
            <div className="mt-6 grid gap-3 border-t border-border pt-5 text-[13px]">
              <p className="flex items-center gap-2.5">
                <Mail className="size-4 text-muted-foreground" /> support@lungxai.health
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="size-4 text-muted-foreground" /> +1 (800) 555-0199 · Mon–Fri, 8am–8pm ET
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
