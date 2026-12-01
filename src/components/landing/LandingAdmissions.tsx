import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Phone,
  Plus,
  Send,
  TriangleAlert,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  ACADEMIC_GOAL_OPTIONS,
  CLASS_OPTIONS,
  CONTACT,
  ENQUIRY_PREFILL_EVENT,
  FAQS,
  SUBJECT_OPTIONS,
  TUITION_TYPE_OPTIONS,
  buildEnquiryWhatsAppLink,
  type EnquiryPrefill,
} from '../../lib/instituteContent';
import { SectionHeading } from './LandingPrimitives';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';

function normalizeIndianMobile(raw: string): string {
  return raw.replace(/[\s()-]/g, '').replace(/^\+?91/, '').replace(/^0/, '');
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
  message: string;
}

type EnquiryField = keyof EnquiryValues;
type EnquiryErrors = Partial<Record<EnquiryField, string>>;

const EMPTY_ENQUIRY: EnquiryValues = {
  studentName: '',
  guardianName: '',
  contactNumber: '',
  studentClass: '',
  subject: '',
  tuitionType: '',
  academicGoal: '',
  message: '',
};

const CLASS_SELECT_ITEMS = CLASS_OPTIONS.map((value) => ({ value, label: value }));
const SUBJECT_SELECT_ITEMS = SUBJECT_OPTIONS.map((value) => ({ value, label: value }));
const GOAL_SELECT_ITEMS = ACADEMIC_GOAL_OPTIONS.map((value) => ({ value, label: value }));
const TUITION_SELECT_ITEMS = TUITION_TYPE_OPTIONS.map(({ value, label }) => ({ value, label }));

interface EnquiryResponse {
  ok: boolean;
  enquiryId: string;
  createdAt: string;
}

const labelClassName =
  'text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground';

/**
 * The enquiry form is the landing page's only conversion surface, so it is
 * deliberately plain React: no form library and no Ant Design. That keeps the
 * public page's first load free of a UI framework it would otherwise need for
 * this one card.
 */
