import { useState, type MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  STUDIO_PROCESS,
  STUDIO_PROOF,
  STUDIO_SERVICES,
  type StudioService,
} from '../data/portfolioData';
import { Magnetic } from './Magnetic';
import { SectionReveal } from './SectionReveal';

function SpotlightServiceCard({
  service,
  index,
}: {
  service: StudioService;
  index: number;
}) {
  const [cursor, setCursor] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setCursor({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursor((prev) => ({ ...prev, active: false }))}
      className={`relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#2C2C32] bg-[#1F1E23] p-6 transition-colors duration-200 hover:border-[#F4A6BC]/45 ${
        service.spanWide ? 'md:col-span-3' : 'md:col-span-2'
      }`}
    >
      {/* Interactive cursor-following blush spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: cursor.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${cursor.x}px ${cursor.y}px, rgba(244, 166, 188, 0.14), transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-xs font-medium text-[#F4A6BC] tabular-nums">
            {service.number}.
          </span>
          <span className="text-[11px] text-[#A1A1AA]">Service offering</span>
        </div>

        <h3 className="mt-3 font-display text-xl font-semibold text-white">
          {service.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
          {service.description}
        </p>
      </div>

      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#2E2E35] pt-4">
        <p className="text-xs text-[#A1A1AA]">
          {service.deliverables.join(' · ')}
        </p>
        <a
          href="#contact"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4A6BC] whitespace-nowrap shrink-0 transition-colors hover:text-white"
        >
          Enquire
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </motion.article>
  );
}

export function StudioSection() {
  return (
    <section
      id="studio"
      className="border-b border-[#27272A] bg-[#161518] py-20 text-[#FCFBF9] md:py-24"
    >
      <SectionReveal className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-semibold tracking-wide text-[#F4A6BC]">
              The Studio · Independent Practice
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              What I can{' '}
              <span className="font-editorial italic font-semibold text-[#F4A6BC]">
                build
              </span>{' '}
              with you.
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#D4D4D8]">
              I enjoy bringing ideas to life through technology. Whether it&apos;s a
              website, an interactive application or a data-driven tool, I love exploring
              how thoughtful development can turn an idea into something useful.
            </p>
          </motion.div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              Independent student-led studio — open to community projects, small
              business websites and collaborative digital builds.
            </p>
            <Magnetic className="mt-4 inline-flex">
              <a
                href="#contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C83762] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#AD2951] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4A6BC]"
              >
                Discuss a project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Magnetic>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-6">
          {STUDIO_SERVICES.map((service, idx) => (
            <SpotlightServiceCard
              key={service.id}
              service={service}
              index={idx}
            />
          ))}
        </div>

        {/* How a Studio Project Works */}
        <div className="mt-16 border-t border-[#27272A] pt-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#F4A6BC]">
                How It Works
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">
                From initial idea to shipped product.
              </h3>
            </div>
            <p className="text-xs text-[#A1A1AA]">
              Typical turnaround: 1–3 weeks alongside sixth-form schedule
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STUDIO_PROCESS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-[#2C2C32] bg-[#1C1B20] p-6"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#F4A6BC] tabular-nums">
                    {step.number}.
                  </span>
                  <span className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
                    {step.timeframe}
                  </span>
                </div>
                <h4 className="mt-3 font-display text-lg font-semibold text-white">
                  {step.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Delivery Track Record */}
        <div className="mt-12 border-t border-[#27272A] pt-10">
          <p className="text-xs font-semibold tracking-wide text-[#F4A6BC]">
            Delivery Track Record
          </p>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STUDIO_PROOF.map((proof) => (
              <div
                key={proof.id}
                className="rounded-2xl border border-[#2A2930] bg-[#1A191E] p-5"
              >
                <p className="text-xs font-medium text-[#F4A6BC]">{proof.label}</p>
                <h4 className="mt-1 font-display text-base font-semibold text-white">
                  {proof.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#B4B4BD]">
                  {proof.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
