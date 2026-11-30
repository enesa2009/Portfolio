import { useState } from 'react';
import { Box, Cpu, Gamepad2, Sparkles } from 'lucide-react';
import type { RoverFinish } from '../three/roverModel';
import { Magnetic } from './Magnetic';
import { SectionReveal } from './SectionReveal';
import { ThreeMiniPreview } from './ThreeMiniPreview';

interface Lab3DSectionProps {
  paused: boolean;
  onOpenLab: () => void;
  onOpenGame: () => void;
}

const FINISH_OPTIONS: Array<{
  id: RoverFinish;
  label: string;
  swatchClass: string;
}> = [
  { id: 'rose', label: 'Anodized Rose', swatchClass: 'bg-[#C83762]' },
  { id: 'titanium', label: 'Brushed Titanium', swatchClass: 'bg-[#D9D6D3]' },
  { id: 'obsidian', label: 'Obsidian Carbon', swatchClass: 'bg-[#242329]' },
];

export function Lab3DSection({
  paused,
  onOpenLab,
  onOpenGame,
}: Lab3DSectionProps) {
  const [previewFinish, setPreviewFinish] = useState<RoverFinish>('rose');

  return (
    <section
      id="lab-3d"
      className="border-b border-[#EAE1DD] bg-white py-20 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <SectionReveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Column: Narrative, Finish Selector & Actions */}
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C83762]">
                Interactive Three.js Lab &amp; Arcade
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#18181B] sm:text-4xl [text-wrap:balance]">
                Build a Brain,{' '}
                <span className="font-editorial italic font-semibold text-[#C83762]">
                  now in real-time 3D.
                </span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#52525B]">
                Inspired by my autonomous robotics coursework, inspect the 11-part
                procedural Raspberry Pi rover in a full-viewport 3D hardware lab —
                explode its chassis layers, switch anodized finishes, or jump into{' '}
                <strong className="font-semibold text-[#18181B]">
                  Rover Dash 3D
                </strong>
                .
              </p>

              {/* Live Finish Selector */}
              <div className="mt-6">
                <p className="text-xs font-semibold text-[#71717A]">
                  Chassis Finish Preview
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  {FINISH_OPTIONS.map((option) => {
                    const active = previewFinish === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPreviewFinish(option.id)}
                        aria-pressed={active}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762] ${
                          active
                            ? 'border-[#C83762] bg-white text-[#18181B] shadow-xs'
                            : 'border-[#E2D9D5] bg-white/70 text-[#52525B] hover:border-[#C83762]/50 hover:text-[#18181B]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 rounded-full border border-black/15 ${option.swatchClass}`}
                        />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Launch Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Magnetic>
                  <button
                    type="button"
                    onClick={onOpenGame}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C83762] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_10px_24px_-10px_rgba(200,55,98,0.65)] transition-colors hover:bg-[#AD2951] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762]"
                  >
                    <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                    <span>Play Rover Dash 3D</span>
                  </button>
                </Magnetic>

                <Magnetic>
                  <button
                    type="button"
                    onClick={onOpenLab}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8CECA] bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:border-[#C83762] hover:bg-[#FDF2F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83762]"
                  >
                    <Box className="h-4 w-4 text-[#C83762]" aria-hidden="true" />
                    <span>Explore 3D Lab</span>
                  </button>
                </Magnetic>
              </div>

              {/* Technical Specs Strip */}
              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#E6DCD7] pt-5 sm:grid-cols-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                    <Cpu className="h-3.5 w-3.5 text-[#C83762]" aria-hidden="true" />
                    <span>Exploded Rig</span>
                  </div>
                  <p className="mt-1 text-xs text-[#71717A]">
                    Chassis, PCB, optics &amp; wheels
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                    <Sparkles className="h-3.5 w-3.5 text-[#C83762]" aria-hidden="true" />
                    <span>Studio PBR</span>
                  </div>
                  <p className="mt-1 text-xs text-[#71717A]">
                    ACES Filmic &amp; RoomEnv
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                    <Gamepad2 className="h-3.5 w-3.5 text-[#C83762]" aria-hidden="true" />
                    <span>3-Sector Run</span>
                  </div>
                  <p className="mt-1 text-xs text-[#71717A]">
                    Web Audio synth &amp; combos
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive 3D Viewport */}
            <div className="lg:col-span-7">
              <ThreeMiniPreview
                finish={previewFinish}
                paused={paused}
                onOpenLab={onOpenLab}
                onOpenGame={onOpenGame}
              />
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