export const LandingAdmissions: React.FC = () => {
  const [values, setValues] = useState<EnquiryValues>(EMPTY_ENQUIRY);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [submitted, setSubmitted] = useState<{
    id: string;
    values: EnquiryValues;
  } | null>(null);

  const fieldRefs = useRef<Partial<Record<EnquiryField, HTMLElement | null>>>({});

  const setField = useCallback(<K extends EnquiryField>(field: K, value: EnquiryValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  /*
   * A class card or a tuition-format card can hand the form its answer, so the
   * reader never arrives at a blank dropdown for something they just clicked.
   */
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<EnquiryPrefill>).detail;
      if (!detail) return;
      if (detail.academicGoal) setField('academicGoal', detail.academicGoal);
      if (detail.studentClass) setField('studentClass', detail.studentClass);
      if (detail.tuitionType) {
        setField('tuitionType', detail.tuitionType);
        setShowDetails(true);
      }
    };
    window.addEventListener(ENQUIRY_PREFILL_EVENT, handler as EventListener);
    return () => window.removeEventListener(ENQUIRY_PREFILL_EVENT, handler as EventListener);
  }, [setField]);

  const validate = (candidate: EnquiryValues): EnquiryErrors => {
    const next: EnquiryErrors = {};
    if (candidate.studentName.trim().length < 2) {
      next.studentName = "Enter the student's name.";
    }
    if (!candidate.contactNumber.trim()) {
      next.contactNumber = 'Enter a contact number.';
    } else if (!isValidIndianMobile(candidate.contactNumber)) {
      next.contactNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!candidate.studentClass) next.studentClass = "Select the student's class.";
    if (!candidate.subject) next.subject = 'Select a subject.';
    if (!candidate.academicGoal) next.academicGoal = 'Select an academic goal.';
    if (candidate.guardianName.trim() && candidate.guardianName.trim().length < 2) {
      next.guardianName = 'Enter the full name, or leave this blank.';
    }
    return next;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      // Send focus to the first field the reader has to fix.
      const firstInvalid = (Object.keys(nextErrors) as EnquiryField[])[0];
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    setErrors({});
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
          message: values.message.trim(),
        },
      });
      if (!response?.ok) throw new Error('The enquiry could not be recorded. Please try again.');
      setSubmitted({ id: response.enquiryId, values });
      setValues(EMPTY_ENQUIRY);
      setShowDetails(false);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to submit your enquiry right now. Please call us instead.'
      );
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
            tuitionType:
              TUITION_TYPE_OPTIONS.find((o) => o.value === submitted.values.tuitionType)?.label ??
              submitted.values.tuitionType,
            academicGoal: submitted.values.academicGoal,
            message: submitted.values.message,
          })
        : CONTACT.whatsappHref,
    [submitted]
  );

  const errorProps = (field: EnquiryField) =>
    errors[field]
      ? {
          'aria-invalid': true as const,
          'aria-describedby': `enquiry-${field}-error`,
        }
      : {};

  const renderError = (field: EnquiryField) =>
    errors[field] ? (
      <p
        id={`enquiry-${field}-error`}
        className="m-0 flex items-center gap-1.5 text-[11.5px] font-medium text-destructive"
      >
        <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
        {errors[field]}
      </p>
    ) : null;

  return (
    <section id="admissions" className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          title="Tell me what the student needs"
          description="Home tuition, one-on-one mentorship or a small group — five details are enough to start, and I will call you back to agree the rest."
        />

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start">
          {/* Contact + next steps */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Talk to me directly
              </span>
              <a
                href={CONTACT.telHref}
                className="pressable mt-2.5 flex items-center gap-2 rounded-lg font-heading text-[20px] font-bold tracking-[-0.02em] text-foreground hover:text-primary"
              >
                <Phone className="size-[18px] text-primary" aria-hidden="true" />
                {CONTACT.phoneDisplay}
              </a>
              <p className="m-0 mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Call me, or send the details and I will call you back on the number you give.
              </p>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={CONTACT.telHref}
                  className="pressable inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-primary-foreground hover:bg-[var(--primary-hover)]"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  Call now
                </a>
                <a
                  href={CONTACT.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="pressable inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-2.5 text-[13.5px] font-semibold text-success hover:bg-success/15"
                >
                  <img src="/images/whatsapp.svg" width="16" height="16" alt="" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-muted/50 p-5">
              <h3 className="m-0 font-heading text-[13.5px] font-bold text-foreground">
                What happens next
              </h3>
              <ol className="m-0 mt-4 flex list-none flex-col gap-3.5 p-0" role="list">
                {[
                  'You send the student’s details and the goal you have in mind.',
                  'I confirm programme availability and a schedule that works for you.',
                  'We agree the academic plan, and the teaching starts.',
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 font-mono text-[10.5px] font-bold text-primary">
                      {index + 1}
                    </span>
                    <p className="m-0 text-[13px] leading-relaxed text-muted-foreground">{step}</p>
                  </li>
                ))}
              </ol>
              <p className="m-0 mt-4 border-t border-border pt-3.5 text-[11.5px] leading-relaxed text-muted-foreground">
                Admission is confirmed after programme availability, location and scheduling are
                checked. Fees and schedules are discussed during that conversation — nothing is
                promised on this page.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            {submitted ? (
              <div className="flex flex-col gap-4">
                <Alert variant="success">
                  <CheckCircle2 aria-hidden="true" />
                  <AlertTitle>Enquiry received</AlertTitle>
                  <AlertDescription>
                    <p className="m-0">
                      Your enquiry has been recorded. I will call you on{' '}
                      <strong className="font-semibold text-foreground">
                        {submitted.values.contactNumber}
                      </strong>{' '}
                      to discuss programme availability and scheduling.
                    </p>
                    <p className="m-0 mt-1.5 font-mono text-[11px] text-muted-foreground">
                      Reference: {submitted.id}
                    </p>
                  </AlertDescription>
                </Alert>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-2.5 text-[13.5px] font-semibold text-success hover:bg-success/15"
                  >
                    <img src="/images/whatsapp.svg" width="16" height="16" alt="" />
                    Send the same details on WhatsApp
                  </a>
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setSubmitted(null);
                      setSubmitError(null);
                    }}
                  >
                    Submit another enquiry
                  </Button>
                </div>
                <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">
                  WhatsApp is optional and opens only when you choose it. By tapping the button
                  above, you consent to opening WhatsApp with the details you submitted.
                </p>
              </div>
            ) : (
              <form className="flex flex-col" onSubmit={handleSubmit} noValidate>
                <div className="mb-5 flex items-center justify-between gap-2">
                  <h3 className="m-0 font-heading text-[15px] font-bold text-foreground">
                    Admission enquiry
                  </h3>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-primary">
                    2026 session
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="enquiry-studentName" className={labelClassName}>
                      Student&apos;s Name
                    </label>
                    <Input
                      id="enquiry-studentName"
                      size="lg"
                      autoComplete="name"
                      placeholder="Full name"
                      value={values.studentName}
                      onChange={(e) => setField('studentName', e.target.value)}
                      ref={(node: HTMLInputElement | null) => {
                        fieldRefs.current.studentName = node;
                      }}
                      {...errorProps('studentName')}
                    />
                    {renderError('studentName')}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="enquiry-contactNumber" className={labelClassName}>
                      Contact Number
                    </label>
                    <Input
                      id="enquiry-contactNumber"
                      size="lg"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={values.contactNumber}
                      onChange={(e) => setField('contactNumber', e.target.value)}
                      ref={(node: HTMLInputElement | null) => {
                        fieldRefs.current.contactNumber = node;
                      }}
                      {...errorProps('contactNumber')}
                    />
                    {renderError('contactNumber')}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="enquiry-studentClass" className={labelClassName}>
                      Student&apos;s Class or Grade
                    </label>
                    <Select
                      items={CLASS_SELECT_ITEMS}
                      value={values.studentClass || null}
                      onValueChange={(next) => setField('studentClass', next ? String(next) : '')}
                    >
                      <SelectTrigger
                        id="enquiry-studentClass"
                        size="lg"
                        ref={(node: HTMLButtonElement | null) => {
                          fieldRefs.current.studentClass = node;
                        }}
                        {...errorProps('studentClass')}
                      >
                        <SelectValue placeholder="Select class" />
                      </SelectTrigger>
                      <SelectPopup>
                        {CLASS_SELECT_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                    {renderError('studentClass')}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="enquiry-subject" className={labelClassName}>
                      Subject of Interest
                    </label>
                    <Select
                      items={SUBJECT_SELECT_ITEMS}
                      value={values.subject || null}
                      onValueChange={(next) => setField('subject', next ? String(next) : '')}
                    >
                      <SelectTrigger
                        id="enquiry-subject"
                        size="lg"
                        ref={(node: HTMLButtonElement | null) => {
                          fieldRefs.current.subject = node;
                        }}
                        {...errorProps('subject')}
                      >
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectPopup>
                        {SUBJECT_SELECT_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                    {renderError('subject')}
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label htmlFor="enquiry-academicGoal" className={labelClassName}>
                      Academic Goal
                    </label>
                    <Select
                      items={GOAL_SELECT_ITEMS}
                      value={values.academicGoal || null}
                      onValueChange={(next) => setField('academicGoal', next ? String(next) : '')}
                    >
                      <SelectTrigger
                        id="enquiry-academicGoal"
                        size="lg"
                        ref={(node: HTMLButtonElement | null) => {
                          fieldRefs.current.academicGoal = node;
                        }}
                        {...errorProps('academicGoal')}
                      >
                        <SelectValue placeholder="What is the student working towards?" />
                      </SelectTrigger>
                      <SelectPopup>
                        {GOAL_SELECT_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                    {renderError('academicGoal')}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDetails((value) => !value)}
                  aria-expanded={showDetails}
                  aria-controls="enquiry-details"
                  className="pressable mt-4 mb-4 inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2 text-[12.5px] font-semibold text-foreground hover:bg-muted"
                >
                  <Plus
                    className={`size-4 text-primary transition-transform duration-[var(--dur-fast)] ease-[var(--ease-smooth)] ${
                      showDetails ? 'rotate-45' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {showDetails
                    ? 'Hide optional details'
                    : 'Add guardian name, format and a note (optional)'}
                </button>

                {showDetails && (
                  <div
                    id="enquiry-details"
                    className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2"
                  >
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="enquiry-guardianName" className={labelClassName}>
                        Parent&apos;s or Guardian&apos;s Name
                      </label>
                      <Input
                        id="enquiry-guardianName"
                        size="lg"
                        autoComplete="off"
                        placeholder="Optional"
                        value={values.guardianName}
                        onChange={(e) => setField('guardianName', e.target.value)}
                        ref={(node: HTMLInputElement | null) => {
                          fieldRefs.current.guardianName = node;
                        }}
                        {...errorProps('guardianName')}
                      />
                      {renderError('guardianName')}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="enquiry-tuitionType" className={labelClassName}>
                        Preferred Tuition Type
                      </label>
                      <Select
                        items={TUITION_SELECT_ITEMS}
                        value={values.tuitionType || null}
                        onValueChange={(next) => setField('tuitionType', next ? String(next) : '')}
                      >
                        <SelectTrigger id="enquiry-tuitionType" size="lg">
                          <SelectValue placeholder="I will advise" />
                        </SelectTrigger>
                        <SelectPopup>
                          {TUITION_SELECT_ITEMS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectPopup>
                      </Select>
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label htmlFor="enquiry-message" className={labelClassName}>
                        Additional Message
                      </label>
                      <Textarea
                        id="enquiry-message"
                        rows={3}
                        maxLength={500}
                        placeholder="Anything else I should know? (optional)"
                        value={values.message}
                        onChange={(e) => setField('message', e.target.value)}
                      />
                      <span className="self-end font-mono text-[10.5px] text-muted-foreground">
                        {values.message.length}/500
                      </span>
                    </div>
                  </div>
                )}

                {submitError && (
                  <Alert variant="error" className="mb-4">
                    <TriangleAlert aria-hidden="true" />
                    <AlertTitle>Enquiry not submitted</AlertTitle>
                    <AlertDescription>{submitError}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  size="lg"
                  loading={submitting}
                  className="mt-1 w-full"
                >
                  {!submitting && <Send aria-hidden="true" />}
                  Submit Admission Enquiry
                </Button>
                <p className="m-0 mt-3 text-center text-[11.5px] leading-relaxed text-muted-foreground">
                  I use these details only to respond to your admission enquiry.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* FAQ — one screen, multiple panels open                              */
/* ------------------------------------------------------------------ */

export const LandingFaq: React.FC = () => {
  const [openItems, setOpenItems] = useState<number[]>([0]);

  const toggle = (index: number) => {
    setOpenItems((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index]
    );
  };

  return (
    <section id="faq" className="bg-muted/40 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[880px] px-5 sm:px-8">
        <SectionHeading
          title="Answers for parents and students"
          description="Everything worth knowing before you send an enquiry. If your question is not here, call me directly."
          align="center"
        />

        <div className="mt-10 flex flex-col gap-2">
          {FAQS.map((item, index) => {
            const open = openItems.includes(index);
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-colors duration-200 hover:border-primary/25"
              >
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  aria-expanded={open}
                  aria-controls={`faq-panel-${index}`}
                  className="pressable flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-heading text-[13.5px] font-semibold leading-snug text-foreground">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-[var(--ease-smooth)] ${
                      open ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {open && (
                  <div
                    id={`faq-panel-${index}`}
                    className="border-t border-border px-5 py-4"
                  >
                    <p className="m-0 text-[13.5px] leading-relaxed text-muted-foreground">
                      {item.a}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-5 sm:flex-row">
          <p className="m-0 text-[13.5px] text-muted-foreground">
            Still have a question? Speak with me directly.
          </p>
          <div className="flex gap-2.5">
            <a
              href={CONTACT.telHref}
              className="pressable inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-[13.5px] font-semibold text-foreground hover:bg-muted"
            >
              <Phone className="size-4" aria-hidden="true" />
              {CONTACT.phoneDisplay}
            </a>
            <a
              href="#admissions"
              className="pressable inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-[13.5px] font-semibold text-primary-foreground hover:bg-[var(--primary-hover)]"
            >
              Enquire
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
