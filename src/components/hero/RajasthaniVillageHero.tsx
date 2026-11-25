import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, MapPin, Play, Instagram, MessageCircle, ArrowRight } from 'lucide-react';
import { SOCIAL_CONFIG } from '../../config/social';
import { MandanaCorner } from '../animations/MandanaMotifs';

export function RajasthaniVillageHero() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative flex min-h-[calc(100vh-72px)] items-center overflow-hidden bg-gradient-to-b from-[#FFF7E8] via-[#F7E9CF] to-[#EAD8B5] px-4 py-12 sm:px-6 lg:px-8">
      {/* Subtle Mandana Wheel Background */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 opacity-15 animate-mandala-slow"
        aria-hidden="true"
      >
        <svg viewBox="0 0 200 200" fill="none" className="h-full w-full text-[#702B32]">
          <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="100" cy="100" r="68" stroke="#B85C38" strokeWidth="2" />
          <circle cx="100" cy="100" r="42" stroke="#D9A441" strokeWidth="3" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="100"
              y1="8"
              x2="100"
              y2="192"
              stroke="currentColor"
              strokeWidth="1"
              transform={`rotate(${i * 15} 100 100)`}
            />
          ))}
        </svg>
      </div>

      {/* Decorative Mandana Corners */}
      <div className="pointer-events-none absolute left-3 top-3 hidden sm:block">
        <MandanaCorner position="top-left" />
      </div>
      <div className="pointer-events-none absolute right-3 top-3 hidden sm:block">
        <MandanaCorner position="top-right" />
      </div>

      {/* Animated Clouds & Flying Birds */}
      <div className="pointer-events-none absolute inset-x-0 top-6 overflow-hidden" aria-hidden="true">
        <div className="mx-auto flex max-w-7xl justify-between px-10 opacity-75">
          <svg width="110" height="42" viewBox="0 0 110 42" fill="none" className="animate-cloud-slow">
            <path
              d="M16 32 H92 C100 32 104 25 100 19 C97 14 90 14 86 16 C83 7 72 4 64 9 C58 2 44 4 40 13 C32 11 22 16 20 23 C14 23 11 29 16 32 Z"
              fill="#FFFDF8"
              stroke="#D9A441"
              strokeWidth="1.5"
            />
          </svg>
          <svg width="86" height="32" viewBox="0 0 86 32" fill="none" className="animate-bird-float mt-4">
            <path d="M6 18 Q14 10 22 18 Q30 10 38 18" stroke="#702B32" strokeWidth="2" strokeLinecap="round" />
            <path d="M46 12 Q52 6 58 12 Q64 6 70 12" stroke="#B85C38" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
        {/* Left: Editorial Brand Content & 5 Working CTAs */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#B85C38]/40 bg-[#FFFDF8]/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#702B32] shadow-sm">
            <MapPin className="h-3.5 w-3.5 text-[#B85C38]" />
            Chamu • Jodhpur • Rajasthan
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#702B32] sm:text-5xl lg:text-6xl">
            BHALU RATANGARH
          </h1>

          <p className="font-hindi mt-3 text-2xl font-bold text-[#B85C38] sm:text-3xl">
            म्हारी माटी, म्हारो मान ❤️
          </p>

          <p className="mt-2 font-display text-lg font-semibold italic text-[#344C70] sm:text-xl">
            Our Village. Our Culture. Our Identity.
          </p>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#30251F]/90 sm:text-lg">
            Discover the traditions, culture, people, temples, shops and beautiful everyday life of
            Bhalu Ratangarh, Rajasthan.
          </p>

          {/* 5 Required Working CTAs */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow-md transition hover:-translate-y-0.5 hover:bg-[#5B2127] focus:outline-none focus:ring-2 focus:ring-[#D9A441]"
            >
              <Compass className="h-4 w-4 text-[#D9A441]" />
              EXPLORE OUR VILLAGE
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/videos"
              className="inline-flex items-center gap-2 rounded-xl bg-[#B85C38] px-5 py-3 text-sm font-semibold text-[#FFF7E8] shadow-md transition hover:-translate-y-0.5 hover:bg-[#9E4B2B] focus:outline-none focus:ring-2 focus:ring-[#D9A441]"
            >
              <Play className="h-4 w-4 fill-current" />
              WATCH VILLAGE VIDEOS
            </Link>

            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#702B32] bg-[#FFFDF8] px-5 py-3 text-sm font-semibold text-[#702B32] transition hover:-translate-y-0.5 hover:bg-[#EAD8B5]/60 focus:outline-none focus:ring-2 focus:ring-[#D9A441]"
            >
              <MapPin className="h-4 w-4 text-[#B85C38]" />
              EXPLORE VILLAGE MAP
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={SOCIAL_CONFIG.instagram.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#344C70]/35 bg-[#344C70] px-4 py-2.5 text-sm font-semibold text-[#FFF7E8] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#293D5B]"
            >
              <Instagram className="h-4 w-4 text-[#D9A441]" />
              FOLLOW US ON INSTAGRAM
            </a>

            <a
              href={SOCIAL_CONFIG.instagram.dmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#702B32]/30 bg-[#D9A441]/25 px-4 py-2.5 text-sm font-semibold text-[#30251F] transition hover:-translate-y-0.5 hover:bg-[#D9A441]/45"
            >
              <MessageCircle className="h-4 w-4 text-[#702B32]" />
              SEND US A MESSAGE
            </a>
          </div>
        </motion.div>

        {/* Right: Handcrafted Illustrated Rajasthani Village Landscape */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-3xl border-2 border-[#702B32] bg-[#FFFDF8] p-3 shadow-2xl">
            <div className="overflow-hidden rounded-2xl border border-[#D9A441] bg-gradient-to-b from-[#FCE9C4] via-[#F4D6A1] to-[#EAD8B5]">
              <RajasthaniVillageLandscapeSVG />
            </div>
            <div className="mt-3 flex items-center justify-between px-2 text-xs text-[#30251F]/80">
              <span className="font-semibold text-[#702B32]">Bhalu Ratangarh Digital Heritage</span>
              <span className="font-hindi font-medium text-[#B85C38]">चामू • जोधपुर • राजस्थान</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function RajasthaniVillageLandscapeSVG() {
  return (
    <svg
      viewBox="0 0 560 400"
      className="h-auto w-full"
      fill="none"
      role="img"
      aria-label="Illustrated Rajasthani village landscape of Bhalu Ratangarh featuring havelis, temple shikhars, village houses, khejri trees, and folk-art motifs"
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7E8" />
          <stop offset="65%" stopColor="#F5DCAC" />
          <stop offset="100%" stopColor="#E6B97A" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="560" height="400" fill="url(#skyGrad)" />

      {/* Warm Marwar Sun */}
      <circle cx="435" cy="92" r="42" fill="#D9A441" opacity="0.88" />
      <circle cx="435" cy="92" r="54" stroke="#B85C38" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />

      {/* Distant Dunes & Horizon */}
      <path d="M0 245 Q120 205 250 232 T560 220 V400 H0 Z" fill="#D7A76B" opacity="0.65" />
      <path d="M0 268 Q160 242 330 266 T560 256 V400 H0 Z" fill="#C48752" opacity="0.7" />

      {/* Temple Silhouette & Shikhar */}
      <g>
        <path d="M116 146 L144 196 H88 L116 146 Z" fill="#B85C38" stroke="#702B32" strokeWidth="2.5" />
        <line x1="116" y1="126" x2="116" y2="146" stroke="#702B32" strokeWidth="2.5" />
        <path d="M116 127 L133 133 L116 139 Z" fill="#D9A441" />
        <rect x="88" y="196" width="56" height="62" fill="#FFF7E8" stroke="#702B32" strokeWidth="2.5" />
        <path d="M104 258 V224 C104 214 128 214 128 224 V258 Z" fill="#702B32" />
        <circle cx="116" cy="176" r="5" fill="#D9A441" />
      </g>

      {/* Rajasthani Haveli with Jharokha Arches */}
      <g>
        <rect x="205" y="168" width="144" height="96" fill="#FFF7E8" stroke="#702B32" strokeWidth="2.5" />
        {/* Roof Chhatri */}
        <path d="M255 142 C255 126 299 126 299 142 L305 168 H249 Z" fill="#B85C38" stroke="#702B32" strokeWidth="2" />
        <line x1="277" y1="118" x2="277" y2="130" stroke="#702B32" strokeWidth="2" />
        <circle cx="277" cy="116" r="3" fill="#D9A441" />
        {/* Jharokha Windows */}
        <path d="M225 212 V188 C225 180 245 180 245 188 V212 Z" fill="#344C70" stroke="#702B32" strokeWidth="2" />
        <path d="M309 212 V188 C309 180 329 180 329 188 V212 Z" fill="#344C70" stroke="#702B32" strokeWidth="2" />
        {/* Main Haveli Gate */}
        <path d="M261 264 V216 C261 202 293 202 293 216 V264 Z" fill="#702B32" />
        {/* Mandana Wall Painting */}
        <circle cx="235" cy="236" r="7" stroke="#B85C38" strokeWidth="1.5" fill="#D9A441" opacity="0.8" />
        <circle cx="319" cy="236" r="7" stroke="#B85C38" strokeWidth="1.5" fill="#D9A441" opacity="0.8" />
      </g>

      {/* Traditional Village Mud & Brick House (Jhopa / Ghar) */}
      <g>
        <rect x="378" y="210" width="96" height="58" fill="#EAD8B5" stroke="#702B32" strokeWidth="2.5" />
        <path d="M366 210 L426 172 L486 210 Z" fill="#B85C38" stroke="#702B32" strokeWidth="2.5" />
        <path d="M412 268 V234 C412 226 440 226 440 234 V268 Z" fill="#702B32" />
        <circle cx="395" cy="236" r="5" fill="#FFF7E8" stroke="#B85C38" strokeWidth="1.5" />
        <circle cx="456" cy="236" r="5" fill="#FFF7E8" stroke="#B85C38" strokeWidth="1.5" />
      </g>

      {/* Khejri & Desert Trees */}
      <g>
        <path d="M46 276 Q48 232 42 204" stroke="#30251F" strokeWidth="5" strokeLinecap="round" />
        <circle cx="44" cy="192" r="26" fill="#77805B" stroke="#30251F" strokeWidth="2" />
        <circle cx="26" cy="204" r="16" fill="#77805B" stroke="#30251F" strokeWidth="2" />
        <circle cx="62" cy="204" r="16" fill="#77805B" stroke="#30251F" strokeWidth="2" />

        <path d="M510 278 Q508 236 512 212" stroke="#30251F" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="512" cy="198" r="24" fill="#77805B" stroke="#30251F" strokeWidth="2" />
        <circle cx="494" cy="208" r="14" fill="#77805B" stroke="#30251F" strokeWidth="2" />
      </g>

      {/* Winding Village Road */}
      <path
        d="M277 264 Q276 318 190 354 Q140 374 96 400 H248 Q286 355 304 316 Q315 288 293 264 Z"
        fill="#EAD8B5"
        stroke="#B85C38"
        strokeWidth="2"
      />

      {/* Foreground Folk-Art Decorative Border Band */}
      <rect x="0" y="368" width="560" height="32" fill="#702B32" />
      <line x1="0" y1="372" x2="560" y2="372" stroke="#D9A441" strokeWidth="2" strokeDasharray="8 5" />
      {Array.from({ length: 14 }).map((_, idx) => (
        <path
          key={idx}
          d={`M${20 + idx * 40} 384 L${28 + idx * 40} 377 L${36 + idx * 40} 384 L${28 + idx * 40} 391 Z`}
          fill="#D9A441"
        />
      ))}
    </svg>
  );
}
