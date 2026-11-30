import { useState } from 'react';
import { motion } from 'motion/react';
import {
  EXPERIENCES,
  type ExperienceCategory,
} from '../data/portfolioData';
import { filterExperiences } from '../utils/portfolioLogic';
import { SectionReveal } from './SectionReveal';

const EXPERIENCE_CATEGORIES: ExperienceCategory[] = [
  'All',
  'Programmes',
  'Hackathons',
  'Leadership',
];

export function ExperienceSection() {
  const [activeCategory, setActiveCategory] = useState<ExperienceCategory>('All');
  const visibleExperiences = filterExperiences(EXPERIENCES, activeCategory);

  return (
    <section id="experience" className="border-b border-[#EAE1DD] bg-white py-20 md:py-24">
      <SectionReveal className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wide text-[#C83762]">
              Experience &amp; Leadership
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl [text-wrap:balance]">
              Programmes,{' '}
              <span className="font-editorial italic font-semibold text-[#C83762]">
                hackathons
              </span>{' '}
              and student leadership.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter experience by type"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#EFE7E3] p-1 self-start"
          >
            {EXPERIENCE_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeCategory === category
                    ? 'text-[#18181B]'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {activeCategory === category && (
                  <motion.span
                    layoutId="experience-filter-pill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-12 space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-[1.5px] before:bg-gradient-to-b before:from-[#C83762] before:via-[#E5B8C6] before:to-[#EAE1DD] sm:before:left-[19px]">
          {visibleExperiences.map((item, idx) => (
            <motion.article
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.42, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ x: 4 }}
              className="group relative pl-11 sm:pl-14"
            >
              {/* Timeline milestone marker */}
              <span
                aria-hidden="true"
                className="absolute top-6 left-0 flex h-8 w-8 items-center justify-center rounded-full border border-[#DFB9C5] bg-white font-mono text-[11px] font-semibold text-[#C83762] tabular-nums transition-colors duration-200 group-hover:border-[#C83762] group-hover:bg-[#C83762] group-hover:text-white sm:h-10 sm:w-10"
              >
                {item.number}
              </span>

              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-5 transition-all duration-200 group-hover:border-[#DFB9C5] group-hover:bg-[#FDF4F7] group-hover:shadow-[0_14px_30px_-22px_rgba(200,55,98,0.28)] md:grid-cols-12 md:gap-8 md:p-6">
                <div className="md:col-span-4">
                  <h3 className="font-display text-lg font-semibold text-[#18181B] transition-colors group-hover:text-[#C83762]">
                    {item.organisation}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#52525B]">
                    {item.role}
                  </p>
                  <p className="mt-1.5 text-xs text-[#71717A]">
                    {item.category} · {item.format}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <p className="text-sm leading-relaxed text-[#52525B]">
                    {item.summary}
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-[#52525B] sm:grid-cols-2">
                    {item.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C83762]"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
