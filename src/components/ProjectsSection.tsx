import { useEffect, useState } from 'react';
import { ArrowUpRight, ExternalLink, Github, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolioData';
import { SITE_CONFIG } from '../data/siteConfig';
import { filterProjects } from '../utils/portfolioLogic';
import { Magnetic } from './Magnetic';
import { ProjectMockup } from './ProjectMockups';
import { SectionReveal } from './SectionReveal';
import { TiltCard } from './TiltCard';

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Data & AI',
  'Web Apps',
];

interface GitHubRepoItem {
  id: number;
  name: string;
  description: string;
  htmlUrl: string;
  language: string | null;
  stargazersCount: number;
  updatedAt: string;
}

const STATIC_REPOS: GitHubRepoItem[] = [
  {
    id: 1,
    name: 'DataLens',
    description: 'An interactive CSV analytics dashboard built with Python, Flask, Pandas, and JavaScript.',
    htmlUrl: 'https://github.com/enesa2009/DataLens',
    language: 'Python',
    stargazersCount: 3,
    updatedAt: '2026-11-29',
  },
  {
    id: 2,
    name: 'FocusFlow',
    description: 'Student revision and productivity platform with task tracking and study schedules.',
    htmlUrl: `${SITE_CONFIG.githubUrl}?tab=repositories`,
    language: 'Python',
    stargazersCount: 2,
    updatedAt: '2026-11-20',
  },
  {
    id: 3,
    name: 'AgriSmart-AI',
    description: 'AI-driven sustainable agriculture concept and web telemetry showcase.',
    htmlUrl: `${SITE_CONFIG.githubUrl}?tab=repositories`,
    language: 'JavaScript',
    stargazersCount: 2,
    updatedAt: '2026-11-15',
  },
];

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleProjects = filterProjects(PROJECTS, activeCategory);
  const featuredProjects = visibleProjects.filter((p) => p.featured);
  const secondaryProjects = visibleProjects.filter((p) => !p.featured);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const renderCard = (project: ProjectItem, index: number) => (
    <motion.article
      key={project.id}
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <TiltCard
        maxTilt={2.8}
        glowColor="rgba(244, 166, 188, 0.18)"
        className="flex h-full flex-col justify-between rounded-3xl border border-[#EAE1DD] bg-white p-6 transition-shadow duration-200 hover:border-[#DFB9C5] hover:shadow-[0_20px_44px_-22px_rgba(200,55,98,0.24)]"
      >
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#71717A]">
              <span>
                {project.category} ·{' '}
                <span className="text-[#52525B]">{project.status}</span>
              </span>
            </div>

            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#18181B]">
              {project.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#52525B]">
              {project.subtitle}
            </p>

            <div className="mt-5">
              <ProjectMockup type={project.mockupType} />
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#52525B]">
              {project.description}
            </p>

            <ul className="mt-4 space-y-1.5 text-xs text-[#52525B]">
              {project.features.slice(0, 4).map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C83762]"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-[#F1ECE9] pt-4">
            <p className="text-xs leading-relaxed text-[#71717A]">
              {project.technologies.join(' · ')}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C83762] whitespace-nowrap shrink-0 transition-colors hover:text-[#AD2951] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762]"
              >
                Case study &amp; details
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:text-[#C83762]"
                >
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  View on GitHub
                </a>
              ) : (
                <span className="text-xs text-[#71717A]">
                  {project.id === 'focusflow'
                    ? 'Full-stack Flask & SQLite'
                    : project.id === 'agrismart-ai'
                      ? 'AI telemetry build'
                      : 'Responsive web build'}
                </span>
              )}
            </div>
          </div>
        </div>
      </TiltCard>
    </motion.article>
  );

  return (
    <section id="projects" className="border-b border-[#EAE1DD] bg-[#FAF6F2] py-20 md:py-24">
      <SectionReveal className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wide text-[#C83762]">
              Selected Projects
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl [text-wrap:balance]">
              Interactive software,{' '}
              <span className="font-editorial italic font-semibold text-[#C83762]">
                data tools
              </span>{' '}
              and web builds.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#EFE7E3] p-1 self-start"
          >
            {PROJECT_CATEGORIES.map((category) => (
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
                    layoutId="project-filter-pill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            ))}
          </div>
        </div>

        {featuredProjects.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {featuredProjects.map((project, idx) => renderCard(project, idx))}
          </div>
        )}

        {secondaryProjects.length > 0 && (
          <div
            className={`mt-6 grid grid-cols-1 gap-6 ${
              secondaryProjects.length >= 3
                ? 'md:grid-cols-2 lg:grid-cols-3'
                : 'md:grid-cols-2'
            }`}
          >
            {secondaryProjects.map((project, idx) => renderCard(project, idx))}
          </div>
        )}

        {/* GitHub Repositories Feed (Static, No API Key Required) */}
        <div className="mt-16 border-t border-[#E6DCD7] pt-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#C83762]">
                GitHub Repositories
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#18181B]">
                Active repositories on{' '}
                <span className="font-mono text-xl font-semibold text-[#C83762]">
                  @enesa2009
                </span>
              </h3>
            </div>
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#D8CECA] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:border-[#C83762] hover:text-[#C83762]"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View all on GitHub</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {STATIC_REPOS.map((repo) => (
              <a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-[#EAE1DD] bg-white p-5 transition-colors hover:border-[#C83762]/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-display text-base font-bold text-[#18181B] group-hover:text-[#C83762]">
                      {repo.name}
                    </h4>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#71717A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C83762]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#52525B]">
                    {repo.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F1ECE9] pt-3 text-[11px] text-[#71717A]">
                  <span>
                    {repo.language} · Updated {repo.updatedAt}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Star className="h-3 w-3 text-[#C83762]" aria-hidden="true" />
                    {repo.stargazersCount}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </SectionReveal>

      {/* Animated Project Detail & Case Study Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/60 p-4 backdrop-blur-xs"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EAE1DD] bg-white p-6 shadow-2xl sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#71717A]">
                    {selectedProject.category} · {selectedProject.status}
                  </p>
                  <h3
                    id="project-modal-title"
                    className="mt-1 font-display text-2xl font-bold text-[#18181B]"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-[#52525B]">
                    {selectedProject.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label={`Close ${selectedProject.title} details`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EAE1DD] bg-[#FCFBF9] text-[#18181B] transition-colors hover:bg-[#FDF2F5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5">
                <ProjectMockup type={selectedProject.mockupType} />
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#52525B]">
                {selectedProject.description}
              </p>

              {/* Case Study Breakdown: Challenge -> Approach -> Learning */}
              <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE1DD] bg-[#FCFBF9] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#C83762]">
                    01. Challenge
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                    {selectedProject.caseStudy.challenge}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#C83762]">
                    02. What I Built
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                    {selectedProject.caseStudy.approach}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#C83762]">
                    03. Key Learning
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                    {selectedProject.caseStudy.learning}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <h4 className="text-xs font-semibold tracking-wide text-[#18181B]">
                  Key Features
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-[#52525B]">
                  {selectedProject.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C83762]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-[#EAE1DD] pt-4">
                <p className="text-xs font-medium text-[#71717A]">
                  Technologies: {selectedProject.technologies.join(' · ')}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {selectedProject.githubUrl && (
                      <Magnetic>
                        <a
                          href={selectedProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-[#C83762] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#AD2951]"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          Open Repository
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </Magnetic>
                    )}
                    <a
                      href="#contact"
                      onClick={() => setSelectedProject(null)}
                      className="inline-flex items-center rounded-xl border border-[#D8CECA] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#C83762] hover:text-[#C83762]"
                    >
                      Ask about this build
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="rounded-xl border border-[#EAE1DD] px-4 py-2 text-xs font-medium text-[#52525B] transition-colors hover:text-[#18181B]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
