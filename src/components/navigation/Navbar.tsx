import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Instagram, MapPin, ShieldCheck } from 'lucide-react';
import { SOCIAL_CONFIG } from '../../config/social';

const PRIMARY_NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Explore', to: '/explore' },
  { label: 'Map', to: '/map' },
  { label: 'Shops', to: '/shops' },
  { label: 'Temples', to: '/temples' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Videos', to: '/videos' },
  { label: 'Donate', to: '/donate' },
  { label: 'Contact', to: '/contact' },
];

const SECONDARY_MOBILE_ITEMS = [
  { label: 'Village Areas & Nagar', to: '/areas' },
  { label: 'Public Institutions', to: '/institutions' },
  { label: 'Community Contributions', to: '/community' },
  { label: 'Support Village Fund', to: '/donate' },
  { label: 'Admin Portal', to: '/admin/login' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#D9A441]/60 bg-[#FFF7E8]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D9A441]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#D9A441] bg-[#702B32] text-[#FFF7E8] shadow-sm transition group-hover:scale-105">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3L19 10H5L12 3Z" fill="#D9A441" />
              <rect x="6" y="10" width="12" height="10" fill="#FFF7E8" />
              <path d="M10 20V14C10 12.8954 10.8954 12 12 12C13.1046 12 14 12.8954 14 14V20H10Z" fill="#B85C38" />
            </svg>
          </div>
          <div className="leading-tight">
            <span className="font-display block text-base font-extrabold tracking-tight text-[#702B32] sm:text-lg">
              BHALU RATANGARH
            </span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-[#B85C38]">
              <MapPin className="h-3 w-3" />
              Chamu, Jodhpur
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#702B32] text-[#FFF7E8] shadow-sm'
                    : 'text-[#30251F] hover:bg-[#EAD8B5]/70 hover:text-[#702B32]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Admin + Instagram CTA + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <Link
            to="/admin/login"
            className="hidden items-center gap-1.5 rounded-xl border border-[#702B32]/30 bg-[#FFFDF8] px-3 py-2 text-xs font-semibold text-[#702B32] shadow-sm transition hover:bg-[#EAD8B5]/70 sm:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#B85C38]" />
            <span>Admin</span>
          </Link>

          <a
            href={SOCIAL_CONFIG.instagram.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-xl border border-[#D9A441] bg-[#702B32] px-3.5 py-2 text-xs font-semibold text-[#FFF7E8] shadow-sm transition hover:bg-[#5B2127] sm:inline-flex"
          >
            <Instagram className="h-3.5 w-3.5 text-[#D9A441]" />
            <span>Instagram</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFC89F] bg-[#FFFDF8] text-[#702B32] shadow-sm transition hover:bg-[#EAD8B5] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#DFC89F] bg-[#FFF7E8] px-4 pb-6 pt-3 shadow-xl lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#702B32] text-[#FFF7E8]'
                      : 'border border-[#EAD8B5] bg-[#FFFDF8] text-[#30251F] hover:bg-[#EAD8B5]/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 border-t border-[#EAD8B5] pt-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#B85C38]">
              More Village Sections
            </p>
            <div className="grid gap-2">
              {SECONDARY_MOBILE_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex min-h-[42px] items-center rounded-xl px-3.5 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[#702B32] text-[#FFF7E8]'
                        : 'border border-[#EAD8B5] bg-[#FFFDF8] text-[#30251F]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              href={SOCIAL_CONFIG.instagram.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#702B32] px-4 py-2.5 text-sm font-semibold text-[#FFF7E8]"
            >
              <Instagram className="h-4 w-4 text-[#D9A441]" />
              Follow {SOCIAL_CONFIG.instagram.handle}
            </a>
            <a
              href={SOCIAL_CONFIG.instagram.dmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#702B32] bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold text-[#702B32]"
            >
              Send Instagram DM
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
