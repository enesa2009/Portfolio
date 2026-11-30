import { Award, FileText, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import { CREDENTIALS, EDUCATION_ITEMS } from '../data/portfolioData';
import { SITE_CONFIG } from '../data/siteConfig';
import { Magnetic } from './Magnetic';
import { SectionReveal } from './SectionReveal';
import { TiltCard } from './TiltCard';

const PILLARS = [
  {
    number: '01',
    title: 'Analytical Foundations',
    body: 'Studying Computer Science, Mathematics and Physics at A-level gives me both algorithmic thinking and mathematical rigour for modelling real systems.',
  },
  {
    number: '02',
    title: 'Learning by Building',
    body: 'I enjoy moving beyond theory into working code — turning datasets into visual dashboards, structuring Flask back ends and prototyping hardware with Raspberry Pi and Arduino.',
  },
  {
    number: '03',
    title: 'Technology With Real Impact',
    body: 'From youth wellbeing concepts to educational AI tools and student study workflows, I am motivated by technology that solves tangible everyday problems.',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="border-b border-[#EAE1DD] bg-white py-20 md:py-24">
      <SectionReveal className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold tracking-wide text-[#C83762]">
              About Enesa
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl [text-wrap:balance]">
              Where logic,{' '}
              <span className="font-editorial italic font-semibold text-[#C83762]">
                curiosity
              </span>{' '}
              and practical craft meet.
            </h2>

            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#52525B]">
              <p>
                I&apos;m a sixth-form student in London studying A-level Computer Science,
                Mathematics and Physics at The UCL Academy. What draws me to these subjects
                together is how they complement one another — physics teaches how systems
                behave, mathematics gives precision to patterns, and computer science lets
                me build things people can actually use.
              </p>
              <p>
                My core interests span artificial intelligence, machine learning, software
                engineering, robotics and data science. Outside lessons, I enjoy testing new
                ideas through hackathons, mentoring programmes and independent builds, and
                helping other students get curious about engineering through the AI &amp;
                Engineering Society I lead.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#EAE1DD] pt-6">
              <Magnetic>
                <a
                  href={SITE_CONFIG.cvPdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#D8CECA] bg-[#FCFBF9] px-4 py-2 text-xs font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:border-[#C83762] hover:bg-[#FDF2F5]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#C83762]" aria-hidden="true" />
                  View CV (PDF)
                </a>
              </Magnetic>
              <span className="text-xs text-[#71717A]">
                Predicted AAB · 10 GCSEs (Avg. Grade 7)
              </span>
            </div>
          </motion.div>

          <div className="space-y-4 lg:col-span-7">
            {PILLARS.map((pillar, index) => {
              const isBlush = index === 1;
              const isCharcoal = index === 2;

              return (
                <motion.div
                  key={pillar.number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <TiltCard
                    maxTilt={3.5}
                    glowColor={
                      isCharcoal
                        ? 'rgba(244, 166, 188, 0.18)'
                        : 'rgba(200, 55, 98, 0.12)'
                    }
                    className={`group rounded-2xl border p-6 transition-shadow duration-200 sm:p-7 ${
                      isCharcoal
                        ? 'border-[#27272A] bg-[#18181B] text-white hover:shadow-[0_18px_36px_-20px_rgba(24,24,27,0.55)]'
                        : isBlush
                          ? 'border-[#E6C5D0] bg-gradient-to-br from-[#FDF2F5] to-[#FADCE4]/45 text-[#18181B] hover:border-[#C83762]/50 hover:shadow-[0_14px_30px_-20px_rgba(200,55,98,0.28)]'
                          : 'border-[#EAE1DD] bg-[#FCFBF9] text-[#18181B] hover:border-[#DFB9C5] hover:shadow-[0_14px_30px_-20px_rgba(200,55,98,0.22)]'
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isCharcoal ? 'text-[#F4A6BC]' : 'text-[#C83762]'
                        }`}
                      >
                        {pillar.number}.
                      </span>
                      <div>
                        <h3
                          className={`font-display text-lg font-semibold transition-colors ${
                            isCharcoal
                              ? 'text-white group-hover:text-[#F4A6BC]'
                              : 'text-[#18181B] group-hover:text-[#C83762]'
                          }`}
                        >
                          {pillar.title}
                        </h3>
                        <p
                          className={`mt-2 text-sm leading-relaxed ${
                            isCharcoal ? 'text-[#D4D4D8]' : 'text-[#52525B]'
                          }`}
                        >
                          {pillar.body}
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Education, Academic Predictions & Awards */}
        <div className="mt-16 border-t border-[#EAE1DD] pt-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Education Track */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#C83762]">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Education &amp; Academic Track</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#18181B]">
                Academic foundations in{' '}
                <span className="font-editorial italic font-semibold text-[#C83762]">
                  STEM &amp; AI.
                </span>
              </h3>

              <div className="mt-6 space-y-4">
                {EDUCATION_ITEMS.map((edu, index) => (
                  <motion.article
                    key={edu.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.42,
                      delay: index * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-5 transition-colors hover:border-[#DFB9C5]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-[#18181B]">
                        {edu.institution}
                      </h4>
                      <span className="font-mono text-xs text-[#71717A] tabular-nums">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#18181B]">
                      {edu.qualification}{' '}
                      <span className="text-[#D4C9C5]" aria-hidden="true">
                        ·
                      </span>{' '}
                      <span className="font-semibold text-[#C83762] tabular-nums">
                        {edu.highlight}
                      </span>
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#52525B]">
                      {edu.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C83762]"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.article>
                ))}
              </div>
            </div>

            {/* Awards, Speaking & Credentials */}
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#C83762]">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Awards, Speaking &amp; Credentials</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#18181B]">
                Recognition &amp;{' '}
                <span className="font-editorial italic font-semibold text-[#C83762]">
                  communication.
                </span>
              </h3>

              <div className="mt-6 divide-y divide-[#EAE1DD] rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9]">
                {CREDENTIALS.map((item) => (
                  <div key={item.id} className="p-5">
                    <p className="text-xs font-medium text-[#C83762]">
                      {item.issuer}
                    </p>
                    <h4 className="mt-1 font-display text-base font-semibold text-[#18181B]">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
