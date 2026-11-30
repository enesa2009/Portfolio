import { type RefObject, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { computeRepulsionForce } from '../utils/portfolioLogic';

export interface HeroPointerState {
  x: number;
  y: number;
  active: boolean;
}

interface HeroParticlesProps {
  pointerRef: RefObject<HeroPointerState>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  color: string;
  alpha: number;
}

const PARTICLE_COLORS = [
  '200, 55, 98', // rose accent
  '244, 166, 188', // soft blush
  '223, 185, 197', // muted rose quartz
  '24, 24, 27', // editorial charcoal
];

export function HeroParticles({ pointerRef }: HeroParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let particles: Particle[] = [];

    const seedParticles = (w: number, h: number) => {
      const targetCount = Math.min(48, Math.max(22, Math.round((w * h) / 22000)));
      particles = Array.from({ length: targetCount }, (_, i) => {
        const angle = ((i * 137.5) % 360) * (Math.PI / 180);
        const speed = 0.16 + (i % 4) * 0.06;
        const baseVx = Math.cos(angle) * speed;
        const baseVy = Math.sin(angle) * speed;
        return {
          x: ((i * 97 + 41) % Math.max(w, 120)),
          y: ((i * 73 + 29) % Math.max(h, 120)),
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          radius: i % 5 === 0 ? 2.6 : i % 2 === 0 ? 1.9 : 1.4,
          color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
          alpha: i % 4 === 3 ? 0.18 : 0.42,
        };
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 360);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles(width, height);
    };

    resize();

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const pointer = pointerRef.current;
      const linkDist = 115;
      const cursorRadius = 150;

      // Update positions & mouse interaction
      if (!shouldReduceMotion) {
        for (const p of particles) {
          if (pointer?.active) {
            const { fx, fy, proximity } = computeRepulsionForce(
              p.x,
              p.y,
              pointer.x,
              pointer.y,
              cursorRadius,
              0.42,
            );
            if (proximity > 0) {
              // Subtle radial push + gentle orbital swirl
              p.vx += fx - fy * 0.18;
              p.vy += fy + fx * 0.18;
            }
          }

          // Ease smoothly back toward calm ambient drift velocity
          p.vx += (p.baseVx - p.vx) * 0.035;
          p.vy += (p.baseVy - p.vy) * 0.035;

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -12) p.x = width + 12;
          else if (p.x > width + 12) p.x = -12;

          if (p.y < -12) p.y = height + 12;
          else if (p.y > height + 12) p.y = -12;
        }
      }

      // Draw subtle constellation connections between nearby particles
      ctx.lineWidth = 0.9;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const opacity = (1 - dist / linkDist) * 0.14;
            ctx.strokeStyle = `rgba(200, 55, 98, ${opacity.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw interactive links toward active pointer & highlight nearby particles
      for (const p of particles) {
        let boost = 0;
        if (pointer?.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursorRadius) {
            boost = 1 - dist / cursorRadius;
            ctx.strokeStyle = `rgba(200, 55, 98, ${(boost * 0.28).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        const dotAlpha = Math.min(0.85, p.alpha + boost * 0.36);
        const dotRadius = p.radius + boost * 1.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${dotAlpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = () => {
      if (isVisible) {
        drawFrame();
      }
      if (!shouldReduceMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize);
    tick();

    return () => {
      window.removeEventListener('resize', resize);
      observer.disconnect();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [pointerRef, shouldReduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-particles-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
