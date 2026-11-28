import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Form, Input, Select, Tag, Typography } from 'antd';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  ACADEMIC_GOAL_OPTIONS,
  CLASS_OPTIONS,
  CONTACT,
  FAQS,
  SUBJECT_OPTIONS,
  TUITION_SELECT_EVENT,
  TUITION_TYPE_OPTIONS,
  buildEnquiryWhatsAppLink,
  type FacilityId,
} from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';

const { Text, Title, Paragraph } = Typography;

function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/[\s()-]/g, '').replace(/^\+?91/, '').replace(/^0/, '');
  return digits;
}

function isValidIndianMobile(raw: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(raw));
}

interface EnquiryValues {
  studentName: string;
  guardianName: string;
  contactNumber: string;
  studentClass: string;
  subject: string;
  tuitionType: string;
  academicGoal: string;
  message?: string;
}

interface EnquiryResponse {
  ok: boolean;
  enquiryId: string;
  createdAt: string;
}

export const LandingAdmissions: React.FC = () => {
  const [form] = Form.useForm<EnquiryValues>();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    id: string;
    values: EnquiryValues;
  } | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<FacilityId>).detail;
      if (detail) form.setFieldValue('tuitionType', detail);
    };
    window.addEventListener(TUITION_SELECT_EVENT, handler as EventListener);
    return () => window.removeEventListener(TUITION_SELECT_EVENT, handler as EventListener);
  }, [form]);

  const handleFinish = async (values: EnquiryValues) => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const response = await apiRequest<EnquiryResponse>('/api/enquiries', {
        method: 'POST',
        body: {
          studentName: values.studentName.trim(),
          guardianName: values.guardianName.trim(),
          contactNumber: normalizeIndianMobile(values.contactNumber),
          studentClass: values.studentClass,
          subject: values.subject,
          tuitionType: values.tuitionType,
          academicGoal: values.academicGoal,
          message: values.message?.trim() || '',
        },
      });
      if (!response?.ok) throw new Error('The enquiry could not be recorded. Please try again.');
      setSubmitted({ id: response.enquiryId, values });
      form.resetFields();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to submit your enquiry right now. Please call us instead.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappLink = useMemo(
    () =>
      submitted
        ? buildEnquiryWhatsAppLink({
            studentName: submitted.values.studentName,
            guardianName: submitted.values.guardianName,
            contactNumber: submitted.values.contactNumber,
            studentClass: submitted.values.studentClass,
            subject: submitted.values.subject,
            tuitionType: TUITION_TYPE_OPTIONS.find((o) => o.value === submitted.values.tuitionType)?.label ?? submitted.values.tuitionType,
            academicGoal: submitted.values.academicGoal,
            message: submitted.values.message,
          })
        : CONTACT.whatsappHref,
    [submitted]
  );

  return (
    <section
      id="admissions"
      className="scroll-mt-24 border-b border-border bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Admissions & enquiry"
          title="Begin your learning journey with us"
          description="Home tuition, individual mentorship or group classes — structured teaching and comprehensive resources for every goal."
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          {/* Contact + next steps */}
          <div className="flex flex-col gap-5">
            <Card className="border-border shadow-sm" style={{ background: 'var(--card)' }}>
              <div className="p-5">
                <Text type="secondary" className="!m-0 !text-[11px] !font-semibold !uppercase !tracking-[0.14em] !text-muted-foreground">Contact the institute</Text>
                <a href={CONTACT.telHref} className="mt-3 flex items-center gap-2 font-heading text-xl font-bold text-foreground transition-colors hover:text-primary">
                  <Phone className="size-5 text-primary" aria-hidden="true" />
                  {CONTACT.phoneDisplay}
                </a>
                <Text type="secondary" className="!mt-2 !block !text-sm !leading-relaxed !text-muted-foreground">Call us, or send the details below and we will contact you on the number you provide.</Text>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <a href={CONTACT.telHref} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"><Phone className="size-4" aria-hidden="true" />Call now</a>
                  <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/15 dark:text-emerald-400"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a>
                </div>
              </div>
            </Card>

            <Card className="border-border" style={{ background: 'var(--muted)' }}>
              <div className="p-5">
                <Title level={5} className="!m-0 font-heading text-sm font-bold text-foreground">What happens next</Title>
                <ol className="mt-4 flex flex-col gap-4" role="list">
                  {['Share the student\'s details and preferred tuition format.', 'We confirm programme availability and suitable scheduling.', 'We agree on the academic plan and begin the learning journey.'].map((step, index) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] font-bold text-primary">{index + 1}</span>
                      <Text type="secondary" className="!mt-0 !text-[13.5px] !leading-relaxed !text-muted-foreground">{step}</Text>
                    </li>
                  ))}
                </ol>
                <Text type="secondary" className="!mt-4 !border-t !border-border !pt-4 !text-[11.5px] !leading-relaxed !text-muted-foreground">Admission confirmation is subject to programme availability, location, and scheduling. No fees or guarantees are advertised before an enquiry is reviewed.</Text>
              </div>
            </Card>
          </div>

          {/* Form */}
          <Card className="border-border shadow-sm" style={{ background: 'var(--card)' }}>
            <div className="p-5 sm:p-6">
              {submitted ? (
                <div className="flex flex-col gap-4">
                  <Alert type="success" showIcon title="Enquiry received" description={<>Your enquiry has been recorded. We will contact you on <Text strong className="text-foreground">{submitted.values.contactNumber}</Text> to discuss programme availability and scheduling.<br /><Text type="secondary" className="font-mono text-[11px]">Reference: {submitted.id}</Text></>} className="border-emerald-500/30 bg-emerald-500/10" style={{ background: 'var(--card)' }} />
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/15 dark:text-emerald-400"><MessageCircle className="size-4" aria-hidden="true" />Send the same details on WhatsApp</a>
                    <Button size="large" onClick={() => { setSubmitted(null); setSubmitError(null); }} className="flex-1">Submit another enquiry</Button>
                  </div>
                  <Text type="secondary" className="!text-[11.5px] !leading-relaxed !text-muted-foreground">WhatsApp is optional and opens only when you choose it. By tapping the button above, you consent to opening WhatsApp with the details you submitted.</Text>
                </div>
              ) : (
                <Form<EnquiryValues> form={form} layout="vertical" requiredMark={false} onFinish={handleFinish} initialValues={{ tuitionType: 'individual' }} className="flex flex-col">
                  <div className="mb-5 flex items-center justify-between gap-2"><Title level={5} className="!m-0 font-heading text-base font-bold text-foreground">Admission enquiry form</Title><Tag color="blue" className="!m-0">2026 session</Tag></div>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    <Form.Item label="Student's Name" name="studentName" rules={[{ required: true, message: "Enter the student's name." }]}><Input size="large" autoComplete="name" placeholder="Full name" /></Form.Item>
                    <Form.Item label="Parent's or Guardian's Name" name="guardianName" rules={[{ required: true, message: "Enter the parent's or guardian's name." }]}><Input size="large" autoComplete="off" placeholder="Parent or guardian" /></Form.Item>
                    <Form.Item label="Contact Number" name="contactNumber" rules={[{ required: true, message: 'Enter a contact number.' }, { validator: (_, value: string) => !value ? Promise.resolve() : isValidIndianMobile(value) ? Promise.resolve() : Promise.reject(new Error('Enter a valid 10-digit Indian mobile number.')) }]}><Input size="large" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" /></Form.Item>
                    <Form.Item label="Student's Class or Grade" name="studentClass" rules={[{ required: true, message: "Select the student's class." }]}><Select size="large" placeholder="Select class" options={CLASS_OPTIONS.map((v) => ({ value: v, label: v }))} /></Form.Item>
                    <Form.Item label="Subject of Interest" name="subject" rules={[{ required: true, message: 'Select a subject.' }]}><Select size="large" placeholder="Select subject" options={SUBJECT_OPTIONS.map((v) => ({ value: v, label: v }))} /></Form.Item>
                    <Form.Item label="Preferred Tuition Type" name="tuitionType" rules={[{ required: true, message: 'Select a tuition type.' }]}><Select size="large" placeholder="Select tuition type" options={TUITION_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} /></Form.Item>
                    <Form.Item label="Academic Goal" name="academicGoal" className="sm:col-span-2" rules={[{ required: true, message: 'Select an academic goal.' }]}><Select size="large" placeholder="Select academic goal" options={ACADEMIC_GOAL_OPTIONS.map((v) => ({ value: v, label: v }))} /></Form.Item>
                    <Form.Item label="Additional Message" name="message" className="sm:col-span-2"><Input.TextArea rows={3} maxLength={500} showCount placeholder="Anything else we should know? (optional)" /></Form.Item>
                  </div>
                  {submitError && <Alert type="error" showIcon title="Enquiry not submitted" description={submitError} className="mb-4" />}
                  <Button type="primary" size="large" htmlType="submit" loading={submitting} block icon={<Send className="size-4" />} className="!mt-1">Submit Admission Enquiry</Button>
                  <Text type="secondary" className="!mt-3 !text-center !text-[11.5px] !leading-relaxed !text-muted-foreground">We use these details only to respond to your admission enquiry.</Text>
                </Form>
              )}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* FAQ — one screen, expandable                                         */
