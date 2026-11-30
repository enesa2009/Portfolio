import { useState } from 'react';
import { Check, Copy, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { Magnetic } from './Magnetic';
import { SectionReveal } from './SectionReveal';

export function ContactSection() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section id="contact" className="border-b border-[#EAE1DD] bg-[#FCFBF9] py-20 md:py-24">
      <SectionReveal className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left column: Contact invitation & availability */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#C83762]">
              Get in Touch
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl [text-wrap:balance]">
              Let&apos;s connect or collaborate on a build.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#52525B]">
              Whether you&apos;re a university admissions tutor, a recruiter exploring
              degree apprenticeship and early-career talent, or someone with an idea for
              a website or data tool, I&apos;d love to hear from you.
            </p>

            {/* Currently Open To */}
            <div className="mt-8 rounded-2xl border border-[#EAE1DD] bg-white p-6">
              <p className="text-xs font-semibold tracking-wide text-[#C83762]">
                Currently Open To
              </p>
              <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#52525B]">
                <li className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C83762]"
                  />
                  <span>
                    <strong className="font-semibold text-[#18181B]">
                      2027 Degree Apprenticeships
                    </strong>{' '}
                    · Software Engineering, Data Science &amp; AI
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C83762]"
                  />
                  <span>
                    <strong className="font-semibold text-[#18181B]">
                      Industry Insights &amp; Hackathons
                    </strong>{' '}
                    · STEM programmes, speaking &amp; team builds
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C83762]"
                  />
                  <span>
                    <strong className="font-semibold text-[#18181B]">
                      Select Studio Projects
                    </strong>{' '}
                    · Responsive websites &amp; custom data dashboards
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href={SITE_CONFIG.cvPdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8CECA] bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:border-[#C83762] hover:bg-[#FDF2F5]"
                >
                  <FileText className="h-4 w-4 text-[#C83762]" aria-hidden="true" />
                  View CV (PDF)
                </a>
              </Magnetic>
            </div>
          </div>

          {/* Right column: Direct contact channels */}
          <div className="space-y-3 lg:col-span-6 lg:pt-2">
            {/* Email card */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAE3E0] bg-white p-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF3F5] text-[#C83762]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#71717A]">Direct Email</p>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="block truncate text-sm font-semibold text-[#18181B] hover:text-[#C83762]"
                  >
                    {SITE_CONFIG.email}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EAE3E0] bg-[#FCFBF9] px-3 text-xs font-medium text-[#52525B] shrink-0 transition-colors hover:border-[#C83762] hover:text-[#18181B]"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#C83762]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* GitHub */}
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAE3E0] bg-white p-5 transition-colors hover:border-[#D9A7B6]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF3F5] text-[#C83762]">
                  <Github className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#71717A]">GitHub</p>
                  <p className="truncate text-sm font-semibold text-[#18181B]">
                    {SITE_CONFIG.githubHandle}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#C83762] shrink-0">
                Visit
              </span>
            </a>

            {/* LinkedIn */}
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAE3E0] bg-white p-5 transition-colors hover:border-[#D9A7B6]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF3F5] text-[#C83762]">
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#71717A]">LinkedIn</p>
                  <p className="truncate text-sm font-semibold text-[#18181B]">
                    {SITE_CONFIG.linkedinHandle}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#C83762] shrink-0">
                Visit
              </span>
            </a>

            <p className="pt-1 text-xs text-[#71717A]">
              Based in {SITE_CONFIG.location} · Typically replies within 1–2 days.
            </p>
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
