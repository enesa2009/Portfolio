import { type PointerEvent, useRef } from 'react';
import { ArrowRight, Github, MapPin } from 'lucide-react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { SITE_CONFIG } from '../data/siteConfig';
import { computeParallaxOffset } from '../utils/portfolioLogic';
import { HeroParticles, type HeroPointerState } from './HeroParticles';
import { InteractiveHeroCanvas } from './InteractiveHeroCanvas';
import { Magnetic } from './Magnetic';

const MARQUEE_ITEMS = [
  'Software Engineering',
  'Artificial Intelligence',
  'DataLens Analytics',
  'FocusFlow Study App',
  'Computer Science · Maths · Physics',
  'Google AI Connect Mentee',
  'London Creative Studio',
];

export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const heroPointerRef = useRef<HeroPointerState>({ x: 0, y: 0, active: false });
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bloomY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const bloomReverseY = useTransform(scrollYProgress, [0, 1], [0, -50]);

  // Normalized [-1, 1] pointer tracking for mouse-responsive SVG parallax
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 110, damping: 22, mass: 0.55 });
  const smoothY = useSpring(pointerY, { stiffness: 110, damping: 22, mass: 0.55 });

  // Multi-depth parallax layers for abstract tech SVGs
  const circuitX = useTransform(smoothX, [-1, 1], [-22, 22]);
  const circuitY = useTransform(smoothY, [-1, 1], [-16, 16]);
  const reticleX = useTransform(smoothX, [-1, 1], [28, -28]);
  const reticleY = useTransform(smoothY, [-1, 1], [20, -20]);
  const waveX = useTransform(smoothX, [-1, 1], [-14, 14]);
  const waveY = useTransform(smoothY, [-1, 1], [14, -14]);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || e.pointerType === 'touch') return;
    const node = heroRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    heroPointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
    const offset = computeParallaxOffset(e.clientX, e.clientY, rect, 1, 1);
    pointerX.set(offset.x);
    pointerY.set(offset.y);
  };

  const handlePointerLeave = () => {
    heroPointerRef.current.active = false;
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      ref={heroRef}
      id="home"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border-b border-[#EAE1DD] bg-[#FCFBF9]"
    >
      {/* Subtle architectural dot-grid, mouse-reactive background particles & drifting blush ambient blooms */}
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-0 opacity-70"
      />
      <HeroParticles pointerRef={heroPointerRef} />
      <motion.div
        aria-hidden="true"
        style={{ y: bloomY }}
        className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#FADCE4]/75 blur-3xl animate-blob"
      />
      <motion.div
        aria-hidden="true"
        style={{ y: bloomReverseY, animationDelay: '-4s' }}
        className="pointer-events-none absolute top-12 -right-24 h-[26rem] w-[26rem] rounded-full bg-[#F7C8D7]/45 blur-3xl animate-blob"
      />

      {/* Mouse-responsive parallax abstract tech-themed SVG layers */}
      <motion.div
        aria-hidden="true"
        data-hero-parallax="circuit"
        style={shouldReduceMotion ? undefined : { x: circuitX, y: circuitY }}
        className="pointer-events-none absolute -top-4 -left-10 hidden h-64 w-80 opacity-65 sm:block lg:left-2 lg:top-4"
      >
        <svg viewBox="0 0 320 240" fill="none" className="h-full w-full">
          <path
            d="M24 54 H116 L142 80 H218"
            stroke="#DFB9C5"
            strokeWidth="1.5"
            strokeDasharray="6 6"
            className="animate-dash-flow"
          />
          <path
            d="M44 128 H96 L122 102 H188"
            stroke="#C83762"
            strokeOpacity="0.35"
            strokeWidth="1.4"
          />
          <path
            d="M168 30 V66 L196 94 H272"
            stroke="#18181B"
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
          <circle cx="24" cy="54" r="4" fill="#FCFBF9" stroke="#C83762" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="218" cy="80" r="4.5" fill="#FADCE4" stroke="#C83762" strokeOpacity="0.7" strokeWidth="1.5" />
          <circle cx="188" cy="102" r="3.5" fill="#18181B" fillOpacity="0.35" />
          <circle cx="272" cy="94" r="3" fill="#C83762" fillOpacity="0.5" />
          {/* Crisp code bracket primitive */}
          <path
            d="M72 174 L58 188 L72 202 M104 174 L118 188 L104 202 M92 170 L84 206"
            stroke="#C83762"
            strokeOpacity="0.32"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      <motion.div
        aria-hidden="true"
        data-hero-parallax="reticle"
        style={shouldReduceMotion ? undefined : { x: reticleX, y: reticleY }}
        className="pointer-events-none absolute -top-10 -right-12 h-80 w-80 opacity-60 lg:right-4 lg:top-0 lg:h-[23rem] lg:w-[23rem]"
      >
        <svg viewBox="0 0 360 360" fill="none" className="h-full w-full">
          <circle
            cx="190"
            cy="170"
            r="128"
            stroke="#DFB9C5"
            strokeWidth="1.2"
            strokeDasharray="5 7"
          />
          <circle
            cx="190"
            cy="170"
            r="88"
            stroke="#C83762"
            strokeOpacity="0.28"
            strokeWidth="1.4"
          />
          <circle
            cx="190"
            cy="170"
            r="46"
            stroke="#18181B"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          {/* Crosshair ticks */}
          <path
            d="M190 26 V52 M190 288 V314 M46 170 H72 M308 170 H334"
            stroke="#C83762"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Orbital nodes */}
          <circle cx="278" cy="170" r="5" fill="#FADCE4" stroke="#C83762" strokeWidth="1.6" />
          <circle cx="128" cy="108" r="4" fill="#18181B" fillOpacity="0.45" />
          <rect
            x="246"
            y="72"
            width="10"
            height="10"
            rx="2"
            transform="rotate(24 246 72)"
            stroke="#C83762"
            strokeOpacity="0.55"
            strokeWidth="1.4"
          />
        </svg>
      </motion.div>

      <motion.div
        aria-hidden="true"
        data-hero-parallax="wave"
        style={shouldReduceMotion ? undefined : { x: waveX, y: waveY }}
        className="pointer-events-none absolute bottom-16 left-1/3 hidden h-32 w-72 opacity-55 md:block"
      >
        <svg viewBox="0 0 280 120" fill="none" className="h-full w-full">
          <path
            d="M10 72 C48 24, 92 108, 134 58 C176 8, 218 96, 266 44"
            stroke="#C83762"
            strokeOpacity="0.34"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M10 86 C56 46, 98 112, 146 70 C190 32, 224 98, 266 62"
            stroke="#DFB9C5"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
          <circle cx="134" cy="58" r="4" fill="#C83762" fillOpacity="0.55" />
          <path
            d="M210 20 H220 M215 15 V25 M44 26 H52 M48 22 V30"
            stroke="#18181B"
            strokeOpacity="0.24"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      <div className="relative mx-auto max-w-6xl px-6 pt-14 pb-14 md:pt-20 md:pb-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left column: Typographic statement & actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#52525B]">
                <span className="inline-flex items-center gap-1.5 text-[#18181B]">
                  <MapPin className="h-3.5 w-3.5 text-[#C83762]" aria-hidden="true" />
                  {SITE_CONFIG.location}
                </span>
                <span aria-hidden="true" className="text-[#D4C9C5]">·</span>
                <span>Student Developer &amp; Creative Studio</span>
              </p>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#18181B] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06] [text-wrap:balance]">
                Hi, I&apos;m Enesa.
                <span className="mt-1.5 block font-bold text-[#18181B]">
                  I build technology{' '}
                  <span className="relative inline-block font-editorial italic font-semibold text-[#C83762]">
                    with purpose.
                    <motion.svg
                      aria-hidden="true"
                      viewBox="0 0 220 14"
                      fill="none"
                      className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full"
                    >
                      <motion.path
                        d="M3 10.5C58 3.5 148 2.5 217 8.5"
                        stroke="#C83762"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.78 }}
                        transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </motion.svg>
                  </span>
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#52525B] sm:text-[17px]">
                I&apos;m a student developer interested in software engineering, artificial
                intelligence and data-driven solutions. I enjoy turning complex ideas into
                practical applications and exploring how technology can make a meaningful
                difference.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Magnetic>
                <a
                  href="#projects"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C83762] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_10px_24px_-10px_rgba(200,55,98,0.6)] transition-colors duration-150 hover:bg-[#AD2951] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762]"
                >
                  Explore my work
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Magnetic>

              <Magnetic>
                <a
                  href="#contact"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D8CECA] bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#18181B] whitespace-nowrap shrink-0 backdrop-blur-xs transition-colors duration-150 hover:border-[#C83762] hover:bg-[#FDF2F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762]"
                >
                  Let&apos;s collaborate
                </a>
              </Magnetic>

              <motion.a
                whileHover={{ y: -1 }}
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 px-3 py-2 text-sm font-medium text-[#52525B] whitespace-nowrap shrink-0 transition-colors hover:text-[#C83762] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762]"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>GitHub</span>
              </motion.a>
            </div>
          </motion.div>

          {/* Right column: Interactive Physics & Code Canvas */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <InteractiveHeroCanvas />
          </motion.div>
        </div>

        {/* Full-width highlight strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 gap-4 border-t border-[#EAE1DD] pt-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <p className="text-xs font-medium text-[#71717A]">A-Level Studies</p>
            <p className="mt-1 text-sm font-semibold text-[#18181B]">
              Computer Science, Maths &amp; Physics
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#71717A]">Enrichment</p>
            <p className="mt-1 text-sm font-semibold text-[#18181B]">
              Google AI Connect Mentee
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#71717A]">Leadership</p>
            <p className="mt-1 text-sm font-semibold text-[#18181B]">
              Head Student &amp; Society President
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#71717A]">Independent Studio</p>
            <p className="mt-1 text-sm font-semibold text-[#18181B]">
              Websites, Apps &amp; Data Tools
            </p>
          </div>
        </motion.div>
      </div>

      {/* Animated editorial marquee divider */}
      <div
        aria-hidden="true"
        className="marquee-wrapper overflow-hidden border-t border-[#EAE1DD] bg-[#18181B] py-3.5 text-xs font-medium text-[#FAF6F2]"
      >
        <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="flex items-center gap-8">
              <span
                className={
                  idx % 2 === 1
                    ? 'font-editorial italic text-sm text-[#F4A6BC]'
                    : 'tracking-wide'
                }
              >
                {item}
              </span>
              <span className="text-[#C83762]">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
