import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Layers,
  MessageSquareCode,
  RefreshCw,
  Shapes,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';

type LabMode = 'deck' | 'bounce' | 'qa';

interface DeckCard {
  id: string;
  eyebrow: string;
  title: string;
  detail: string;
  footer: string;
  href: string;
  theme: 'charcoal' | 'blush' | 'cream' | 'rose';
}

const DECK_CARDS: DeckCard[] = [
  {
    id: 'datalens-card',
    eyebrow: '01 · Data & Analytics',
    title: 'DataLens CSV Dashboard',
    detail:
      'Turns raw spreadsheets into instant statistics, interactive curves and natural-language insights.',
    footer: 'Python · Flask · Pandas',
    href: '#projects',
    theme: 'charcoal',
  },
  {
    id: 'ai-connect-card',
    eyebrow: '02 · Google London AI Campus',
    title: 'AI Connect & Build a Brain',
    detail:
      'Two-year AI mentee, Raspberry Pi & Arduino hardware builds, and Camden Conference 2026 speaker.',
    footer: 'AI · Robotics · Hardware',
    href: '#experience',
    theme: 'blush',
  },
  {
    id: 'focusflow-card',
    eyebrow: '03 · Productivity Build',
    title: 'FocusFlow Revision Studio',
    detail:
      'Adaptive A-level revision timetables, 3D recall flashcards and structured study tracking.',
    footer: 'Flask · SQLite · SQLAlchemy',
    href: '#projects',
    theme: 'cream',
  },
  {
    id: 'studio-card',
    eyebrow: '04 · Creative Studio',
    title: 'Websites, Apps & Dashboards',
    detail:
      'Independent student-led development studio partnering on thoughtful, human-centred digital tools.',
    footer: 'Design · Code · Purpose',
    href: '#studio',
    theme: 'rose',
  },
];

interface QAItem {
  id: string;
  prompt: string;
  answer: string;
  tag: string;
}

const QA_ITEMS: QAItem[] = [
  {
    id: 'build',
    prompt: 'What are you building?',
    answer:
      'Building personal projects for my GitHub—from Python data tools and Flask web apps to small AI experiments—alongside studying for my A-levels.',
    tag: 'Current focus',
  },
  {
    id: 'subjects',
    prompt: 'Why CS + Maths + Physics?',
    answer:
      'Physics models how real systems behave, Maths sharpens pattern reasoning, and Computer Science turns both into software people can use.',
    tag: 'Sixth-form mix',
  },
  {
    id: 'hackathon',
    prompt: 'Hackathon highlight?',
    answer:
      'Building ConnectWell at GSK for youth wellbeing data insights and evaluating Gemini & NotebookLM at Google UK Youth AI Literacy.',
    tag: 'Team builds',
  },
  {
    id: 'studio',
    prompt: 'Open to collaborate?',
    answer:
      'Always excited to talk about degree apprenticeships, student engineering projects, community websites and practical AI tools.',
    tag: 'Let us build',
  },
];

interface DisciplineInfo {
  id: string;
  label: string;
  note: string;
}

const DISCIPLINES: DisciplineInfo[] = [
  {
    id: 'ai',
    label: 'AI & ML',
    note: 'Exploring Gemini, NotebookLM, and model evaluation with human oversight.',
  },
  {
    id: 'data',
    label: 'Data Science',
    note: 'Turning messy CSV datasets into clear visual statistics with Pandas & NumPy.',
  },
  {
    id: 'software',
    label: 'Software Eng',
    note: 'Building full-stack Flask, SQLite & modern JavaScript web applications.',
  },
  {
    id: 'robotics',
    label: 'Robotics',
    note: 'Connecting code and hardware through Raspberry Pi, Arduino & A-level Physics.',
  },
];

interface BallToken {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  label: string;
  bg: string;
  fg: string;
  border?: string;
}

const TOKEN_PALETTE: Array<{ label: string; bg: string; fg: string; border?: string }> = [
  { label: 'AI', bg: '#C83762', fg: '#FFFFFF' },
  { label: 'PY', bg: '#18181B', fg: '#F4A6BC' },
  { label: 'ML', bg: '#FADCE4', fg: '#18181B', border: '#DFB9C5' },
  { label: 'CS', bg: '#FFFFFF', fg: '#18181B', border: '#D8CECA' },
  { label: 'JS', bg: '#F4A6BC', fg: '#18181B' },
  { label: 'PI', bg: '#27272A', fg: '#FFFFFF' },
];

