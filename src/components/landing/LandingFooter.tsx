import React from 'react';
import { MapPin, MessageCircle, Phone, User } from 'lucide-react';
import { Card, Typography } from 'antd';
import { BRAND, CONTACT, FAQS } from '../../lib/instituteContent';

const { Text, Title } = Typography;

const QUICK_LINKS = [
  { href: '#classes', label: 'Our Classes' },
  { href: '#educator', label: 'Meet Your Educator' },
  { href: '#facilities', label: 'Tuition Facilities' },
  { href: '#achievements', label: 'Student Achievements' },
  { href: '#materials', label: 'Study Materials' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#faq', label: 'FAQ' },
  { href: '#portal-access', label: 'Student Portal' },
];

export const LandingFooter: React.FC = () => (
  <footer id="contact" className="scroll-mt-24 bg-[#071A36] text-white">
    <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-8 lg:py-16">
      <div className="grid gap-8 md:grid-cols-[1.3fr_0.9fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img src={BRAND.logoSrc} alt={`${BRAND.name} logo`} referrerPolicy="no-referrer" className="size-10 rounded-lg bg-white object-contain p-0.5" />
            <div className="leading-tight">
              <Title level={5} className="!m-0 font-heading text-base font-bold">{BRAND.name}</Title>
              <Text type="secondary" className="!mt-0 !block !text-[11px] !uppercase !tracking-[0.16em] !text-white/55">{BRAND.tagline}</Text>
            </div>
          </div>
          <Text className="max-w-sm !text-[13px] !leading-relaxed !text-white/60">Expert academic mentorship from an IIT Gandhinagar postgraduate — home, individual and group tuition with comprehensive study materials and regular evaluations.</Text>
          <Text type="secondary" className="!text-[11.5px] !leading-relaxed !text-white/40">Historical student achievements are shown for transparency and do not guarantee future examination outcomes.</Text>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-col gap-3">
          <Text type="secondary" className="!m-0 !text-[11px] !font-semibold !uppercase !tracking-[0.14em] !text-white/45">Explore</Text>
          <div className="grid grid-cols-2 gap-x-5 gap-y-2">
            {QUICK_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-[13px] text-white/70 transition-colors hover:text-white">{link.label}</a>
            ))}
          </div>
        </nav>

        <Card className="bg-transparent border-border/20 shadow-none" style={{ background: 'transparent' }}>
          <div className="flex flex-col gap-4 p-5">
            <div className="flex items-center gap-2">
              <User className="size-4 text-primary" aria-hidden="true" />
              <Text type="secondary" className="!m-0 !text-[11px] !font-semibold !uppercase !tracking-[0.14em] !text-white/45">Founder</Text>
            </div>
            <Text className="!text-base !font-semibold !text-white">{BRAND.founderName}</Text>
            <div className="flex items-center gap-2 text-sm text-white/60"><MapPin className="size-4" aria-hidden="true" />{BRAND.location}</div>

            <div className="pt-3 border-t border-white/10 mt-2">
              <Text type="secondary" className="!m-0 !text-[11px] !font-semibold !uppercase !tracking-[0.14em] !text-white/45">Contact</Text>
              <div className="mt-3 flex flex-col gap-3">
                <a href={CONTACT.telHref} className="inline-flex items-center gap-2 text-base font-semibold text-white transition-colors hover:text-primary"><Phone className="size-4" aria-hidden="true" />{CONTACT.phoneDisplay}</a>
                <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10"><MessageCircle className="size-4 text-emerald-400" aria-hidden="true" />Chat on WhatsApp</a>
                <a href="#admissions" className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Enquire About Admissions</a>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[11.5px] text-white/45 sm:flex-row sm:items-center">
        <span>© 2026 {BRAND.legalName}. All rights reserved.</span>
        <span>Concept-first teaching · Regular evaluation · Comprehensive resources</span>
      </div>
    </div>
  </footer>
);