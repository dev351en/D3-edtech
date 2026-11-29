import React from 'react';
import { MapPin, MessageCircle, Phone, User } from 'lucide-react';
import { Card, Typography } from 'antd';
import { BRAND, CONTACT } from '../../lib/instituteContent';

const { Text } = Typography;

const QUICK_LINKS = [
  { href: '#classes', label: 'Our Classes' },
  { href: '#educator', label: 'Meet Your Educator' },
  { href: '#how-we-teach', label: 'How I Teach' },
  { href: '#results', label: 'Student Results' },
  { href: '#what-you-get', label: 'What You Get' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#faq', label: 'FAQ' },
  { href: '#portal-access', label: 'Student Portal' },
];

export const LandingFooter: React.FC = () => (
  <footer id="contact" className="scroll-mt-24 bg-[var(--brand-deep)] text-white">
    <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-8 lg:py-16">
      <div className="grid gap-8 md:grid-cols-[1.3fr_0.9fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND.logoSrc}
              alt={`${BRAND.name} logo`}
              width={40}
              height={40}
              referrerPolicy="no-referrer"
              className="size-10 rounded-lg bg-white object-contain p-0.5"
            />
            <div className="leading-tight">
              <h3 className="m-0 font-heading text-base font-bold text-white">{BRAND.name}</h3>
              <Text type="secondary" className="!mt-0 !block !text-[11px] !uppercase !tracking-[0.16em] !text-white/65">
                {BRAND.tagline}
              </Text>
            </div>
          </div>
          <Text className="max-w-sm !text-[13px] !leading-relaxed !text-white/60">
            I teach Chemistry, Physics and Maths to school and competitive students in Gandhinagar —
            at home, one-on-one, or around a table with a few others. Every class includes the
            resources I prepare and a test after each chapter.
          </Text>
          <Text type="secondary" className="!text-[11.5px] !leading-relaxed !text-white/65">
            Historical student achievements are shown for transparency and do not guarantee future
            examination outcomes.
          </Text>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-col gap-3">
          <Text type="secondary" className="!m-0 !text-[11px] !font-semibold !uppercase !tracking-[0.14em] !text-white/65">
            Explore
          </Text>
          <div className="grid grid-cols-2 gap-x-5">
            {QUICK_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center text-[13px] text-white/70 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>

        <Card className="border-border/20 bg-transparent shadow-none" style={{ background: 'transparent' }}>
          <div className="flex flex-col gap-4 p-5">
            <div className="flex items-center gap-2">
              <User className="size-4 text-primary" aria-hidden="true" />
              <Text type="secondary" className="!m-0 !text-[11px] !font-semibold !uppercase !tracking-[0.14em] !text-white/65">
                Founder
              </Text>
            </div>
            <Text className="!text-base !font-semibold !text-white">{BRAND.founderName}</Text>
            <div className="flex items-center gap-2 text-sm text-white/60">
              <MapPin className="size-4" aria-hidden="true" />
              {BRAND.location}
            </div>

            <div className="mt-2 border-t border-white/10 pt-3">
              <Text type="secondary" className="!m-0 !text-[11px] !font-semibold !uppercase !tracking-[0.14em] !text-white/65">
                Contact
              </Text>
              <div className="mt-3 flex flex-col gap-3">
                <a
                  href={CONTACT.telHref}
                  className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-white transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:text-primary"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  {CONTACT.phoneDisplay}
                </a>
                <a
                  href={CONTACT.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/85 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-white/10"
                >
                  <MessageCircle className="size-4 text-[var(--brand-whatsapp)]" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
                <a
                  href="#admissions"
                  className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  Enquire About Admissions
                </a>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[11.5px] text-white/65 sm:flex-row sm:items-center">
        <span>© 2026 {BRAND.legalName}. All rights reserved.</span>
        <span>Concept-first teaching · Regular evaluation · Resources included</span>
      </div>
    </div>
  </footer>
);
