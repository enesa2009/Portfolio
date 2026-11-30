import { useRef, type PointerEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { computeMagneticOffset } from '../utils/portfolioLogic';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
  disabled?: boolean;
}

export function Magnetic({
  children,
  className = 'inline-flex',
  strength = 0.34,
  maxOffset = 10,
  disabled = false,
}: MagneticProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.45 });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || prefersReducedMotion || event.pointerType === 'touch') {
      return;
    }
    const element = containerRef.current;
    if (!element) return;

    const { x, y } = computeMagneticOffset(
      event.clientX,
      event.clientY,
      element.getBoundingClientRect(),
      strength,
      maxOffset,
    );
    rawX.set(x);
    rawY.set(y);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      <motion.div
        data-magnetic="true"
        style={{ x: springX, y: springY }}
        whileHover={disabled ? undefined : { scale: 1.02 }}
        whileTap={disabled ? undefined : { scale: 0.98 }}
        transition={{ duration: 0.15 }}
        className="inline-flex"
      >
        {children}
      </motion.div>
    </div>
  );
}
