import { Github, Linkedin } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { SectionReveal } from './SectionReveal';

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Studio', href: '#studio' },
  { label: 'Contact', href: '#contact' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white py-12">
      <SectionReveal className="mx-auto max-w-6xl px-6" yOffset={24}>
        <div className="flex flex-col justify-between gap-8 border-b border-[#EAE3E0] pb-8 md:flex-row md:items-center">
          <div>
            <a
              href="#home"
              className="font-display text-lg font-bold tracking-tight text-[#18181B]"
            >
              {SITE_CONFIG.brandName}
            </a>
            <p className="mt-1.5 text-xs text-[#52525B]">
              Student developer &amp; independent digital studio · {SITE_CONFIG.location}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#52525B]"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-[#18181B]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enesa GitHub profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE3E0] text-[#52525B] transition-colors hover:border-[#C83762] hover:text-[#18181B]"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={SITE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enesa LinkedIn profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE3E0] text-[#52525B] transition-colors hover:border-[#C83762] hover:text-[#18181B]"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-[#71717A] sm:flex-row sm:items-center">
          <p>
            © {currentYear} {SITE_CONFIG.fullName}. All rights reserved.
          </p>
          <p>Designed &amp; built with purpose — curious code, thoughtful craft.</p>
        </div>
      </SectionReveal>
    </footer>
  );
}
