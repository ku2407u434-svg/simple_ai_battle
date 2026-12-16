import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface MinimalistHeroProps {
  tagline?: string;
  mainText?: string;
  actions?: React.ReactNode;
  imageSrc: string;
  imageAlt: string;
  overlayText: {
    part1: string;
    part2: string;
  };
  className?: string;
}

export const MinimalistHero = ({
  tagline,
  mainText,
  actions,
  imageSrc,
  imageAlt,
  overlayText,
  className,
}: MinimalistHeroProps) => {
  const reduced = useReducedMotion();

  return (
    <div
      className={cn(
        'relative grid w-full grid-cols-1 items-center gap-6 px-5 py-8 md:grid-cols-3 md:px-10 md:py-10 overflow-hidden',
        className
      )}
    >
      {/* Left Text & Floating Pill Actions */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="z-20 order-2 md:order-1 text-center md:text-left flex flex-col gap-3"
      >
        {tagline && (
          <p className="text-lg font-bold tracking-tight" style={{ color: 'var(--color-red)', margin: 0 }}>
            {tagline}
          </p>
        )}
        {mainText && (
          <p className="mx-auto max-w-xs text-base leading-relaxed md:mx-0" style={{ color: 'var(--color-text-muted)', margin: 0 }}>
            {mainText}
          </p>
        )}
        {actions && <div className="hero-actions justify-center md:justify-start">{actions}</div>}
      </motion.div>

      {/* Center Portrait with Animated Crimson Circle */}
      <div className="relative order-1 md:order-2 flex justify-center items-center min-h-[280px] md:min-h-[340px]">
        <motion.div
          initial={reduced ? false : { scale: 0.78, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: reduced ? 0 : 0.1 }}
          className="absolute z-0 h-[250px] w-[250px] rounded-full md:h-[310px] md:w-[310px]"
          style={{
            background: 'color-mix(in srgb, var(--color-red) 88%, transparent)',
          }}
        />
        <motion.img
          src={imageSrc}
          alt={imageAlt}
          width={260}
          height={340}
          className="relative z-10 h-auto w-48 md:w-60 object-contain select-none"
          initial={reduced ? false : { opacity: 0, y: 44 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1], delay: reduced ? 0 : 0.25 }}
        />
      </div>

      {/* Right Display Headline */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: reduced ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="z-20 order-3 flex items-center justify-center text-center md:justify-start md:text-left"
      >
        <h1
          className="font-extrabold tracking-tight"
          style={{
            fontSize: 'clamp(2.25rem, 4.6vw, 3.6rem)',
            lineHeight: 1.08,
            color: 'var(--color-text)',
            margin: 0,
          }}
        >
          <span style={{ color: 'var(--color-red)' }}>{overlayText.part1}</span>
          <br />
          <span>{overlayText.part2}</span>
        </h1>
      </motion.div>
    </div>
  );
};
