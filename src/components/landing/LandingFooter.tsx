import React from 'react';
import { MapPin, MessageCircle, Phone, User } from 'lucide-react';
import { BRAND, CONTACT } from '../../lib/instituteContent';

const QUICK_LINKS = [
  { href: '#classes', label: 'Our Classes' },
  { href: '#educator', label: 'Meet Your Educator' },
  { href: '#results', label: 'Student Results' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#faq', label: 'FAQ' },
  { href: '#portal-access', label: 'Student Portal' },
];

export const LandingFooter: React.FC = () => (
  <footer id="contact" className="bg-[var(--brand-deep)] text-white">
    <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)_minmax(0,1fr)] md:gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND.logoSrc}
              alt={`${BRAND.name} logo`}
              width={40}
              height={40}
              referrerPolicy="no-referrer"
              className="size-10 rounded-xl bg-white object-contain p-0.5"
            />
            <div className="leading-tight">
              <h3 className="m-0 font-heading text-[15px] font-bold text-white">{BRAND.name}</h3>
              <p className="m-0 mt-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/60">
                {BRAND.tagline}
              </p>
            </div>
          </div>

          <p className="m-0 max-w-[38ch] text-[13px] leading-relaxed text-white/60">
            I teach Chemistry, Physics and Maths to school and competitive students in Gandhinagar —
            at home, one-on-one, or around a table with a few others. Every class includes the
            resources I prepare and a test after each chapter.
          </p>

          <p className="m-0 max-w-[38ch] text-[11.5px] leading-relaxed text-white/45">
            Historical student achievements are shown for transparency and do not guarantee future
            examination outcomes.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-col gap-3">
          <h3 className="m-0 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/55">
            Explore
          </h3>
          <ul className="m-0 grid list-none grid-cols-2 gap-x-5 p-0">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex min-h-10 items-center text-[13px] text-white/70 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-white/[0.04] p-5">
          <div className="flex items-center gap-2">
            <User className="size-3.5 text-white/60" aria-hidden="true" />
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/55">
              Founder
            </span>
          </div>

          <div>
            <p className="m-0 text-[15px] font-semibold text-white">{BRAND.founderName}</p>
            <p className="m-0 mt-1 inline-flex items-center gap-1.5 text-[12.5px] text-white/55">
              <MapPin className="size-3.5" aria-hidden="true" />
              {BRAND.location}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4">
            <a
              href={CONTACT.telHref}
              className="pressable inline-flex min-h-10 items-center gap-2 text-[15px] font-semibold text-white hover:text-white/80"
            >
              <Phone className="size-4" aria-hidden="true" />
              {CONTACT.phoneDisplay}
            </a>
            <p className="m-0 mt-0.5 text-[11px] leading-relaxed text-white/45">
              Available for calls: Mon–Sat, 9 AM – 5 PM
            </p>
            <a
              href={CONTACT.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="pressable inline-flex min-h-10 w-fit items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-[13px] font-semibold text-white/85 hover:bg-white/10"
            >
              <MessageCircle className="size-4 text-[var(--brand-whatsapp)]" aria-hidden="true" />
              Chat on WhatsApp
            </a>
            <a
              href="#admissions"
              className="pressable inline-flex min-h-10 w-fit items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-[13px] font-semibold text-[var(--brand-deep)] hover:bg-white/90"
            >
              Enquire about admissions
            </a>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-[11.5px] text-white/50 sm:flex-row sm:items-center">
        <span>© 2026 {BRAND.legalName}. All rights reserved.</span>
        <span>Concept-first teaching · Regular evaluation · Resources included</span>
      </div>
    </div>
  </footer>
);
