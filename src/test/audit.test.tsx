import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SOCIAL_CONFIG } from '../config/social';
import { Navbar } from '../components/navigation/Navbar';
import { Footer } from '../components/layout/Footer';
import { FloatingBackToTop } from '../components/layout/PageShell';
import Home from '../pages/Home';
import About from '../pages/About';
import Explore from '../pages/Explore';
import MapPage from '../pages/Map';
import Shops from '../pages/Shops';
import Temples from '../pages/Temples';
import Areas from '../pages/Areas';
import Institutions from '../pages/Institutions';
import Gallery from '../pages/Gallery';
import Videos from '../pages/Videos';
import Contact from '../pages/Contact';
import Community from '../pages/Community';
import DirectoryDetail from '../pages/DirectoryDetail';
import NotFound from '../pages/NotFound';

function renderRoute(initialEntry: string) {
  return render(
    <MemoryRouter
      initialEntries={[initialEntry]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/shops" element={<Shops />} />
          <Route path="/temples" element={<Temples />} />
          <Route path="/areas" element={<Areas />} />
          <Route path="/institutions" element={<Institutions />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/community" element={<Community />} />
          <Route path="/directory/:slug" element={<DirectoryDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <FloatingBackToTop />
    </MemoryRouter>
  );
}

describe('Bhalu Ratangarh Digital Village — Full Functionality Audit', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('renders Homepage Hero with brand identity, 5 working CTAs, and Instagram promo section', () => {
    renderRoute('/');

    expect(screen.getByRole('heading', { level: 1, name: /^BHALU RATANGARH$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/म्हारी माटी, म्हारो मान/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Our Village\. Our Culture\. Our Identity\./i).length).toBeGreaterThan(0);

    // Verify all 5 Hero CTAs
    expect(screen.getByRole('link', { name: /EXPLORE OUR VILLAGE/i })).toHaveAttribute('href', '/explore');
    expect(screen.getByRole('link', { name: /WATCH VILLAGE VIDEOS/i })).toHaveAttribute('href', '/videos');
    expect(screen.getByRole('link', { name: /EXPLORE VILLAGE MAP/i })).toHaveAttribute('href', '/map');

    expect(screen.getByRole('link', { name: /FOLLOW US ON INSTAGRAM/i })).toHaveAttribute(
      'href',
      SOCIAL_CONFIG.instagram.profileUrl
    );
    const dmLinks = screen.getAllByRole('link', { name: /SEND US A MESSAGE/i });
    expect(dmLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of dmLinks) {
      expect(link).toHaveAttribute('href', SOCIAL_CONFIG.instagram.dmUrl);
    }

    // Instagram Promo section
    expect(screen.getByRole('heading', { level: 2, name: /FOLLOW OUR VILLAGE JOURNEY/i })).toBeInTheDocument();
    expect(screen.getAllByText(/@bhaluratanagarh_updates/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /^FOLLOW US$/i })).toHaveAttribute(
      'href',
      SOCIAL_CONFIG.instagram.profileUrl
    );
    expect(screen.getByRole('link', { name: /WATCH OUR REELS/i })).toHaveAttribute(
      'href',
      SOCIAL_CONFIG.instagram.profileUrl
    );
    expect(screen.getByRole('link', { name: /COLLABORATE WITH US/i })).toHaveAttribute(
      'href',
      SOCIAL_CONFIG.instagram.dmUrl
    );
  });

  it('renders About, Shops, Temples, Institutions, and Directory Detail pages accurately', () => {
    renderRoute('/about');
    expect(screen.getByRole('heading', { level: 1, name: /OUR ROOTS, OUR IDENTITY/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/shops');
    expect(screen.getByRole('heading', { level: 3, name: /Bhawani Tube Repair & Puncture Service/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Majisa Kirana Store/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /I Mata Kirana Store/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/temples');
    expect(screen.getByRole('heading', { level: 3, name: /Radha Krishna Temple/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Baba Ramdev Temple/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Guru Maharaj Samadhi Sthal/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/institutions');
    expect(screen.getByRole('heading', { level: 3, name: /Gram Panchayat Bhalu Ratangarh/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/directory/majisa-kirana-store');
    expect(screen.getByRole('heading', { level: 1, name: /Majisa Kirana Store/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Find on Google Maps/i })).toHaveAttribute(
      'href',
      expect.stringContaining('google.com/maps')
    );
    const detailImg = screen.getByRole('img', { name: /Majisa Kirana Store/i });
    const gridRow = detailImg.closest('.grid');
    expect(gridRow).toHaveClass('md:grid-cols-[1.25fr_1fr]');
    expect(gridRow?.children[0]).toHaveClass('min-w-0', 'overflow-hidden');
    expect(detailImg.parentElement).toHaveClass('w-full', 'overflow-hidden');
    expect(detailImg).toHaveClass('object-cover', 'object-center');
    expect(gridRow?.children[1]).toHaveClass('min-w-0');
  });

  it('supports search and category filtering on Explore page', () => {
    renderRoute('/explore');
    const searchInput = screen.getByLabelText(/Search village directory/i);
    fireEvent.change(searchInput, { target: { value: 'Majisa' } });

    expect(screen.getByRole('heading', { level: 3, name: /Majisa Kirana Store/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: /Radha Krishna Temple/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Clear search/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Temples$/i }));
    expect(screen.getByRole('heading', { level: 3, name: /Radha Krishna Temple/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: /Majisa Kirana Store/i })).not.toBeInTheDocument();
  });

  it('distinguishes verified Gram Panchayat from preliminary areas on Areas page', () => {
    renderRoute('/areas');
    expect(screen.getByText(/Important Administrative Verification Notice/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Bhalu Brahmpuri/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Bhalu Aashapura/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Officially Recognized \(1\)/i }));
    expect(screen.queryByRole('heading', { level: 3, name: /Bhalu Brahmpuri/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /^Bhalu Ratangarh$/i })).toBeInTheDocument();
  });

  it('renders interactive Leaflet Map, filters, search, and pending coordinate status', () => {
    const { container } = renderRoute('/map');
    expect(container.querySelector('.leaflet-container')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lookup on OpenStreetMap/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /My Location/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Shops$/i }));
    const shopSidebarBtn = screen.getByRole('button', { name: /Majisa Kirana Store/i });
    fireEvent.click(shopSidebarBtn);

    expect(screen.getByText(/Exact GPS Coordinates Pending Verification/i)).toBeInTheDocument();
  });

  it('supports Gallery category filtering and Lightbox navigation', () => {
    renderRoute('/gallery');
    fireEvent.click(screen.getByRole('button', { name: /^Temples$/i }));

    const openBtn = screen.getByRole('button', {
      name: /Open Radha Krishna Temple Courtyard in full-screen lightbox/i,
    });
    fireEvent.click(openBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/1 of 3/i);

    fireEvent.click(screen.getByRole('button', { name: /Next image/i }));
    expect(dialog).toHaveTextContent(/2 of 3/i);

    fireEvent.click(screen.getByRole('button', { name: /Previous image/i }));
    expect(dialog).toHaveTextContent(/1 of 3/i);

    fireEvent.click(screen.getByRole('button', { name: /Close lightbox/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders Videos page with Instagram CTAs and category filter', () => {
    renderRoute('/videos');
    expect(screen.getByRole('heading', { level: 1, name: /LIFE IN BHALU RATANGARH/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /WATCH ON INSTAGRAM/i }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Local Events/i }));
    expect(screen.getByRole('heading', { level: 2, name: /Temple Bhajan & Aarti Moments/i })).toBeInTheDocument();
  });

  it('validates and submits Community and Contact forms transparently in Demo Mode', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');

    renderRoute('/community');

    // Empty submission triggers validation error
    fireEvent.click(screen.getByRole('button', { name: /Submit Contribution/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 2 characters/i);

    // Invalid file type rejection
    const fileInput = screen.getByLabelText(/Photo Upload/i);
    const badFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(screen.getByRole('alert')).toHaveTextContent(/valid JPG, PNG, or WebP/i);

    // Valid submission
    fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: 'Ramesh Choudhary' } });
    fireEvent.change(screen.getByLabelText(/Contact Info/i), { target: { value: '@ramesh' } });
    fireEvent.change(screen.getByLabelText(/Description \/ Details/i), {
      target: { value: 'Verified temple evening aarti timing and landmark info.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Contribution/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Demo Mode/i);
    });
    cleanup();

    renderRoute('/contact');
    const dmLinks = screen.getAllByRole('link', { name: /Send Direct Message/i });
    expect(dmLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of dmLinks) {
      expect(link).toHaveAttribute('href', SOCIAL_CONFIG.instagram.dmUrl);
    }
  });

  it('toggles mobile navigation drawer, back-to-top button, and verifies zero dead links', () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const { container } = renderRoute('/');

    const toggleBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();

    // Footer Back to Top button
    fireEvent.click(screen.getByRole('button', { name: /Back to Top/i }));
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    const anchors = Array.from(container.querySelectorAll('a'));
    for (const a of anchors) {
      const href = a.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href).not.toBe('#');
    }
    scrollSpy.mockRestore();
  });
});
