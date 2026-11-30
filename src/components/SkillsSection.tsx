import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SKILL_GROUPS } from '../data/portfolioData';
import { SectionReveal } from './SectionReveal';

const SKILL_CONTEXT: Record<string, string> = {
  Python: 'Used to power DataLens analytics, FocusFlow back-end logic, and AI prototypes.',
  Java: 'Practised for object-oriented programming principles and algorithmic problem-solving.',
  JavaScript: 'Used for interactive dashboards, Study Room timers, and dynamic front-end UI.',
  HTML: 'Semantic markup foundation across DataLens, FocusFlow, and Venue Valet.',
  CSS: 'Responsive layouts, custom styling, and accessible visual hierarchy.',
  Flask: 'Python web framework powering DataLens and FocusFlow routing and APIs.',
  Pandas: 'Used in DataLens for CSV ingestion, cleaning, and statistical summaries.',
  NumPy: 'Numerical array calculations and dataset statistics inside DataLens.',
  SQLite: 'Lightweight relational storage for FocusFlow tasks, notes, and schedules.',
  SQLAlchemy: 'Structured ORM models for student data in FocusFlow.',
  GitHub: 'Version control across school hardware projects, DataLens, and team builds.',
  'VS Code': 'Primary development editor for Python, web builds, and debugging.',
  'Raspberry Pi & Arduino': 'Physical computing and electronics in the Build a Brain programme.',
  'Artificial Intelligence': 'Explored via Google AI Connect, Gemini, and UK Youth AI Literacy.',
  'Machine Learning': 'Core area of study alongside A-level Maths and upcoming model builds.',
  'Data Science': 'Applied in DataLens and GSK ConnectWell youth wellbeing analysis.',
  'Computer Vision': 'Planned focus area for upcoming Python and hardware prototypes.',
  Robotics: 'Bridging Physics, AI Connect sessions, and embedded Raspberry Pi control.',
};

export function SkillsSection() {
  const [selectedSkill, setSelectedSkill] = useState<string>('Python');

  return (
    <section id="skills" className="border-b border-[#EAE1DD] bg-[#F7F1EC]/70 py-20 md:py-24">
      <SectionReveal className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wide text-[#C83762]">
              Technical Toolkit
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl [text-wrap:balance]">
              Languages, tools and areas I am{' '}
              <span className="font-editorial italic font-semibold text-[#C83762]">
                building in.
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
              Click any skill below to see where I apply it across coursework, hackathons
              and personal builds.
            </p>
          </div>

          <div className="rounded-2xl border border-[#27272A] bg-[#18181B] px-5 py-4 text-white shadow-[0_18px_38px_-22px_rgba(24,24,27,0.55)] lg:max-w-md">
            <p className="font-mono text-[11px] font-semibold text-[#F4A6BC]">
              Selected · {selectedSkill}
            </p>
            <AnimatePresence mode="wait">
              <motion.p
                key={selectedSkill}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="mt-1.5 text-xs leading-relaxed text-[#E4E4E7]"
              >
                {SKILL_CONTEXT[selectedSkill] ??
                  'Part of my growing computer science and engineering toolkit.'}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SKILL_GROUPS.map((group, index) => {
            const surfaceClass =
              index === 1
                ? 'border-[#E6C5D0] bg-gradient-to-b from-[#FDF2F5] to-white'
                : index === 2
                  ? 'border-[#DFD5CE] bg-[#FCFBF9]'
                  : 'border-[#EAE1DD] bg-white';

            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`flex flex-col justify-between rounded-3xl border p-6 shadow-[0_10px_28px_-24px_rgba(24,24,27,0.2)] ${surfaceClass}`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 border-b border-[#EAE1DD] pb-4">
                    <h3 className="font-display text-lg font-semibold text-[#18181B]">
                      {group.title}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#C83762] tabular-nums">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#71717A]">
                    {group.caption}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-2">
                    {group.items.map((item) => {
                      const isSelected = selectedSkill === item;
                      return (
                        <motion.button
                          key={item}
                          type="button"
                          whileHover={{ x: 4, scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedSkill(item)}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                            isSelected
                              ? 'border-[#18181B] bg-[#18181B] text-white'
                              : 'border-[#EAE1DD] bg-white/85 text-[#18181B] hover:border-[#C83762]/60 hover:bg-[#FDF2F5]'
                          }`}
                        >
                          <span>{item}</span>
                          <span
                            className={`text-[11px] font-medium ${
                              isSelected ? 'text-[#F4A6BC]' : 'text-[#A1A1AA]'
                            }`}
                          >
                            {isSelected ? 'Viewing' : 'Inspect'}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </SectionReveal>
    </section>
  );
}
