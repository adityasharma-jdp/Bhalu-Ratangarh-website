import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Images,
  MapPinPlus,
  MapPinned,
  Map as MapIcon,
  FileText,
  HeartHandshake,
  UserCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Crown,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

interface NavItem {
  to: string;
  label: string;
  hindiLabel: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    to: '/admin',
    label: 'Overview',
    hindiLabel: 'सारांश',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/admin/gallery',
    label: 'Manage Village Gallery',
    hindiLabel: 'गाँव गैलरी',
    icon: Images,
  },
  {
    to: '/admin/places/new',
    label: 'Add New Place',
    hindiLabel: 'नया स्थान जोड़ें',
    icon: MapPinPlus,
  },
  {
    to: '/admin/places',
    label: 'Manage Places',
    hindiLabel: 'स्थान प्रबंधन',
    icon: MapPinned,
    end: true,
  },
  {
    to: '/admin/map',
    label: 'Manage Location Map',
    hindiLabel: 'नक्शा प्रबंधन',
    icon: MapIcon,
  },
  {
    to: '/admin/donations',
    label: 'Manage Donations',
    hindiLabel: 'ग्राम विकास दान',
    icon: HeartHandshake,
  },
  {
    to: '/admin/village-info',
    label: 'Manage Village Information',
    hindiLabel: 'गाँव की जानकारी',
    icon: FileText,
  },
  {
    to: '/admin/profile',
    label: 'Admin Profile',
    hindiLabel: 'प्रशासक प्रोफ़ाइल',
    icon: UserCheck,
  },
];

export function AdminLayout({ title, subtitle, actions, children }: AdminLayoutProps) {
  const { email, profile, logout } = useAdminAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const displayName = profile?.full_name?.trim() || 'Village Administrator';

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin sidebar navigation" className="space-y-1.5 px-3 py-4">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isPlacesChildActive =
          item.to === '/admin/places' &&
          location.pathname.startsWith('/admin/places') &&
          location.pathname !== '/admin/places/new';

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) => {
              const active = isActive || isPlacesChildActive;
              return `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all ${
                active
                  ? 'bg-[#D9A441] text-[#30251F] font-semibold shadow-sm'
                  : 'text-[#FFF7E8]/85 hover:bg-[#5E2329] hover:text-[#FFF7E8]'
              }`;
            }}
          >
            {({ isActive }) => {
              const active = isActive || isPlacesChildActive;
              return (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#30251F]' : 'text-[#D9A441] group-hover:text-[#FFF7E8]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate leading-tight">{item.label}</div>
                    <div
                      className={`truncate text-[11px] leading-tight ${
                        active ? 'text-[#30251F]/75' : 'text-[#D9A441]/80'
                      }`}
                    >
                      {item.hindiLabel}
                    </div>
                  </div>
                </>
              );
            }}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#FFF7E8] text-[#30251F]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col border-r border-[#D9A441]/30 bg-[#702B32] text-[#FFF7E8] shadow-xl">
        <div className="border-b border-[#D9A441]/25 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D9A441]/50 bg-[#5E2329] text-[#D9A441]">
              <Crown className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9A441]">
                पधारो म्हारे गाँव में
              </p>
              <h2 className="truncate font-display text-lg font-bold text-[#FFF7E8]">
                Bhalu Ratangarh CMS
              </h2>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>

        <div className="border-t border-[#D9A441]/25 p-4 space-y-3 bg-[#5E2329]/60">
          <div className="rounded-xl border border-[#D9A441]/25 bg-[#702B32]/70 px-3.5 py-2.5">
            <p className="truncate text-xs font-semibold text-[#FFF7E8]">{displayName}</p>
            <p className="truncate text-[11px] text-[#D9A441]">{email}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#D9A441]/40 px-3 py-2 text-xs font-medium text-[#FFF7E8] transition hover:bg-[#5E2329]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D9A441]" />
              View Public Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#4E1B20] px-3 py-2 text-xs font-semibold text-[#FFF7E8] transition hover:bg-[#3A1216] disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5 text-[#D9A441]" />
              {loggingOut ? 'Signing out...' : 'Logout'}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#702B32] text-[#FFF7E8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D9A441]/25 px-4 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9A441]">
                  खम्मा घणी सा!
                </p>
                <p className="font-display text-base font-bold text-[#FFF7E8]">
                  Bhalu Ratangarh CMS
                </p>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-[#FFF7E8] hover:bg-[#5E2329]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNavLinks(() => setMobileMenuOpen(false))}
            </div>
            <div className="border-t border-[#D9A441]/25 p-4 space-y-2 bg-[#5E2329]/60">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#D9A441]/40 px-3 py-2 text-xs font-medium text-[#FFF7E8]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#D9A441]" />
                View Public Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4E1B20] px-3 py-2 text-xs font-semibold text-[#FFF7E8]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#D9A441]" />
                {loggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#D9A441]/30 bg-[#FFF7E8]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open admin navigation"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-[#D9A441]/40 bg-white p-2 text-[#702B32] shadow-xs hover:bg-[#FFF0D6] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-xl font-bold text-[#702B32] sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-[#6B5449] sm:text-sm">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              {actions}
              <Link
                to="/"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#D9A441]/50 bg-white px-3 py-2 text-xs font-semibold text-[#702B32] shadow-xs transition hover:bg-[#FFF0D6]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Public Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#702B32] px-3 py-2 text-xs font-semibold text-[#FFF7E8] shadow-xs transition hover:bg-[#5B2127] disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5 text-[#D9A441]" />
                <span className="hidden sm:inline">{loggingOut ? 'Logging out...' : 'Logout'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
