import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function MandanaDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-2 ${className}`} aria-hidden="true">
      <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#B85C38]/60 to-[#702B32]" />
      <svg width="88" height="24" viewBox="0 0 88 24" fill="none" className="shrink-0">
        <path d="M4 12L14 6L24 12L14 18L4 12Z" fill="#D9A441" stroke="#702B32" strokeWidth="1.5" />
        <circle cx="44" cy="12" r="7" fill="#702B32" stroke="#D9A441" strokeWidth="2" />
        <circle cx="44" cy="12" r="2.5" fill="#FFF7E8" />
        <path d="M64 12L74 6L84 12L74 18L64 12Z" fill="#D9A441" stroke="#702B32" strokeWidth="1.5" />
        <circle cx="30" cy="12" r="2" fill="#B85C38" />
        <circle cx="58" cy="12" r="2" fill="#B85C38" />
      </svg>
      <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-[#B85C38]/60 to-[#702B32]" />
    </div>
  );
}

export function RajasthaniToranStrip({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-full overflow-hidden border-y border-[#D9A441]/50 bg-[#702B32] py-1.5 ${className}`}
      aria-hidden="true"
    >
      <div className="flex items-center justify-center gap-6 whitespace-nowrap text-[#EAD8B5]">
        {Array.from({ length: 12 }).map((_, idx) => (
          <span key={idx} className="inline-flex items-center gap-3 text-xs tracking-[0.2em]">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M8 1L14 8L8 15L2 8L8 1Z" fill="#D9A441" />
              <circle cx="8" cy="8" r="2" fill="#702B32" />
            </svg>
            <span className="font-hindi text-[11px] opacity-90">म्हारी माटी, म्हारो मान</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function MandanaCorner({
  position,
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) {
  const rotateMap = {
    'top-left': 'rotate-0',
    'top-right': 'rotate-90',
    'bottom-right': 'rotate-180',
    'bottom-left': '-rotate-90',
  };

  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none text-[#702B32]/40 ${rotateMap[position]}`}
    >
      <path d="M4 4H36M4 4V36" stroke="currentColor" strokeWidth="2" />
      <path d="M10 10H26M10 10V26" stroke="#B85C38" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M4 18C12 18 18 12 18 4" stroke="#D9A441" strokeWidth="2" />
      <circle cx="10" cy="10" r="3" fill="#D9A441" />
    </svg>
  );
}

export function FolkReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