/* ------------------------------------------------------------------ */

export const LandingFaq: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-b border-border bg-muted/30 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[900px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Frequently asked questions"
          title="Answers for parents and students"
          description="Everything you need to know before beginning an admission enquiry. If your question is not covered here, call us directly."
          align="center"
        />

        <div className="mt-10 flex flex-col gap-3">
          {FAQS.map((item, index) => {
            const open = openIndex === index;
            return (
              <Card key={item.q} className="border-border shadow-sm overflow-hidden" style={{ background: 'var(--card)' }}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : index)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/50"
                >
                  <Text className="!m-0 font-heading text-[14px] font-semibold text-foreground">{item.q}</Text>
                  <ChevronDown className={`size-5 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {open && (
                  <div className="border-t border-border px-5 py-4">
                    <Paragraph className="!m-0 !text-[13.5px] !leading-relaxed !text-muted-foreground">{item.a}</Paragraph>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-5 sm:flex-row">
          <Text className="!m-0 !text-[13.5px] !text-muted-foreground">Still have a question? Speak with us directly.</Text>
          <div className="flex gap-3">
            <a href={CONTACT.telHref} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"><Phone className="size-4" aria-hidden="true" />{CONTACT.phoneDisplay}</a>
            <a href="#admissions" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Enquire<ArrowRight className="size-3.5" aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
};