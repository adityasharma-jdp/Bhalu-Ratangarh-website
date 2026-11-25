import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ArrowUp, Share2, Check } from 'lucide-react';
import { MandanaDivider } from '../animations/MandanaMotifs';
import { sharePage } from '../../utils/share';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeaderBannerProps {
  title: string;
  hindiSubtitle?: string;
  description: string;
  eyebrow?: string;
  breadcrumbs: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export function PageHeaderBanner({
  title,
  hindiSubtitle,
  description,
  eyebrow,
  breadcrumbs,
  actions,
}: PageHeaderBannerProps) {
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');

  const handleShare = async () => {
    const res = await sharePage(title, description);
    if (res === 'copied') {
      setShareState('copied');
      setTimeout(() => setShareState('idle'), 2200);
    }
  };

  return (
    <section className="relative overflow-hidden border-b-2 border-[#D9A441]/50 bg-gradient-to-b from-[#F5E4C3] to-[#FFF7E8] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#702B32]">
          <Link to="/" className="hover:underline">Home</Link>
          {breadcrumbs.map((crumb, idx) => (
            <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-[#B85C38]" />
              {crumb.to ? (
                <Link to={crumb.to} className="hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-semibold text-[#30251F]">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <span className="mb-2 inline-block rounded-full border border-[#B85C38]/40 bg-[#FFFDF8] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#B85C38]">
                {eyebrow}
              </span>
            )}
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#702B32] sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            {hindiSubtitle && (
              <p className="font-hindi mt-2 text-lg font-semibold text-[#B85C38] sm:text-xl">
                {hindiSubtitle}
              </p>
            )}
            <p className="mt-3 text-base leading-relaxed text-[#30251F]/85 sm:text-lg">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {actions}
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2 text-xs font-semibold text-[#30251F] shadow-sm transition hover:border-[#B85C38] hover:text-[#702B32]"
            >
              {shareState === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#77805B]" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#B85C38]" />
                  Share Page
                </>
              )}
            </button>
          </div>
        </div>

        <MandanaDivider className="mt-6" />
      </div>
    </section>
  );
}

export function FloatingBackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      className="fixed bottom-5 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#D9A441] bg-[#702B32] text-[#FFF7E8] shadow-lg transition hover:scale-105 hover:bg-[#B85C38]"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