export function InteractiveHeroCanvas() {
  const [mode, setMode] = useState<LabMode>('deck');
  const [deckOrder, setDeckOrder] = useState<DeckCard[]>(DECK_CARDS);
  const [activeQaId, setActiveQaId] = useState<string>(QA_ITEMS[0].id);
  const [activeDiscipline, setActiveDiscipline] = useState<string>('ai');
  const [shakeTrigger, setShakeTrigger] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const ballsRef = useRef<BallToken[]>([]);

  const selectedDiscipline =
    DISCIPLINES.find((d) => d.id === activeDiscipline) ?? DISCIPLINES[0];
  const selectedQa = QA_ITEMS.find((q) => q.id === activeQaId) ?? QA_ITEMS[0];

  const cycleDeck = () => {
    setDeckOrder((prev) => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  const handleCardDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (Math.abs(info.offset.x) > 55 || Math.abs(info.velocity.x) > 320) {
      cycleDeck();
    }
  };

  // Trigger playful upward toss in Gravity Toy
  useEffect(() => {
    if (shakeTrigger === 0) return;
    for (const ball of ballsRef.current) {
      ball.vy = -(7 + Math.random() * 5);
      ball.vx = (Math.random() - 0.5) * 9;
    }
  }, [shakeTrigger]);

  // 2D Physics Gravity Toy loop
  useEffect(() => {
    if (mode !== 'bounce') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || 420;
      height = rect.height || 236;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    ballsRef.current = Array.from({ length: 10 }, (_, i) => {
      const style = TOKEN_PALETTE[i % TOKEN_PALETTE.length];
      const radius = i % 3 === 0 ? 22 : 18;
      return {
        x: 34 + ((i * 59) % Math.max(width - 68, 120)),
        y: 28 + (i % 3) * 32,
        vx: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 4) * 0.45),
        vy: -1 - (i % 3) * 0.8,
        r: radius,
        ...style,
      };
    });

    const stepPhysics = () => {
      const balls = ballsRef.current;
      const gravity = 0.28;
      const restitution = 0.78;
      const friction = 0.992;

      for (const b of balls) {
        if (!prefersReducedMotion) {
          b.vy += gravity;
          b.vx *= friction;
          b.x += b.vx;
          b.y += b.vy;
        }

        // Cursor gentle repulsion / flick
        if (pointerRef.current.active) {
          const dx = b.x - pointerRef.current.x;
          const dy = b.y - pointerRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < b.r + 36 && dist > 0.5) {
            const force = (b.r + 36 - dist) * 0.09;
            b.vx += (dx / dist) * force;
            b.vy += (dy / dist) * force - 0.35;
          }
        }

        // Wall & floor collisions
        if (b.x - b.r < 6) {
          b.x = 6 + b.r;
          b.vx = Math.abs(b.vx) * restitution;
        } else if (b.x + b.r > width - 6) {
          b.x = width - 6 - b.r;
          b.vx = -Math.abs(b.vx) * restitution;
        }

        if (b.y + b.r > height - 6) {
          b.y = height - 6 - b.r;
          b.vy = -Math.abs(b.vy) * restitution;
          if (Math.abs(b.vy) < 0.7) b.vy = 0;
        } else if (b.y - b.r < 6) {
          b.y = 6 + b.r;
          b.vy = Math.abs(b.vy) * restitution;
        }
      }

      // Simple ball-to-ball elastic separation
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i];
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r + 2;
          if (dist < minDist && dist > 0.01) {
            const overlap = (minDist - dist) * 0.5;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const dot = dvx * nx + dvy * ny;
            if (dot > 0) {
              a.vx -= dot * nx * 0.65;
              a.vy -= dot * ny * 0.65;
              b.vx += dot * nx * 0.65;
              b.vy += dot * ny * 0.65;
            }
          }
        }
      }

      // Render stage
      ctx.clearRect(0, 0, width, height);
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#FDF1F5');
      grad.addColorStop(0.5, '#FAF5F0');
      grad.addColorStop(1, '#F5E7EC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle dotted grid inside physics toybox
      ctx.fillStyle = 'rgba(200, 55, 98, 0.14)';
      for (let gx = 18; gx < width; gx += 22) {
        for (let gy = 18; gy < height; gy += 22) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      // Draw bouncy tokens
      for (const b of balls) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.bg;
        ctx.fill();
        if (b.border) {
          ctx.strokeStyle = b.border;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.fillStyle = b.fg;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, b.x, b.y + 0.5);
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(stepPhysics);
      }
    };

    stepPhysics();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [mode]);

  const cardStyles = (theme: DeckCard['theme']) => {
    switch (theme) {
      case 'charcoal':
        return {
          wrap: 'border-[#27272A] bg-[#18181B] text-white',
          eyebrow: 'text-[#F4A6BC]',
          body: 'text-[#D4D4D8]',
          footer: 'border-[#2C2C32] text-[#A1A1AA]',
          link: 'text-[#F4A6BC] hover:text-white',
        };
      case 'blush':
        return {
          wrap: 'border-[#E6B8C7] bg-[#FADCE4] text-[#18181B]',
          eyebrow: 'text-[#9F244A]',
          body: 'text-[#3F3F46]',
          footer: 'border-[#E6B8C7] text-[#52525B]',
          link: 'text-[#9F244A] hover:text-[#18181B]',
        };
      case 'rose':
        return {
          wrap: 'border-[#B82C55] bg-[#C83762] text-white',
          eyebrow: 'text-[#FDE6EE]',
          body: 'text-[#FFF1F5]',
          footer: 'border-white/20 text-[#FDE6EE]',
          link: 'text-white hover:text-[#FADCE4]',
        };
      case 'cream':
      default:
        return {
          wrap: 'border-[#E4D8D2] bg-[#FAF3ED] text-[#18181B]',
          eyebrow: 'text-[#C83762]',
          body: 'text-[#52525B]',
          footer: 'border-[#E6DCD6] text-[#71717A]',
          link: 'text-[#C83762] hover:text-[#18181B]',
        };
    }
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-[#DFC7CE] bg-white/95 p-5 shadow-[0_24px_60px_-26px_rgba(200,55,98,0.28)] backdrop-blur-md">
      {/* Top interactive bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EAE6] pb-3.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] whitespace-nowrap">
          <Sparkles className="h-3.5 w-3.5 text-[#C83762]" aria-hidden="true" />
          Interactive Deck
        </span>

        <div
          role="tablist"
          aria-label="Hero interactive mode"
          className="inline-flex items-center gap-1 rounded-xl bg-[#F5EEEC] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'deck'}
            onClick={() => setMode('deck')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'deck'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <Layers className="h-3 w-3 text-[#C83762]" aria-hidden="true" />
            Cards
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bounce'}
            onClick={() => setMode('bounce')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'bounce'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <Shapes className="h-3 w-3 text-[#C83762]" aria-hidden="true" />
            Toybox
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'qa'}
            onClick={() => setMode('qa')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'qa'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <MessageSquareCode className="h-3 w-3 text-[#C83762]" aria-hidden="true" />
            Q&amp;A
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative my-4 min-h-[15.5rem]">
        {mode === 'deck' && (
          <div className="relative flex min-h-[15.5rem] flex-col justify-between">
            <div className="relative h-48 w-full select-none">
              <AnimatePresence initial={false} mode="popLayout">
                {deckOrder
                  .slice(0, 3)
                  .reverse()
                  .map((card, reversedIdx, visibleArr) => {
                    const stackIdx = visibleArr.length - 1 - reversedIdx;
                    const isFront = stackIdx === 0;
                    const theme = cardStyles(card.theme);

                    return (
                      <motion.div
                        key={card.id}
                        style={{
                          zIndex: visibleArr.length - stackIdx,
                          originX: 0.5,
                          originY: 0.8,
                        }}
                        initial={{
                          scale: 0.92,
                          y: 18,
                          opacity: 0,
                        }}
                        animate={{
                          scale: 1 - stackIdx * 0.045,
                          y: stackIdx * 10,
                          rotate: stackIdx === 1 ? 1.8 : stackIdx === 2 ? -1.8 : 0,
                          opacity: 1 - stackIdx * 0.14,
                        }}
                        exit={{
                          x: 160,
                          opacity: 0,
                          rotate: 8,
                          scale: 0.94,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 280,
                          damping: 24,
                        }}
                        drag={isFront ? 'x' : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.45}
                        onDragEnd={isFront ? handleCardDragEnd : undefined}
                        whileDrag={{ scale: 1.02, rotate: -2 }}
                        onClick={isFront ? cycleDeck : undefined}
                        className={`absolute inset-x-0 top-0 flex min-h-[11rem] flex-col justify-between rounded-2xl border p-4 shadow-sm ${theme.wrap} ${
                          isFront ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className={`font-mono text-[11px] font-semibold ${theme.eyebrow}`}>
                              {card.eyebrow}
                            </span>
                            {isFront && (
                              <span className={`text-[10px] font-medium ${theme.eyebrow}`}>
                                Drag or click
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight">
                            {card.title}
                          </h3>
                          <p className={`mt-1.5 text-xs leading-relaxed ${theme.body}`}>
                            {card.detail}
                          </p>
                        </div>

                        <div
                          className={`flex items-center justify-between gap-2 border-t pt-2.5 text-[11px] ${theme.footer}`}
                        >
                          <span>{card.footer}</span>
                          <a
                            href={card.href}
                            onClick={(e) => e.stopPropagation()}
                            className={`inline-flex items-center gap-1 font-semibold transition-colors ${theme.link}`}
                          >
                            Explore
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </motion.div>
                    );
                  })}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                Card {DECK_CARDS.findIndex((c) => c.id === deckOrder[0].id) + 1}/{DECK_CARDS.length}
              </span>
              <button
                type="button"
                onClick={cycleDeck}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC7CE] bg-[#FDF2F5] px-3 py-1.5 text-xs font-semibold text-[#C83762] transition-colors hover:bg-[#FADCE4]"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Next card
              </button>
            </div>
          </div>
        )}

        {mode === 'bounce' && (
          <div className="relative h-60 w-full overflow-hidden rounded-2xl border border-[#DFC7CE]">
            <canvas
              ref={canvasRef}
              data-testid="hero-canvas"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                pointerRef.current = {
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                  active: true,
                };
              }}
              onMouseLeave={() => {
                pointerRef.current.active = false;
              }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const style =
                  TOKEN_PALETTE[ballsRef.current.length % TOKEN_PALETTE.length];
                const nextBall: BallToken = {
                  x,
                  y,
                  vx: (Math.random() - 0.5) * 6,
                  vy: -4 - Math.random() * 3,
                  r: 17 + (ballsRef.current.length % 3) * 3,
                  ...style,
                };
                if (ballsRef.current.length >= 22) {
                  ballsRef.current = [...ballsRef.current.slice(1), nextBall];
                } else {
                  ballsRef.current.push(nextBall);
                }
              }}
              className="block h-full w-full cursor-pointer"
            />
            <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
              <span className="rounded-lg bg-white/85 px-2.5 py-1 text-[10px] font-medium text-[#52525B] backdrop-blur-xs">
                Click to drop tokens · Cursor pushes
              </span>
              <button
                type="button"
                onClick={() => setShakeTrigger((prev) => prev + 1)}
                className="pointer-events-auto rounded-lg bg-[#18181B] px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-[#C83762]"
              >
                Toss up
              </button>
            </div>
          </div>
        )}

        {mode === 'qa' && (
          <div className="flex min-h-[15rem] flex-col justify-between gap-3 rounded-2xl border border-[#27272A] bg-[#18181B] p-4 text-white">
            <div className="flex flex-wrap gap-1.5">
              {QA_ITEMS.map((item) => {
                const isSelected = item.id === activeQaId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveQaId(item.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#C83762] text-white'
                        : 'bg-[#27272A] text-[#D4D4D8] hover:bg-[#323238] hover:text-white'
                    }`}
                  >
                    {item.prompt}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedQa.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="rounded-xl border border-[#2C2C32] bg-[#212025] p-3.5"
              >
                <p className="font-mono text-[10px] font-semibold text-[#F4A6BC]">
                  {selectedQa.tag}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#F4F4F5]">
                  {selectedQa.answer}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Interactive Discipline Switcher */}
      <div>
        <div
          role="group"
          aria-label="Explore core disciplines"
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          {DISCIPLINES.map((item) => {
            const isActive = item.id === activeDiscipline;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveDiscipline(item.id)}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#FAF5F2] text-[#52525B] hover:bg-[#FDF2F5] hover:text-[#18181B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={selectedDiscipline.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-3 min-h-[2.25rem] text-xs leading-relaxed text-[#52525B]"
          >
            {selectedDiscipline.note}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
